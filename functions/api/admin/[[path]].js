// AR 濾鏡相機 (ar-cam) — Admin Console API (owner = isaiah.overcomer@gmail.com ONLY)
import {
  formatIdentity,
  formatUser,
  getUserIdentities,
  isUserAdmin,
  isUserOwner,
  jsonResponse,
  requireAdmin,
} from '../_lib/auth.js';

function parsePositiveInt(val, fallback, max) {
  const n = Number.parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(n) || n < 1) return fallback;
  return max ? Math.min(n, max) : n;
}

async function handleOverview(env) {
  const db = env.DB;
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const userStats = await db
    .prepare(
      `SELECT
        COUNT(*) AS totalUsers,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS activeUsers,
        SUM(CASE WHEN status = 'revoked' THEN 1 ELSE 0 END) AS revokedUsers,
        SUM(CASE WHEN last_active_at >= ? THEN 1 ELSE 0 END) AS active24h
       FROM users
       WHERE merged_into IS NULL`
    )
    .bind(since24h)
    .first();

  const providerStats = await db
    .prepare(
      `SELECT
        SUM(CASE WHEN provider_count >= 2 THEN 1 ELSE 0 END) AS dualBoundUsers,
        SUM(CASE WHEN has_google = 1 THEN 1 ELSE 0 END) AS googleUsers,
        SUM(CASE WHEN has_line = 1 THEN 1 ELSE 0 END) AS lineUsers
       FROM (
         SELECT
           u.id,
           COUNT(DISTINCT ui.provider) AS provider_count,
           MAX(CASE WHEN ui.provider = 'google' OR u.provider = 'google' THEN 1 ELSE 0 END) AS has_google,
           MAX(CASE WHEN ui.provider = 'line' OR u.provider = 'line' THEN 1 ELSE 0 END) AS has_line
         FROM users u
         LEFT JOIN user_identities ui ON ui.user_id = u.id
         WHERE u.merged_into IS NULL
         GROUP BY u.id
       )`
    )
    .first();

  const eventStats = await db
    .prepare(
      `SELECT COUNT(*) AS totalEvents
       FROM usage_events e
       INNER JOIN users u ON u.id = e.user_id
       WHERE u.merged_into IS NULL`
    )
    .first();

  return jsonResponse({
    totalUsers: Number(userStats?.totalUsers || 0),
    activeUsers: Number(userStats?.activeUsers || 0),
    revokedUsers: Number(userStats?.revokedUsers || 0),
    dualBoundUsers: Number(providerStats?.dualBoundUsers || 0),
    googleUsers: Number(providerStats?.googleUsers || 0),
    lineUsers: Number(providerStats?.lineUsers || 0),
    totalEvents: Number(eventStats?.totalEvents || 0),
    active24h: Number(userStats?.active24h || 0),
  });
}

async function handleListUsers(request, env) {
  const db = env.DB;
  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || '').trim();
  const status = (url.searchParams.get('status') || 'all').trim().toLowerCase();
  const binding = (url.searchParams.get('binding') || url.searchParams.get('provider') || 'all')
    .trim()
    .toLowerCase();
  const page = parsePositiveInt(url.searchParams.get('page'), 1, 100000);
  const pageSize = parsePositiveInt(
    url.searchParams.get('pageSize') ?? url.searchParams.get('limit'),
    25,
    100
  );
  const offset = (page - 1) * pageSize;

  const whereClauses = ['u.merged_into IS NULL'];
  const params = [];

  if (status === 'active' || status === 'revoked') {
    whereClauses.push('u.status = ?');
    params.push(status);
  }

  if (binding === 'dual' || binding === 'both') {
    whereClauses.push(
      '(SELECT COUNT(DISTINCT ui.provider) FROM user_identities ui WHERE ui.user_id = u.id) >= 2'
    );
  } else if (binding === 'google') {
    whereClauses.push(
      "(u.provider = 'google' OR EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'google'))"
    );
  } else if (binding === 'line') {
    whereClauses.push(
      "(u.provider = 'line' OR EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'line'))"
    );
  } else if (binding === 'google_only') {
    whereClauses.push(
      "EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'google') AND NOT EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'line')"
    );
  } else if (binding === 'line_only') {
    whereClauses.push(
      "EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'line') AND NOT EXISTS (SELECT 1 FROM user_identities ui WHERE ui.user_id = u.id AND ui.provider = 'google')"
    );
  }

  if (q) {
    const like = `%${q.toLowerCase()}%`;
    whereClauses.push(
      `(LOWER(COALESCE(u.display_name, '')) LIKE ?
        OR LOWER(COALESCE(u.email, '')) LIKE ?
        OR LOWER(u.id) LIKE ?
        OR EXISTS (
          SELECT 1 FROM user_identities ui
          WHERE ui.user_id = u.id
            AND (
              LOWER(COALESCE(ui.display_name, '')) LIKE ?
              OR LOWER(COALESCE(ui.email, '')) LIKE ?
              OR LOWER(COALESCE(ui.provider_sub, '')) LIKE ?
            )
        ))`
    );
    params.push(like, like, like, like, like, like);
  }

  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const countRow = await db
    .prepare(`SELECT COUNT(*) AS total FROM users u ${whereSql}`)
    .bind(...params)
    .first();
  const total = Number(countRow?.total || 0);

  const usersRes = await db
    .prepare(
      `SELECT u.*,
        (SELECT COUNT(*) FROM usage_events e WHERE e.user_id = u.id) AS event_count
       FROM users u
       ${whereSql}
       ORDER BY u.last_active_at DESC, u.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .bind(...params, pageSize, offset)
    .all();

  const rows = usersRes?.results || [];
  const identitiesByUser = new Map();

  if (rows.length > 0) {
    const placeholders = rows.map(() => '?').join(', ');
    const ids = rows.map(r => r.id);
    const idRes = await db
      .prepare(
        `SELECT id, user_id, provider, provider_sub, email, display_name, avatar_url, linked_at, last_login_at
         FROM user_identities
         WHERE user_id IN (${placeholders})
         ORDER BY linked_at ASC, id ASC`
      )
      .bind(...ids)
      .all();
    for (const idRow of idRes?.results || []) {
      const list = identitiesByUser.get(idRow.user_id) || [];
      list.push(idRow);
      identitiesByUser.set(idRow.user_id, list);
    }
  }

  const users = rows.map(row => {
    const ids = identitiesByUser.get(row.id) || [];
    const formatted = formatUser(row, ids, isUserAdmin(row, ids));
    formatted.eventCount = Number(row.event_count || 0);
    formatted.isOwner = isUserOwner(row, ids);
    return formatted;
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return jsonResponse({
    users,
    total,
    page,
    pageSize,
    totalPages,
    hasMore: offset + users.length < total,
  });
}

async function handleUserEvents(request, env, userId) {
  const db = env.DB;
  const user = await db
    .prepare('SELECT * FROM users WHERE id = ? AND merged_into IS NULL')
    .bind(userId)
    .first();
  if (!user) {
    return jsonResponse({ error: 'user_not_found' }, 404);
  }

  const identities = await getUserIdentities(db, userId);
  const url = new URL(request.url);
  const page = parsePositiveInt(url.searchParams.get('page'), 1, 100000);
  const pageSize = parsePositiveInt(
    url.searchParams.get('pageSize') ?? url.searchParams.get('limit'),
    30,
    100
  );
  const offset = (page - 1) * pageSize;
  const typeFilter = (url.searchParams.get('type') || '').trim();

  const summaryRes = await db
    .prepare(
      `SELECT event_type AS eventType, COUNT(*) AS count
       FROM usage_events
       WHERE user_id = ?
       GROUP BY event_type
       ORDER BY count DESC`
    )
    .bind(userId)
    .all();

  const whereParts = ['user_id = ?'];
  const params = [userId];
  if (typeFilter) {
    whereParts.push('event_type = ?');
    params.push(typeFilter);
  }
  const whereSql = `WHERE ${whereParts.join(' AND ')}`;

  const totalRow = await db
    .prepare(`SELECT COUNT(*) AS total FROM usage_events ${whereSql}`)
    .bind(...params)
    .first();
  const total = Number(totalRow?.total || 0);

  const eventsRes = await db
    .prepare(
      `SELECT id, event_type, filter_id, filter_group, scene, lang, meta_json, created_at
       FROM usage_events
       ${whereSql}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`
    )
    .bind(...params, pageSize, offset)
    .all();

  const events = (eventsRes?.results || []).map(e => {
    let meta = null;
    if (e.meta_json) {
      try {
        meta = JSON.parse(e.meta_json);
      } catch {
        meta = e.meta_json;
      }
    }
    return {
      id: e.id,
      eventType: e.event_type,
      filterId: e.filter_id || null,
      filterGroup: e.filter_group || null,
      scene: e.scene || null,
      lang: e.lang || null,
      meta,
      createdAt: e.created_at,
    };
  });

  const formattedUser = formatUser(user, identities, isUserAdmin(user, identities));
  formattedUser.isOwner = isUserOwner(user, identities);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return jsonResponse({
    user: formattedUser,
    identities: identities.map(formatIdentity),
    summary: (summaryRes?.results || []).map(r => ({
      eventType: r.eventType,
      count: Number(r.count || 0),
    })),
    events,
    total,
    page,
    pageSize,
    totalPages,
    hasMore: offset + events.length < total,
  });
}

async function handleRevokeUser(request, env, adminAuth, userId) {
  const db = env.DB;
  if (userId === adminAuth.user.id) {
    return jsonResponse({ error: 'cannot_revoke_self' }, 400);
  }

  const target = await db
    .prepare('SELECT * FROM users WHERE id = ? AND merged_into IS NULL')
    .bind(userId)
    .first();
  if (!target) {
    return jsonResponse({ error: 'user_not_found' }, 404);
  }

  const targetIdentities = await getUserIdentities(db, userId);
  if (isUserOwner(target, targetIdentities)) {
    return jsonResponse({ error: 'cannot_revoke_owner' }, 403);
  }

  let reason = null;
  try {
    const body = await request.json();
    if (typeof body?.reason === 'string' && body.reason.trim()) {
      reason = body.reason.trim().slice(0, 256);
    }
  } catch {
    // Optional JSON body
  }

  const now = new Date().toISOString();
  await db
    .prepare(
      'UPDATE users SET status = ?, revoked_at = ?, revoked_reason = ?, session_version = session_version + 1 WHERE id = ?'
    )
    .bind('revoked', now, reason, userId)
    .run();

  const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
  return jsonResponse({
    ok: true,
    user: formatUser(updated, targetIdentities, isUserAdmin(updated, targetIdentities)),
  });
}

async function handleRestoreUser(env, userId) {
  const db = env.DB;
  const target = await db
    .prepare('SELECT * FROM users WHERE id = ? AND merged_into IS NULL')
    .bind(userId)
    .first();
  if (!target) {
    return jsonResponse({ error: 'user_not_found' }, 404);
  }

  await db
    .prepare('UPDATE users SET status = ?, revoked_at = NULL, revoked_reason = NULL WHERE id = ?')
    .bind('active', userId)
    .run();

  const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
  const identities = await getUserIdentities(db, userId);
  return jsonResponse({
    ok: true,
    user: formatUser(updated, identities, isUserAdmin(updated, identities)),
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const guard = await requireAdmin(request, env);
  if (!guard.ok) return guard.response;

  const method = request.method.toUpperCase();
  const url = new URL(request.url);
  const subPath = url.pathname.replace(/^\/api\/admin\/?/, '').replace(/\/+$/, '');

  if (method === 'GET' && subPath === 'overview') {
    return handleOverview(env);
  }

  if (method === 'GET' && subPath === 'users') {
    return handleListUsers(request, env);
  }

  const eventsMatch = subPath.match(/^users\/([^/]+)\/events$/);
  if (method === 'GET' && eventsMatch) {
    return handleUserEvents(request, env, decodeURIComponent(eventsMatch[1]));
  }

  const revokeMatch = subPath.match(/^users\/([^/]+)\/revoke$/);
  if (method === 'POST' && revokeMatch) {
    return handleRevokeUser(request, env, guard.auth, decodeURIComponent(revokeMatch[1]));
  }

  const restoreMatch = subPath.match(/^users\/([^/]+)\/restore$/);
  if (method === 'POST' && restoreMatch) {
    return handleRestoreUser(env, decodeURIComponent(restoreMatch[1]));
  }

  return jsonResponse({ error: 'not_found' }, 404);
}
