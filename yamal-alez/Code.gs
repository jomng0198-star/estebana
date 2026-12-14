/**
 * يامال العز | الجدار الإلكتروني (طالبات • أولياء أمور • معلمات)
 * يحفظ مشاركات الجدار في جدول Google ويعرضها لجميع الأجهزة.
 *
 * التشغيل (مرة واحدة):
 * 1) افتحي Google Sheets جديد بحساب المدرسة
 * 2) الإضافات ← Apps Script ، احذفي الموجود والصقي هذا الكود واحفظي
 * 3) نشر ← نشر جديد ← النوع: تطبيق ويب ← التنفيذ باسم: أنا ← من لديه حق الوصول: أي شخص ← نشر
 * 4) انسخي رابط تطبيق الويب (ينتهي بـ /exec) وأرسليه لإضافته في التطبيق
 */
const NOTIFY_EMAIL = '';          // اختياري: بريد يصله إشعار بكل مشاركة جديدة
const ADMIN_CODE   = '2026';      // رمز الإشراف لإخفاء المشاركات
const COLS = {students:'الطالبات', parents:'أولياء الأمور', teachers:'المعلمات'};
const HEAD = ['التاريخ','القسم','الاسم','المشاركة','المدرسة','اللون','id','at','مخفية','الجدار'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('الجدار');
  if (!sh) { sh = ss.insertSheet('الجدار'); sh.appendRow(HEAD); sh.getRange(1,1,1,HEAD.length).setFontWeight('bold').setBackground('#cfe8d6'); sh.setRightToLeft(true); sh.setFrozenRows(1); }
  return sh;
}
function clean_(s, n) { return String(s || '').replace(/[<>]/g, '').slice(0, n); }

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.tryLock(10000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const sh = sheet_();
    if (d.action === 'hide') {
      if (String(d.key) !== ADMIN_CODE) return json_({ok:false});
      const n = sh.getLastRow();
      if (n > 1) { const ids = sh.getRange(2,7,n-1,1).getValues(); for (let i=0;i<ids.length;i++) if (String(ids[i][0]) === String(d.id)) sh.getRange(i+2,9).setValue('نعم'); }
      return json_({ok:true});
    }
    if (!COLS[d.col] || !d.text) return json_({ok:false});
    sh.appendRow([new Date(), COLS[d.col], clean_(d.name,40), clean_(d.text,280), clean_(d.school,80), Number(d.c)||0, clean_(d.id,30), Number(d.at)||Date.now(), '', clean_(d.wall,10)||'app']);
    if (NOTIFY_EMAIL) MailApp.sendEmail(NOTIFY_EMAIL, 'يامال العز | مشاركة جديدة - ' + COLS[d.col], (d.name||'بدون اسم') + ':\n' + d.text + '\n\nالجدول: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
    return json_({ok:true});
  } catch (err) { return json_({ok:false,error:String(err)}); } finally { lock.releaseLock(); }
}

function doGet(e) {
  const wall = (e && e.parameter && e.parameter.wall) || '';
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
function تجربة() { sheet_(); }
