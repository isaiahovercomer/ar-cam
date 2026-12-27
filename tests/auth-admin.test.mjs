import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

import { onRequest as authHandler } from '../functions/api/auth/[[path]].js';
import { onRequest as usageHandler, onRequestPost as usagePostHandler } from '../functions/api/usage/event.js';
import { onRequest as adminHandler } from '../functions/api/admin/[[path]].js';
import {
  SESSION_COOKIE,
  STATE_COOKIE,
  createSessionCookie,
  linkOAuthIdentity,
  recordUsageEvent,
  signToken,
  upsertOAuthUser,
  verifyToken,
} from '../functions/api/_lib/auth.js';

const MIGRATION_SQL = readFileSync(
  new URL('../migrations/0001_auth_usage.sql', import.meta.url),
  'utf8'
);

/**
 * In-memory Cloudflare D1 mock backed by node:sqlite DatabaseSync.
 */
function createMockD1() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec(MIGRATION_SQL);

  function wrapStatement(sql, bound = []) {
    return {
      sql,
      bound,
      bind(...params) {
        return wrapStatement(sql, params.map(v => (v === undefined ? null : v)));
      },
      async first(col) {
        const stmt = sqlite.prepare(sql);
        const row = stmt.get(...bound);
        if (!row) return null;
        return col ? row[col] : { ...row };
      },
      async all() {
        const stmt = sqlite.prepare(sql);
        const rows = stmt.all(...bound).map(r => ({ ...r }));
        return { results: rows, success: true };
      },
      async run() {
        const stmt = sqlite.prepare(sql);
        const info = stmt.run(...bound);
        return { success: true, meta: { changes: info.changes, last_row_id: info.lastInsertRowid } };
      },
    };
  }

  return {
    sqlite,
    prepare(sql) {
      return wrapStatement(sql);
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const out = [];
        for (const s of statements) {
          out.push(await s.run());
        }
        sqlite.exec('COMMIT');
        return out;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

function makeEnv(overrides = {}) {
  return {
    DB: createMockD1(),
    SESSION_SECRET: 'ar-cam-test-session-secret-32-chars-min!',
    GOOGLE_CLIENT_ID: 'google-client-id',
    GOOGLE_CLIENT_SECRET: 'google-client-secret',
    LINE_CHANNEL_ID: 'line-channel-id',
    LINE_CHANNEL_SECRET: 'line-channel-secret',
    ...overrides,
  };
}

function makeReq(path, { method = 'GET', cookie = '', body = null } = {}) {
  const headers = new Headers();
  if (cookie) headers.set('Cookie', cookie);
  let payload = undefined;
  if (body !== null) {
    headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }
  return new Request(`https://ar-cam.pages.dev${path}`, {
    method,
    headers,
    body: payload,
  });
}

function extractCookiePair(response, cookieName) {
  const setCookies = response.headers.getSetCookie
    ? response.headers.getSetCookie()
    : [response.headers.get('Set-Cookie')].filter(Boolean);
  for (const header of setCookies) {
    const first = header.split(';')[0].trim();
    if (first.startsWith(`${cookieName}=`)) return first;
  }
  return '';
}

test('1. Session token signing and verification (valid, tampered, expired)', async () => {
  const env = makeEnv();
  const now = Math.floor(Date.now() / 1000);

  const token = await signToken({ uid: 'u-1', sv: 1, iat: now, exp: now + 3600 }, env);
  const verified = await verifyToken(token, env);
  assert.equal(verified?.uid, 'u-1');
  assert.equal(verified?.sv, 1);

  // Tampered signature rejected
  const tampered = `${token.slice(0, -2)}AA`;
  assert.equal(await verifyToken(tampered, env), null);

  // Wrong secret rejected
  const wrongSecretEnv = makeEnv({ SESSION_SECRET: 'different-secret-that-does-not-match!' });
  assert.equal(await verifyToken(token, wrongSecretEnv), null);

  // Expired token rejected
  const expired = await signToken({ uid: 'u-1', sv: 1, iat: now - 100, exp: now - 10 }, env);
  assert.equal(await verifyToken(expired, env), null);
});

test('2. /api/auth/me returns providers, unauthenticated 200, active 200, and revoked 403', async () => {
  const env = makeEnv({ LINE_CHANNEL_ID: '', LINE_CHANNEL_SECRET: '' });

  // Unauthenticated
  const rUnauth = await authHandler({ request: makeReq('/api/auth/me'), env });
  assert.equal(rUnauth.status, 200);
  assert.deepEqual(await rUnauth.json(), {
    authenticated: false,
    user: null,
    providers: { google: true, line: false },
  });

  // Active user
  const created = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-sub-1',
    email: 'member@example.com',
    displayName: 'Camera Member',
    avatarUrl: 'https://lh3.googleusercontent.com/a/avatar',
  });
  const sessionCookie = (await createSessionCookie(created.user, makeReq('/'), env)).split(';')[0];

  const rActive = await authHandler({ request: makeReq('/api/auth/me', { cookie: sessionCookie }), env });
  assert.equal(rActive.status, 200);
  const activeBody = await rActive.json();
  assert.equal(activeBody.authenticated, true);
  assert.equal(activeBody.isAdmin, false);
  assert.equal(activeBody.user.email, 'member@example.com');
  assert.equal(activeBody.user.identities.length, 1);
  assert.deepEqual(activeBody.providers, { google: true, line: false });

  // Revoked user -> 403 + clears cookie
  await env.DB.prepare("UPDATE users SET status = 'revoked', revoked_reason = 'abuse' WHERE id = ?")
    .bind(created.user.id)
    .run();

  const rRevoked = await authHandler({ request: makeReq('/api/auth/me', { cookie: sessionCookie }), env });
  assert.equal(rRevoked.status, 403);
  const revokedBody = await rRevoked.json();
  assert.equal(revokedBody.authenticated, false);
  assert.equal(revokedBody.revoked, true);
  assert.equal(revokedBody.reason, 'abuse');
  assert.match(rRevoked.headers.get('Set-Cookie') || '', /Max-Age=0/);
});

test('3. Google & LINE OAuth start/callback flows create users, identities, login/logout events', async () => {
  const env = makeEnv();
  const origFetch = globalThis.fetch;

  try {
    // --- Google flow ---
    const gStart = await authHandler({
      request: makeReq('/api/auth/google/start?returnTo=/ark/'),
      env,
    });
    assert.equal(gStart.status, 302);
    const gLoc = new URL(gStart.headers.get('Location'));
    assert.equal(gLoc.origin, 'https://accounts.google.com');
    const gNonce = gLoc.searchParams.get('state');
    const gStateCookie = extractCookiePair(gStart, STATE_COOKIE);
    assert.ok(gNonce && gStateCookie);

    globalThis.fetch = async url => {
      const s = String(url);
      if (s.includes('oauth2.googleapis.com/token')) {
        return new Response(JSON.stringify({ access_token: 'g-access' }), { status: 200 });
      }
      if (s.includes('openidconnect.googleapis.com/v1/userinfo')) {
        return new Response(
          JSON.stringify({
            sub: 'google-1001',
            email: 'guser@example.com',
            name: 'Google User',
            picture: 'https://lh3.googleusercontent.com/pic.jpg',
          }),
          { status: 200 }
        );
      }
      if (s.includes('api.line.me/oauth2/v2.1/token')) {
        return new Response(JSON.stringify({ access_token: 'l-access', id_token: 'l-id-token' }), { status: 200 });
      }
      if (s.includes('api.line.me/v2/profile')) {
        return new Response(
          JSON.stringify({
            userId: 'Uline2002',
            displayName: 'LINE User',
            pictureUrl: 'https://profile.line-scdn.net/pic.jpg',
          }),
          { status: 200 }
        );
      }
      if (s.includes('api.line.me/oauth2/v2.1/verify')) {
        return new Response(JSON.stringify({ email: 'luser@example.com' }), { status: 200 });
      }
      throw new Error(`Unexpected fetch: ${url}`);
    };

    const gCb = await authHandler({
      request: makeReq(`/api/auth/google/callback?code=gcode&state=${encodeURIComponent(gNonce)}`, {
        cookie: gStateCookie,
      }),
      env,
    });
    assert.equal(gCb.status, 302);
    assert.equal(gCb.headers.get('Location'), '/ark/');
    const gSession = extractCookiePair(gCb, SESSION_COOKIE);
    assert.ok(gSession);

    // Logout
    const logoutRes = await authHandler({
      request: makeReq('/api/auth/logout', { method: 'POST', cookie: gSession }),
      env,
    });
    assert.equal(logoutRes.status, 200);
    assert.match(logoutRes.headers.get('Set-Cookie') || '', /Max-Age=0/);

    // --- LINE flow ---
    const lStart = await authHandler({
      request: makeReq('/api/auth/line/start?returnTo=/'),
      env,
    });
    assert.equal(lStart.status, 302);
    const lLoc = new URL(lStart.headers.get('Location'));
    assert.equal(lLoc.origin, 'https://access.line.me');
    const lNonce = lLoc.searchParams.get('state');
    const lStateCookie = extractCookiePair(lStart, STATE_COOKIE);

    const lCb = await authHandler({
      request: makeReq(`/api/auth/line/callback?code=lcode&state=${encodeURIComponent(lNonce)}`, {
        cookie: lStateCookie,
      }),
      env,
    });
    assert.equal(lCb.status, 302);
    assert.equal(lCb.headers.get('Location'), '/');
    const lSession = extractCookiePair(lCb, SESSION_COOKIE);
    assert.ok(lSession);

    const users = (await env.DB.prepare('SELECT * FROM users WHERE merged_into IS NULL').all()).results;
    assert.equal(users.length, 2);
    const ids = (await env.DB.prepare('SELECT * FROM user_identities').all()).results;
    assert.equal(ids.length, 2);
    const logoutEvents = (
      await env.DB.prepare("SELECT * FROM usage_events WHERE event_type = 'logout'").all()
    ).results;
    assert.equal(logoutEvents.length, 1);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('4. Bidirectional Google <-> LINE linking, atomic merge (merged_into audit trail), revoked guard & unlink guard', async () => {
  const env = makeEnv();

  // Create Google user A (earlier created_at, missing avatar)
  const userA = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-bob',
    email: 'bob@example.com',
    displayName: 'Bob Google',
  });
  await env.DB.prepare('UPDATE users SET created_at = ?, login_count = 3 WHERE id = ?')
    .bind('2026-01-01T00:00:00.000Z', userA.user.id)
    .run();
  await recordUsageEvent(env, userA.user.id, {
    eventType: 'filter_select',
    filterId: 'wreath',
    filterGroup: 'nature',
  });

  // Create LINE user B (later created_at, has avatar, 2 logins)
  const userB = await upsertOAuthUser(env, {
    provider: 'line',
    providerSub: 'l-bob',
    displayName: 'Bob LINE',
    avatarUrl: 'https://profile.line-scdn.net/bob.jpg',
  });
  await env.DB.prepare('UPDATE users SET created_at = ?, login_count = 2 WHERE id = ?')
    .bind('2026-06-01T00:00:00.000Z', userB.user.id)
    .run();
  await recordUsageEvent(env, userB.user.id, {
    eventType: 'photo_capture',
    filterId: 'lamb',
    filterGroup: 'animal',
  });
  await recordUsageEvent(env, userB.user.id, {
    eventType: 'ark_ar_launch',
    scene: 'ark',
  });

  // Capture session cookie for source user B before merge
  const userBCookie = (await createSessionCookie(userB.user, makeReq('/'), env)).split(';')[0];
  const beforeMergeMe = await authHandler({ request: makeReq('/api/auth/me', { cookie: userBCookie }), env });
  assert.equal((await beforeMergeMe.json()).authenticated, true);

  // User A links existing LINE identity -> ATOMIC merge!
  const merged = await linkOAuthIdentity(env, userA.user.id, {
    provider: 'line',
    providerSub: 'l-bob',
    displayName: 'Bob LINE',
    avatarUrl: 'https://profile.line-scdn.net/bob.jpg',
  });
  assert.equal(merged.ok, true);
  assert.equal(merged.merged, true);
  assert.equal(merged.identities.length, 2);
  assert.equal(merged.user.login_count, 5); // 3 + 2
  assert.equal(merged.user.created_at, '2026-01-01T00:00:00.000Z'); // earliest preserved
  assert.equal(merged.user.avatar_url, 'https://profile.line-scdn.net/bob.jpg'); // missing avatar filled

  // Source user B row MUST still exist with merged_into = userA.id and bumped session_version!
  const sourceRow = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userB.user.id).first();
  assert.ok(sourceRow, 'Source user row must be preserved for auditability');
  assert.equal(sourceRow.merged_into, userA.user.id);
  assert.equal(sourceRow.session_version, 2);

  // Only 1 active (non-merged) user row exists -> 1 person = 1 row!
  const visibleUsers = (await env.DB.prepare('SELECT * FROM users WHERE merged_into IS NULL').all()).results;
  assert.equal(visibleUsers.length, 1);
  assert.equal(visibleUsers[0].id, userA.user.id);

  // Source user B's old session cookie is immediately invalidated!
  const afterMergeSourceMe = await authHandler({
    request: makeReq('/api/auth/me', { cookie: userBCookie }),
    env,
  });
  assert.equal((await afterMergeSourceMe.json()).authenticated, false);

  // All usage_events from userB were reassigned to userA
  const events = (
    await env.DB.prepare('SELECT event_type, filter_id, scene FROM usage_events WHERE user_id = ?')
      .bind(userA.user.id)
      .all()
  ).results;
  assert.ok(events.some(e => e.event_type === 'filter_select' && e.filter_id === 'wreath'));
  assert.ok(events.some(e => e.event_type === 'photo_capture' && e.filter_id === 'lamb'));
  assert.ok(events.some(e => e.event_type === 'ark_ar_launch' && e.scene === 'ark'));
  assert.ok(events.some(e => e.event_type === 'account_linked'));

  // Safety check: non-owner active user CANNOT merge a revoked source account
  const activeGuest = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-guest',
    email: 'guest@example.com',
    displayName: 'Guest',
  });
  const revokedLine = await upsertOAuthUser(env, {
    provider: 'line',
    providerSub: 'l-revoked',
    displayName: 'Revoked LINE',
  });
  await env.DB.prepare("UPDATE users SET status = 'revoked' WHERE id = ?").bind(revokedLine.user.id).run();

  const blockedMerge = await linkOAuthIdentity(env, activeGuest.user.id, {
    provider: 'line',
    providerSub: 'l-revoked',
    displayName: 'Revoked LINE',
  });
  assert.equal(blockedMerge.ok, false);
  assert.equal(blockedMerge.status, 403);
  assert.equal(blockedMerge.error, 'cannot_merge_revoked_account');

  // Unlink guard: unlinking Google when user has 2 identities succeeds & promotes LINE
  const bobCookie = (await createSessionCookie(merged.user, makeReq('/'), env)).split(';')[0];
  const unlinkOk = await authHandler({
    request: makeReq('/api/auth/unlink', {
      method: 'POST',
      cookie: bobCookie,
      body: { provider: 'google' },
    }),
    env,
  });
  assert.equal(unlinkOk.status, 200);
  const unlinkData = await unlinkOk.json();
  assert.equal(unlinkData.user.provider, 'line');
  assert.equal(unlinkData.user.identities.length, 1);

  // Unlinking the last remaining identity MUST be rejected with 400
  const unlinkBlocked = await authHandler({
    request: makeReq('/api/auth/unlink', {
      method: 'POST',
      cookie: bobCookie,
      body: { provider: 'line' },
    }),
    env,
  });
  assert.equal(unlinkBlocked.status, 400);
  assert.equal((await unlinkBlocked.json()).error, 'cannot_unlink_last_identity');
});

test('5. Usage tracking POST /api/usage/event: silent guest 200, authenticated recording, validation, revoked 403', async () => {
  const env = makeEnv();

  // Non-POST returns 405
  const rGet = await usageHandler({ request: makeReq('/api/usage/event', { method: 'GET' }), env });
  assert.equal(rGet.status, 405);

  // Unauthenticated guest -> 200 { ok: true, recorded: false } silently!
  const rGuest = await usagePostHandler({
    request: makeReq('/api/usage/event', {
      method: 'POST',
      body: { eventType: 'camera_open', filterId: 'wreath' },
    }),
    env,
  });
  assert.equal(rGuest.status, 200);
  assert.deepEqual(await rGuest.json(), { ok: true, recorded: false });

  const guestEvents = (await env.DB.prepare('SELECT * FROM usage_events').all()).results;
  assert.equal(guestEvents.length, 0);

  // Authenticated user
  const u = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-usage-1',
    email: 'usage@example.com',
    displayName: 'Usage Tester',
  });
  const cookie = (await createSessionCookie(u.user, makeReq('/'), env)).split(';')[0];

  // Invalid eventType -> 400
  const rBad = await usagePostHandler({
    request: makeReq('/api/usage/event', {
      method: 'POST',
      cookie,
      body: { eventType: 'not_a_real_event' },
    }),
    env,
  });
  assert.equal(rBad.status, 400);

  // Valid eventType -> 200 { ok: true, recorded: true }
  const rOk = await usagePostHandler({
    request: makeReq('/api/usage/event', {
      method: 'POST',
      cookie,
      body: {
        eventType: 'filter_select',
        filterId: 'sunflower',
        filterGroup: 'guise',
        lang: 'zh',
        meta: { source: 'strip' },
      },
    }),
    env,
  });
  assert.equal(rOk.status, 200);
  assert.deepEqual(await rOk.json(), { ok: true, recorded: true });

  const row = await env.DB.prepare(
    "SELECT * FROM usage_events WHERE user_id = ? AND event_type = 'filter_select'"
  )
    .bind(u.user.id)
    .first();
  assert.equal(row.filter_id, 'sunflower');
  assert.equal(row.filter_group, 'guise');
  assert.equal(row.lang, 'zh');

  // Revoked user -> 403
  await env.DB.prepare("UPDATE users SET status = 'revoked' WHERE id = ?").bind(u.user.id).run();
  const rRevoked = await usagePostHandler({
    request: makeReq('/api/usage/event', {
      method: 'POST',
      cookie,
      body: { eventType: 'page_view' },
    }),
    env,
  });
  assert.equal(rRevoked.status, 403);
});

test('6. Admin Console API: owner-only authz, merged_into exclusion, >500 pagination, search/filters, timeline, revoke/restore', async () => {
  const env = makeEnv({ ADMIN_EMAILS: 'fake-admin@example.com' });

  // Unauthenticated -> 401
  const r401 = await adminHandler({ request: makeReq('/api/admin/overview'), env });
  assert.equal(r401.status, 401);

  // Non-owner (even if listed in ADMIN_EMAILS) -> 403 (owner isaiah.overcomer@gmail.com ONLY!)
  const fakeAdmin = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-fake-admin',
    email: 'fake-admin@example.com',
    displayName: 'Fake Admin',
  });
  const fakeAdminCookie = (await createSessionCookie(fakeAdmin.user, makeReq('/'), env)).split(';')[0];
  const r403 = await adminHandler({
    request: makeReq('/api/admin/overview', { cookie: fakeAdminCookie }),
    env,
  });
  assert.equal(r403.status, 403);

  // Owner logs in via LINE then links Google (isaiah.overcomer@gmail.com) -> dual-bound owner!
  const ownerLine = await upsertOAuthUser(env, {
    provider: 'line',
    providerSub: 'l-owner',
    displayName: 'Isaiah LINE',
  });
  assert.equal(ownerLine.isAdmin, false);

  const ownerGoogle = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-owner',
    email: 'isaiah.overcomer@gmail.com',
    displayName: 'Isaiah Google',
  });
  assert.equal(ownerGoogle.isAdmin, true);

  // Merge ownerGoogle into ownerLine -> leaves 1 active owner row + 1 merged_into audit row
  const linkedOwner = await linkOAuthIdentity(env, ownerLine.user.id, {
    provider: 'google',
    providerSub: 'g-owner',
    email: 'isaiah.overcomer@gmail.com',
    displayName: 'Isaiah Google',
  });
  assert.equal(linkedOwner.ok, true);
  assert.equal(linkedOwner.merged, true);
  assert.equal(linkedOwner.isAdmin, true);

  const adminCookie = (await createSessionCookie(linkedOwner.user, makeReq('/'), env)).split(';')[0];

  // Insert 520 more users to verify NO 500-row cap on /api/admin/users
  const now = new Date().toISOString();
  env.DB.sqlite.exec('BEGIN');
  const insertUser = env.DB.sqlite.prepare(
    'INSERT INTO users (id, provider, provider_sub, email, display_name, status, session_version, login_count, merged_into, created_at, last_login_at, last_active_at) VALUES (?, ?, ?, ?, ?, ?, 1, 1, NULL, ?, ?, ?)'
  );
  const insertId = env.DB.sqlite.prepare(
    'INSERT INTO user_identities (user_id, provider, provider_sub, email, display_name, linked_at, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  for (let i = 1; i <= 520; i++) {
    const uid = `bulk-user-${String(i).padStart(4, '0')}`;
    const prov = i % 2 === 0 ? 'google' : 'line';
    const sub = `sub-${i}`;
    const mail = prov === 'google' ? `cam${i}@example.com` : null;
    const name = `Camera User ${i}`;
    insertUser.run(uid, prov, sub, mail, name, 'active', now, now, now);
    insertId.run(uid, prov, sub, mail, name, now, now);
  }
  env.DB.sqlite.exec('COMMIT');

  // Overview counts ONLY merged_into IS NULL: fakeAdmin + linkedOwner + 520 bulk = 522 (NOT 523!)
  const ovRes = await adminHandler({
    request: makeReq('/api/admin/overview', { cookie: adminCookie }),
    env,
  });
  assert.equal(ovRes.status, 200);
  const ov = await ovRes.json();
  assert.equal(ov.totalUsers, 522);
  assert.equal(ov.activeUsers, 522);
  assert.equal(ov.revokedUsers, 0);
  assert.equal(ov.dualBoundUsers, 1);
  assert.equal(ov.googleUsers, 262); // fakeAdmin + linkedOwner + 260 even bulk
  assert.equal(ov.lineUsers, 261); // linkedOwner + 260 odd bulk
  assert.equal(ov.active24h, 522);

  // Pagination beyond 500: page 6 with pageSize 100 -> 22 users on page 6!
  const p6Res = await adminHandler({
    request: makeReq('/api/admin/users?page=6&pageSize=100', { cookie: adminCookie }),
    env,
  });
  assert.equal(p6Res.status, 200);
  const p6 = await p6Res.json();
  assert.equal(p6.total, 522);
  assert.equal(p6.page, 6);
  assert.equal(p6.pageSize, 100);
  assert.equal(p6.totalPages, 6);
  assert.equal(p6.users.length, 22);
  assert.equal(p6.hasMore, false);

  // binding=dual returns only the dual-bound owner (1 person = 1 row)
  const dualRes = await adminHandler({
    request: makeReq('/api/admin/users?binding=dual', { cookie: adminCookie }),
    env,
  });
  const dual = await dualRes.json();
  assert.equal(dual.total, 1);
  assert.equal(dual.users[0].identities.length, 2);

  // Search finds bulk user #519 across entire DB
  const searchRes = await adminHandler({
    request: makeReq('/api/admin/users?q=Camera%20User%20519', { cookie: adminCookie }),
    env,
  });
  const searchData = await searchRes.json();
  assert.equal(searchData.total, 1);
  assert.equal(searchData.users[0].id, 'bulk-user-0519');

  // Per-user events timeline with pagination
  for (let i = 0; i < 35; i++) {
    await recordUsageEvent(env, fakeAdmin.user.id, {
      eventType: 'filter_select',
      filterId: `f-${i}`,
      filterGroup: 'funny',
      lang: 'zh',
    });
  }
  const evPage1 = await adminHandler({
    request: makeReq(`/api/admin/users/${fakeAdmin.user.id}/events?page=1&pageSize=30`, {
      cookie: adminCookie,
    }),
    env,
  });
  assert.equal(evPage1.status, 200);
  const ev1 = await evPage1.json();
  assert.equal(ev1.events.length, 30);
  assert.equal(ev1.hasMore, true);
  assert.ok(ev1.total >= 36); // 1 login + 35 filter_select

  const evPage2 = await adminHandler({
    request: makeReq(`/api/admin/users/${fakeAdmin.user.id}/events?page=2&pageSize=30`, {
      cookie: adminCookie,
    }),
    env,
  });
  const ev2 = await evPage2.json();
  assert.equal(ev2.hasMore, false);
  assert.equal(ev2.events.length, ev1.total - 30);

  // Owner/self revoke protection
  const selfRevoke = await adminHandler({
    request: makeReq(`/api/admin/users/${linkedOwner.user.id}/revoke`, {
      method: 'POST',
      cookie: adminCookie,
      body: { reason: 'test' },
    }),
    env,
  });
  assert.equal(selfRevoke.status, 400);

  // Revoke regular user -> immediately invalidates session & blocks re-login
  const revokeRes = await adminHandler({
    request: makeReq(`/api/admin/users/${fakeAdmin.user.id}/revoke`, {
      method: 'POST',
      cookie: adminCookie,
      body: { reason: 'spam' },
    }),
    env,
  });
  assert.equal(revokeRes.status, 200);

  const meAfterRevoke = await authHandler({
    request: makeReq('/api/auth/me', { cookie: fakeAdminCookie }),
    env,
  });
  assert.equal(meAfterRevoke.status, 403);

  const reloginBlocked = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-fake-admin',
    email: 'fake-admin@example.com',
    displayName: 'Fake Admin',
  });
  assert.equal(reloginBlocked.revoked, true);

  // Restore user -> old cookie still invalid because session_version incremented, fresh login succeeds
  const restoreRes = await adminHandler({
    request: makeReq(`/api/admin/users/${fakeAdmin.user.id}/restore`, {
      method: 'POST',
      cookie: adminCookie,
    }),
    env,
  });
  assert.equal(restoreRes.status, 200);

  const oldCookieAfterRestore = await authHandler({
    request: makeReq('/api/auth/me', { cookie: fakeAdminCookie }),
    env,
  });
  assert.equal((await oldCookieAfterRestore.json()).authenticated, false);

  const reloginOk = await upsertOAuthUser(env, {
    provider: 'google',
    providerSub: 'g-fake-admin',
    email: 'fake-admin@example.com',
    displayName: 'Fake Admin',
  });
  assert.equal(reloginOk.revoked, false);
});

test('7. Config files, CSP, service workers, HTML integration, tracking hooks & copy safety rules', () => {
  const root = new URL('../', import.meta.url);

  // wrangler.toml & _routes.json & .gitignore
  const wrangler = readFileSync(new URL('wrangler.toml', root), 'utf8');
  assert.match(wrangler, /name\s*=\s*"ar-cam"/);
  assert.match(wrangler, /database_name\s*=\s*"ar-cam-db"/);
  assert.match(wrangler, /database_id\s*=\s*"eea1bff8-f278-4981-b570-c74ade89f673"/);

  const routes = JSON.parse(readFileSync(new URL('_routes.json', root), 'utf8'));
  assert.deepEqual(routes, { version: 1, include: ['/api/*'], exclude: [] });

  const gitignore = readFileSync(new URL('.gitignore', root), 'utf8');
  assert.match(gitignore, /node_modules\//);
  assert.match(gitignore, /\.wrangler\//);

  // sw.js & ark/sw.js
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  assert.match(sw, /const VERSION = '1\.6\.0'/);
  assert.match(sw, /assets\/auth-admin\.js/);
  assert.match(sw, /assets\/auth-admin\.css/);
  assert.match(sw, /u\.pathname\.startsWith\('\/api\/'\)/);
  assert.match(sw, /\(\?:assets\|js\|fonts\|icons\|vendor\)/);

  const arkSw = readFileSync(new URL('ark/sw.js', root), 'utf8');
  assert.match(arkSw, /u\.pathname\.startsWith\('\/api\/'\)/);

  // index.html & ark/index.html CSP + asset includes
  const indexHtml = readFileSync(new URL('index.html', root), 'utf8');
  assert.match(indexHtml, /https:\/\/lh3\.googleusercontent\.com/);
  assert.match(indexHtml, /https:\/\/profile\.line-scdn\.net/);
  assert.match(indexHtml, /assets\/auth-admin\.css/);
  assert.match(indexHtml, /assets\/auth-admin\.js/);

  const arkHtml = readFileSync(new URL('ark/index.html', root), 'utf8');
  assert.match(arkHtml, /https:\/\/lh3\.googleusercontent\.com/);
  assert.match(arkHtml, /https:\/\/profile\.line-scdn\.net/);
  assert.match(arkHtml, /\.\.\/assets\/auth-admin\.css/);
  assert.match(arkHtml, /\.\.\/assets\/auth-admin\.js/);

  // Tracking hooks in js/app.js and ark/js/app.js
  const appJs = readFileSync(new URL('js/app.js', root), 'utf8');
  for (const ev of [
    'camera_open',
    'photo_pick',
    'filter_select',
    'photo_capture',
    'video_record',
    'result_save',
    'result_share',
    'lang_switch',
    'page_view',
  ]) {
    assert.match(appJs, new RegExp(`__arcamTrack\\?\\.\\('${ev}'`), `Missing ${ev} hook in js/app.js`);
  }

  const arkJs = readFileSync(new URL('ark/js/app.js', root), 'utf8');
  for (const ev of ['ark_scene_open', 'ark_ar_launch', 'lang_switch']) {
    assert.match(arkJs, new RegExp(`__arcamTrack\\?\\.\\('${ev}'`), `Missing ${ev} hook in ark/js/app.js`);
  }

  // Frontend safety & Traditional Chinese copy rules
  const frontendJs = readFileSync(new URL('assets/auth-admin.js', root), 'utf8');
  assert.doesNotMatch(frontendJs, /\.innerHTML\b/);
  assert.doesNotMatch(frontendJs, /借著/);
  assert.doesNotMatch(frontendJs, /[\u271d\u271e\u2020\u271a\u271f]|十字架/);
});
