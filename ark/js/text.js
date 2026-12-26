// Every word on the page, in Chinese and English. Verses are copied word for word:
// Chinese Recovery Version from line.twgbr.org, English Recovery Version from bibleread.online. *…* marks the version's own italics.
import { CUBIT, TEXT, CHOSEN, cm, m } from './config.js';
const [L, W, H] = TEXT.ark.map(cm), R = m(TEXT.room).toFixed(1).replace(/\.0$/, ''), C = Math.round(CUBIT * 1000) / 10;
export const LINKS = {
  zh: { exo: 'https://line.twgbr.org/recoveryversion/bible/02.html#C25Exod', exo26: 'https://line.twgbr.org/recoveryversion/bible/02.html#C26Exod', rev61: 'https://line.twgbr.org/life-study/66_61.html', exo97: 'https://line.twgbr.org/life-study/2_97.html' },
  en: { exo: 'https://bibleread.online/bible/exodus/25/#10', exo26: 'https://bibleread.online/bible/exodus/26/#33' },
};
const zh = {
  html: 'zh-Hant', other: 'English', otherLang: 'en', title: '約櫃和至聖所', lead: '讀出埃及記二十五章，看約櫃一件一件作成，再把它照真實的大小放在地上。',
  start: '開始讀', again: '已經讀過，直接看約櫃', next: '下一節', prev: '上一節', finish: '看約櫃', help: '說明', camera: '召會生活AR相機', hub: '網頁總覽', close: '完成', readAll: '讀全段',
  stage: '約櫃的立體圖，可以用手指轉動', dims: '尺寸', man: '人形', inside: '走近看', outside: '退遠看',
  steps: [
    { id: 'v10', ref: '出埃及記 二五10', verse: '他們要用皂莢木作一個櫃，長二肘半，寬一肘半，高一肘半。', note: `約長 ${L} 公分，寬 ${W} 公分，高 ${H} 公分。` },
    { id: 'v11', ref: '出埃及記 二五11', verse: '你要把櫃裏外包上純金，四圍鑲上金牙邊。', note: '金牙邊的高低和花樣，經文沒有說。' },
    { id: 'v12', ref: '出埃及記 二五12', verse: '也要鑄四個金環，安在櫃的四腳上；這邊兩環，那邊兩環。', note: '環在腳上，所以畫在很低的地方。經文沒有說是在長的兩邊，還是短的兩邊。' },
    { id: 'v13', ref: '出埃及記 二五13～14', verse: '要用皂莢木作兩根槓，用金包裹。要把槓穿在櫃旁的環內，用以抬櫃。', note: `槓的長短和粗細，經文沒有說。這裏畫成 ${m(CHOSEN.poleLength)} 公尺長。` },
    { id: 'v17', ref: '出埃及記 二五17', verse: '要用純金作遮罪蓋，長二肘半，寬一肘半。', note: '蓋和櫃一樣長、一樣寬。經文沒有說蓋有多厚。' },
    { id: 'v20', ref: '出埃及記 二五20', verse: '兩個基路伯要在蓋上展開翅膀，遮掩遮罪蓋；基路伯要臉對臉，朝著遮罪蓋。', note: '經文說到翅膀和臉的方向，沒有說全部的樣貌，所以只畫輪廓。' },
    { id: 'v22', ref: '出埃及記 二五22', verse: '我要在那裏與你相會，又要從見證的櫃遮罪蓋上兩個基路伯中間，和你說我所要吩咐你傳給以色列人的一切事。', note: '' },
  ],
  ark: { head: '約櫃', body: `長約 ${L} 公分，高約 ${H} 公分，加上基路伯到 ${Math.round((TEXT.ark[2] + CHOSEN.coverThick + 1.06) * CUBIT * 100)} 公分左右。用手指轉動看，或放到地上走近看。`, place: '放到地上看', room: '看至聖所有多大' },
  room: { ref: '出埃及記 二六33', verse: '要使幔子垂在扣鈎下，把見證的櫃抬進幔子內；這幔子要為你們將聖所和至聖所隔開。', note: `至聖所長、寬、高各十肘，約 ${R} 公尺。橫桿一節是一肘。`, src: '啟示錄生命讀經第六十一篇', place: '放到地上，走進去看', back: '回到約櫃' },
  dim: { l: ['長二肘半', `約 ${L} 公分`], w: ['寬一肘半', `約 ${W} 公分`], h: ['高一肘半', `約 ${H} 公分`], r: ['十肘', `約 ${R} 公尺`], man: ['170 公分'] },
  plaqueArk: { title: '約櫃', ref: '出埃及記二十五章10～22節', rows: ['長二肘半，寬一肘半，高一肘半', `約 ${L} × ${W} × ${H} 公分`], verse: '「我要在那裏與你相會」' },
  plaqueRoom: { title: '至聖所', ref: '出埃及記二十六章33～34節', rows: ['長、寬、高各十肘', `約 ${R} × ${R} × ${R} 公尺`], verse: '「這幔子要為你們將聖所和至聖所隔開」' }, veil: '幔子在這一面  出二六33',
  ar: { scan: '把手機對著地板，慢慢左右移動', tapArk: '點一下地板，放下約櫃', tapRoom: '點一下地板，那裏是幔子的位置，至聖所在前面', placedArk: '走近看，也可以繞著看', placedRoom: '往前走，就走進至聖所的範圍', again: '重新放', quit: '結束', space: '走動前先看看四周，留意腳邊和身後的人。' },
  before: { ark: '前面要有大約 3 公尺寬的空地。', room: `前面要有大約 ${Math.ceil(TEXT.room * CUBIT)} 公尺見方的空地，會所大廳或戶外比較合適。` },
  no: { title: '這台裝置不能放到地上看', desktop: '用手機掃這個圖，就能在手機上打開。', phone: '這支手機沒有 AR 功能，或還沒裝「Google Play 服務 - AR」。仍然可以在這裏轉動、走近看。', fail: 'AR 沒有打開。請讓瀏覽器使用相機，再試一次。' },
  inapp: { title: '要用 {b} 才能放到地上', body: '你現在是在 {app} 裏面看。讀經和轉動都可以，但 {app} 打不開 AR。', open: '用 {b} 開啟', how: '點畫面角落的「⋯」選單，選「用瀏覽器開啟」。', copy: '複製網址', copied: '已複製，貼到 {b} 就能開。' },
  helpBox: {
    how: '怎麼用', tips: ['先一節一節讀，約櫃會跟著經文作成。讀完就能看全部。', '用一隻手指轉動，用兩隻手指放大縮小。', '按「放到地上看」，手機會打開相機，約櫃就照真實大小站在地板上。', 'iPhone 和 iPad 會跳到系統自己的 AR 畫面，看完按左上角的 ✕ 回來。', '小組一起看時，可以用一支手機接投影。'],
    silent: '經文沒有說，這裏自己選的畫法', silentLead: '看的時候請分清楚，下面這些不是經文說的：',
    chosen: [`一肘以 ${C} 公分計算。這是常用的概數，經文沒有換算。`, '櫃的腳算在一肘半的高度裏，畫得很短。', `金牙邊畫成一條金邊，上面有一排小圓齒，高約 ${cm(CHOSEN.rimDrop + CHOSEN.rimRise + CHOSEN.tooth)} 公分。`, '環和槓畫在長的兩邊。', `槓長 ${m(CHOSEN.poleLength)} 公尺，粗約 ${cm(CHOSEN.poleR * 2)} 公分。`, `遮罪蓋厚約 ${cm(CHOSEN.coverThick)} 公分。`, '基路伯只有輪廓，不畫臉。站著的樣子、高度，和翅膀尖有沒有相碰，都是自己選的。', '櫃放在至聖所正中間，長的一邊對著幔子。', '見證版放在櫃裏（二五16），蓋上就看不見，所以沒有畫。', '至聖所只畫邊線，不是豎板和幔子的樣子。'],
    read: '接著讀', links: [['出埃及記二十五章，恢復本', 'exo'], ['出埃及記二十六章，恢復本', 'exo26'], ['出埃及記生命讀經第九十七篇', 'exo97'], ['啟示錄生命讀經第六十一篇', 'rev61']],
    priv: '隱私', privBody: '相機畫面只在手機裏用，不會錄下，也不會上傳。', news: '新功能', newsList: ['第一版：七段經文、約櫃、至聖所，中英文介面。'], credits: '經文引自聖經恢復本。立體圖用 three.js（MIT 授權）畫成。經文字型：思源宋體（OFL 授權）。', lang: '語言',
  },
};
const en = {
  html: 'en', other: '中文', otherLang: 'zh', title: 'The Ark and the Holy of Holies', lead: 'Read Exodus 25 and see the Ark made piece by piece. Then stand it on your own floor at its real size.',
  start: 'Start reading', again: 'I’ve read it. Show the Ark', next: 'Next verse', prev: 'Back', finish: 'See the Ark', help: 'About', camera: 'Church Life AR Camera', hub: 'All my pages', close: 'Done', readAll: 'Read the whole passage',
  stage: 'A 3D view of the Ark. Drag to turn it.', dims: 'Sizes', man: 'Person', inside: 'Step closer', outside: 'Step back',
  steps: [
    { id: 'v10', ref: 'Exodus 25:10', verse: 'And they shall make an ark of acacia wood: two and a half cubits shall be its length; and one and a half cubits, its width; and one and a half cubits, its height.', note: `About ${L} cm long, ${W} cm wide and ${H} cm high.` },
    { id: 'v11', ref: 'Exodus 25:11', verse: 'And you shall overlay it with pure gold; inside and outside you shall overlay it; and you shall make a rim of gold upon it all around.', note: 'The text doesn’t give the height or pattern of the rim.' },
    { id: 'v12', ref: 'Exodus 25:12', verse: 'And you shall cast four rings of gold for it, and put *them* on its four feet; and two rings shall be on one side of it, and two rings on the other side of it.', note: 'The rings are on the feet, so they are drawn low. The text doesn’t say whether they were on the long sides or the short ones.' },
    { id: 'v13', ref: 'Exodus 25:13-14', verse: 'And you shall make poles of acacia wood and overlay them with gold. And you shall put the poles into the rings on the sides of the Ark to carry the Ark with them.', note: `The text doesn’t give the length or thickness of the poles. Here they are ${m(CHOSEN.poleLength)} m long.` },
    { id: 'v17', ref: 'Exodus 25:17', verse: 'And you shall make an expiation cover of pure gold: two and a half cubits shall be its length, and one and a half cubits, its width.', note: 'The cover is as long and as wide as the Ark. The text doesn’t say how thick it was.' },
    { id: 'v20', ref: 'Exodus 25:20', verse: 'And the cherubim shall spread out their wings above *the cover*, covering the expiation cover with their wings, with their faces toward one another; the faces of the cherubim shall be toward the expiation cover.', note: 'The text tells us about the wings and which way the faces turned, not the whole appearance. Only an outline is drawn.' },
    { id: 'v22', ref: 'Exodus 25:22', verse: 'And there I will meet with you, and I will speak with you from above the expiation cover, from between the two cherubim which are upon the Ark of the Testimony, of everything which I will give you in commandment to the children of Israel.', note: '' },
  ],
  ark: { head: 'The Ark', body: `About ${L} cm long and ${H} cm high, or about ${Math.round((TEXT.ark[2] + CHOSEN.coverThick + 1.06) * CUBIT * 100)} cm with the cherubim. Turn it with a finger, or stand it on the floor and walk up to it.`, place: 'Place it on the floor', room: 'See the Holy of Holies' },
  room: { ref: 'Exodus 26:33', verse: 'And you shall hang up the veil under the clasps and bring in the Ark of the Testimony there within the veil; and the veil shall make a separation for you between the Holy Place and the Holy of Holies.', note: `The Holy of Holies was ten cubits long, wide and high, about ${R} m each way. Each section of a bar is one cubit.`, src: '', place: 'Place it and walk in', back: 'Back to the Ark' },
  dim: { l: ['2½ cubits long', `about ${L} cm`], w: ['1½ wide', `about ${W} cm`], h: ['1½ high', `about ${H} cm`], r: ['10 cubits', `about ${R} m`], man: ['170 cm'] },
  plaqueArk: { title: 'The Ark', ref: 'Exodus 25:10-22', rows: ['2½ cubits long, 1½ wide, 1½ high', `About ${L} × ${W} × ${H} cm`], verse: '“And there I will meet with you”' },
  plaqueRoom: { title: 'The Holy of Holies', ref: 'Exodus 26:33-34', rows: ['Ten cubits long, wide and high', `About ${R} × ${R} × ${R} m`], verse: '“the veil shall make a separation for you between the Holy Place and the Holy of Holies”' }, veil: 'The veil was on this side   Exo. 26:33',
  ar: { scan: 'Point your phone at the floor and move it slowly', tapArk: 'Tap the floor to place the Ark', tapRoom: 'Tap the floor where the veil should be. The Holy of Holies lies beyond it.', placedArk: 'Walk up to it, or walk around it', placedRoom: 'Walk forward to go inside the Holy of Holies', again: 'Place again', quit: 'Finish', space: 'Look around before you walk, and mind the people near you.' },
  before: { ark: 'You’ll need about 3 m of clear floor in front of you.', room: `You’ll need a clear space about ${Math.ceil(TEXT.room * CUBIT)} m square, such as a meeting hall or outdoors.` },
  no: { title: 'This device can’t place it on the floor', desktop: 'Scan this with your phone to open the page there.', phone: 'This phone has no AR, or “Google Play Services for AR” isn’t installed. You can still turn the Ark and step closer here.', fail: 'AR didn’t open. Let the browser use the camera, then try again.' },
  inapp: { title: 'Open this in {b} to use AR', body: 'You’re viewing this page inside {app}. Reading and turning the Ark work here, but AR doesn’t.', open: 'Open in {b}', how: 'Tap the “⋯” menu in the corner and choose “Open in browser”.', copy: 'Copy link', copied: 'Copied. Paste it into {b}.' },
  helpBox: {
    how: 'How it works', tips: ['Read verse by verse and the Ark is made as you go. When you finish, you can see all of it.', 'Turn it with one finger. Zoom with two.', 'Press “Place it on the floor”. Your phone opens the camera and the Ark stands on the floor at its real size.', 'iPhone and iPad switch to their own AR screen. Tap ✕ at the top left to come back.', 'For a group, connect one phone to a projector.'],
    silent: 'What the text doesn’t say', silentLead: 'These were chosen for the drawing. They are not from the text:',
    chosen: [`One cubit is taken as ${C} cm. It’s a common round figure; the text gives no conversion.`, 'The feet are short and are counted in the height of 1½ cubits.', `The rim is a gold edge with a row of small rounded teeth, about ${cm(CHOSEN.rimDrop + CHOSEN.rimRise + CHOSEN.tooth)} cm high.`, 'The rings and poles are on the long sides.', `The poles are ${m(CHOSEN.poleLength)} m long and about ${cm(CHOSEN.poleR * 2)} cm thick.`, `The expiation cover is about ${cm(CHOSEN.coverThick)} cm thick.`, 'The cherubim are outlines with no faces. That they stand, their height, and whether the wing tips touch were all chosen.', 'The Ark is in the middle of the Holy of Holies with a long side toward the veil.', 'The Testimony was put into the Ark (25:16). It can’t be seen under the cover, so it isn’t drawn.', 'Only the edges of the Holy of Holies are drawn, not the boards or the veil.'],
    read: 'Read on', links: [['Exodus 25, Recovery Version', 'exo'], ['Exodus 26, Recovery Version', 'exo26']],
    priv: 'Privacy', privBody: 'The camera picture is used on your phone only. It is not recorded or uploaded.', news: 'What’s new', newsList: ['First version: seven passages, the Ark, the Holy of Holies, in Chinese and English.'], credits: 'Verses are from the Holy Bible Recovery Version. The 3D drawing uses three.js (MIT License). Verse font: Noto Serif TC (OFL).', lang: 'Language',
  },
};
export const WORDS = { zh, en };
