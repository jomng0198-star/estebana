/**
 * يامال العز | جدار الوفاء + الجدار الإلكتروني
 * يحفظ المشاركات في جدول Google، والرسومات والصور في مجلد على Drive.
 * مشاركات «جدار الوفاء» لا تظهر للزوار إلا بعد اعتمادها من المشرفة.
 *
 * التحديث بعد لصق الكود: نشر ← إدارة عمليات النشر ← ✏️ تعديل ← الإصدار: إصدار جديد ← نشر
 * (يبقى رابط /exec نفسه). وافقي على الأذونات الجديدة (Drive) عند طلبها.
 */
const NOTIFY_EMAIL = '';          // اختياري: بريد يصله إشعار بكل مشاركة جديدة
const ADMIN_CODE   = '2026';      // رمز دخول المشرفين
const FOLDER_NAME  = 'يامال العز - مشاركات';

/* ---------- جدار الوفاء ---------- */
const WF_HEAD = ['التاريخ','الفئة','الاسم','الصف','النوع','الإهداء','الملصق','البطاقة','البصمة','الصورة','الرسمة','id','at','الحالة'];
const ST = {pending:'بانتظار المراجعة', approved:'معتمدة', hidden:'مخفية'};
const CATS = {student:'طالبة', teacher:'معلمة', parent:'ولي أمر', other:'أخرى'};

function wf_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('جدار الوفاء');
  if (!sh) { sh = ss.insertSheet('جدار الوفاء'); sh.appendRow(WF_HEAD); sh.getRange(1,1,1,WF_HEAD.length).setFontWeight('bold').setBackground('#cfe8d6'); sh.setRightToLeft(true); sh.setFrozenRows(1); }
  return sh;
}
function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}
function saveImg_(dataUrl, name) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) return '';
  const bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > 2.6 * 1024 * 1024) return '';
  const f = folder_().createFile(Utilities.newBlob(bytes, m[1], name));
  return f.getUrl();
}
function clean_(s, n) { return String(s || '').replace(/[<>]/g, '').slice(0, n); }

function wfAdd_(d) {
  const text = clean_(d.text, 300);
  if (!text && !d.drawing && !d.image) return {ok:false};
  const id = clean_(d.id, 30) || String(Date.now());
  const img = d.image ? saveImg_(d.image, 'صورة-' + id) : '';
  const drw = d.drawing ? saveImg_(d.drawing, 'رسمة-' + id) : '';
  wf_().appendRow([new Date(), CATS[d.cat] || 'أخرى', clean_(d.name,40), clean_(d.grade,30), clean_(d.kind,20), text, clean_(d.sticker,8), clean_(d.card,12), clean_(d.stamp,12), img, drw, id, Number(d.at) || Date.now(), ST.pending]);
  if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'يامال العز | مشاركة جديدة بانتظار المراجعة', (CATS[d.cat]||'') + ' ' + (d.name||'') + '\n' + text + '\n\n' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  return {ok:true};
}
function wfRows_() {
  const sh = wf_(); const n = sh.getLastRow(); if (n < 2) return [];
  return sh.getRange(2,1,n-1,WF_HEAD.length).getValues();
}
function wfList_() {
  const rev = {}; Object.keys(CATS).forEach(function(k){ rev[CATS[k]] = k; });
  return wfRows_().filter(function(r){ return r[13] === ST.approved && r[5]; }).map(function(r){
    return {id:String(r[11]), cat:rev[r[1]]||'other', text:r[5], sticker:r[6], card:r[7], stamp:r[8], at:Number(r[12])||new Date(r[0]).getTime()};
  }).slice(-500);
}
function wfAdmin_() {
  return wfRows_().map(function(r){
    return {id:String(r[11]), cat:r[1], name:r[2], grade:r[3], kind:r[4], text:r[5], sticker:r[6], card:r[7], stamp:r[8], image:r[9], drawing:r[10], at:Number(r[12])||new Date(r[0]).getTime(), status:r[13]};
  }).reverse().slice(0, 400);
}
function wfSet_(id, status) {
  const sh = wf_(); const n = sh.getLastRow(); if (n < 2) return false;
  const ids = sh.getRange(2,12,n-1,1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) { sh.getRange(i+2,14).setValue(ST[status] || ST.pending); return true; }
  return false;
}

/* ---------- الجدار الإلكتروني (النسخ السابقة) ---------- */
const COLS = {students:'الطالبات', parents:'أولياء الأمور', teachers:'المعلمات'};
const HEAD = ['التاريخ','القسم','الاسم','المشاركة','المدرسة','اللون','id','at','مخفية','الجدار'];
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('الجدار');
  if (!sh) { sh = ss.insertSheet('الجدار'); sh.appendRow(HEAD); sh.getRange(1,1,1,HEAD.length).setFontWeight('bold').setBackground('#cfe8d6'); sh.setRightToLeft(true); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.tryLock(15000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.action === 'wf_add') return json_(wfAdd_(d));
    if (d.action === 'wf_admin') return json_(String(d.code) === ADMIN_CODE ? {ok:true, rows:wfAdmin_()} : {ok:false});
    if (d.action === 'wf_set') return json_(String(d.code) === ADMIN_CODE ? {ok:wfSet_(d.id, d.status)} : {ok:false});
    const sh = sheet_();
    if (d.action === 'hide') {
      if (String(d.key) !== ADMIN_CODE) return json_({ok:false});
      const n = sh.getLastRow();
      if (n > 1) { const ids = sh.getRange(2,7,n-1,1).getValues(); for (let i=0;i<ids.length;i++) if (String(ids[i][0]) === String(d.id)) sh.getRange(i+2,9).setValue('نعم'); }
      return json_({ok:true});
    }
    if (!COLS[d.col] || !d.text) return json_({ok:false});
    sh.appendRow([new Date(), COLS[d.col], clean_(d.name,40), clean_(d.text,280), clean_(d.school,80), Number(d.c)||0, clean_(d.id,30), Number(d.at)||Date.now(), '', clean_(d.wall,10)||'app']);
    return json_({ok:true});
  } catch (err) { return json_({ok:false,error:String(err)}); } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'wf_list') return json_({rows: wfList_()});
  const wall = p.wall || '';
  const sh = sheet_(); const n = sh.getLastRow(); const rows = [];
  const rev = {}; Object.keys(COLS).forEach(function(k){ rev[COLS[k]] = k; });
  if (n > 1) sh.getRange(2,1,n-1,HEAD.length).getValues().forEach(function(r){
    if (r[8]) return;
    if (wall && String(r[9] || 'app') !== wall) return;
    rows.push({col: rev[r[1]] || 'students', name: r[2], text: r[3], c: r[5], id: String(r[6]), at: Number(r[7]) || new Date(r[0]).getTime()});
  });
  return json_({rows: rows.slice(-600)});
}
function json_(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function تجربة() { sheet_(); wf_(); folder_(); }
