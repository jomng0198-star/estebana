/**
 * منصات المرحلة الابتدائية (لغتي — العلوم — الرياضيات — الإنجليزي — الاجتماعيات)
 * ربط واحد مع Google: جدول بيانات + بريد المعلمة + مجلد درايف لملفات الواجبات (PDF)
 *
 * طريقة التشغيل (مرة واحدة):
 * 1) افتحي Google Sheets جديد بحساب قوقل الخاص بالمعلمة.
 * 2) الإضافات ← Apps Script ، احذفي الموجود والصقي هذا الكود، وغيّري TEACHER_EMAIL بالأسفل ثم احفظي.
 * 3) شغّلي الدالة «تجربة» مرة واحدة ووافقي على الصلاحيات (تصلك رسالة تأكيد على البريد).
 * 4) نشر ← نشر جديد ← النوع: تطبيق ويب ← التنفيذ: أنا ← الوصول: أي شخص ← نشر.
 * 5) انسخي الرابط (ينتهي بـ /exec) وأرسليه لكلود ليضعه في التطبيقات الخمسة،
 *    أو ادخلي أي تطبيق كمعلمة (الرمز 2026) ← لوحة المعلمة ← الربط مع قوقل ← الصقيه.
 *
 * نفس الرابط يخدم كل التطبيقات (كل مادة وكل صف)؛ عمود «التطبيق» يحدد المادة والصف.
 * كل معلمة تكتب إيميلها في لوحتها فتصلها نتائج صفها وواجباته، وإلا تُرسل إلى TEACHER_EMAIL.
 */
const TEACHER_EMAIL = 'ضعي_بريد_المعلمة_هنا@gmail.com';
const TEACHER_KEY = '2026';                       // نفس رمز دخول المعلمة
const DRIVE_FOLDER = 'واجبات الطالبات - منصات الابتدائي';
const EMAIL_TYPES = ['واجب', 'اختبار', 'شهادة', 'تسجيل صوتي'];   // أنواع تصل للبريد فوراً
const LOG_HEAD = ['التاريخ', 'التطبيق', 'المجموعة', 'النوع', 'الاسم', 'الفئة', 'الصف', 'التفاصيل', 'النتيجة', 'الحل', 'رابط الملف', 'at'];
const ROLE_AR = { student: 'طالبة', teacher: 'معلمة', visitor: 'زائرة' };

function sheet_(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name); sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#ffd84d'); sh.setRightToLeft(true); sh.setFrozenRows(1);
  }
  return sh;
}
const log_ = () => sheet_('السجل', LOG_HEAD);
const content_ = () => sheet_('المحتوى', ['id', 'kind', 'data', 'updated']);

function folder_() {
  const it = DriveApp.getFoldersByName(DRIVE_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(DRIVE_FOLDER);
}

function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const s = v => String(v == null ? '' : v).slice(0, 3000);

    if (d.action === 'content' || d.action === 'delete') {
      if (String(d.key) !== TEACHER_KEY) return json_({ ok: false, error: 'رمز المعلمة غير صحيح' });
      const sh = content_(), v = sh.getDataRange().getValues();
      for (let i = v.length - 1; i >= 1; i--) if (String(v[i][0]) === String(d.id)) {
        if (d.action === 'delete') { sh.deleteRow(i + 1); return json_({ ok: true }); }
        sh.getRange(i + 1, 2, 1, 3).setValues([[s(d.kind), JSON.stringify(d.data || {}), new Date()]]); return json_({ ok: true });
      }
      if (d.action === 'content') sh.appendRow([s(d.id), s(d.kind), JSON.stringify(d.data || {}), new Date()]);
      return json_({ ok: true });
    }

    if (d.action === 'mail') {
      if (String(d.key) !== TEACHER_KEY) return json_({ ok: false, error: 'رمز المعلمة غير صحيح' });
      MailApp.sendEmail({ to: teacherEmail_(d.cfgId), subject: s(d.subject) || 'من المنصة', htmlBody: String(d.html || '').slice(0, 250000) });
      return json_({ ok: true });
    }

    let link = '', blob = null;
    if (d.file && d.file.data) {
      blob = Utilities.newBlob(Utilities.base64Decode(d.file.data), d.file.mime || 'application/pdf',
        (d.name || 'طالبة') + ' - ' + (d.detail || 'واجب') + ' - ' + (d.file.name || 'حل.pdf'));
      const f = folder_().createFile(blob);
      f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      link = f.getUrl();
    }
    log_().appendRow([new Date(), s(d.app), s(d.col), s(d.type), s(d.name), ROLE_AR[d.role] || s(d.role), s(d.grade), s(d.detail), s(d.score), s(d.answer), link, Number(d.at) || Date.now()]);

    if (EMAIL_TYPES.indexOf(d.type) > -1) {
      const rows = [['التطبيق', d.app], ['الاسم', d.name], ['الصف', d.grade], ['النشاط', d.detail], ['النتيجة / النقاط', d.score], ['الحل', d.answer], ['الوقت', d.time]]
        .filter(r => r[1]).map(r => '<tr><td style="padding:6px 10px;color:#7c3aed"><b>' + r[0] + '</b></td><td style="padding:6px 10px">' + esc_(r[1]) + '</td></tr>').join('');
      const html = '<div dir="rtl" style="font-family:Tahoma;font-size:15px"><h2 style="color:#7c3aed">' + esc_(d.app) + ' — ' + esc_(d.type) + '</h2><table>' + rows + '</table>'
        + (link ? '<p>📄 ملف الحل: <a href="' + link + '">فتح من قوقل درايف</a></p>' : '')
        + '<p style="color:#888">الجدول الكامل: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '</p></div>';
      const opt = { to: teacherEmail_(d.cfgId), subject: (d.app || 'المنصة') + ' | ' + d.type + ' - ' + (d.name || ''), htmlBody: html };
      if (blob && blob.getBytes().length < 15 * 1024 * 1024) opt.attachments = [blob];
      MailApp.sendEmail(opt);
    }
    return json_({ ok: true, link: link });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}

// تقرأ منه التطبيقات: السجل (للعدادات والإحصائيات) + محتوى المعلمة
function doGet(e) {
  const p = (e && e.parameter) || {}, isT = String(p.key || '') === TEACHER_KEY;
  const sh = log_(), n = sh.getLastRow(), rows = [];
  if (n > 1) {
    const start = Math.max(2, n - 4000);
    sh.getRange(start, 1, n - start + 1, LOG_HEAD.length).getValues().forEach(r => {
      const role = { 'طالبة': 'student', 'معلمة': 'teacher', 'زائرة': 'visitor' }[r[5]] || r[5];
      const o = { app: r[1], col: r[2], type: r[3], name: r[4], role: role, grade: r[6], detail: r[7], score: r[8], at: Number(r[11]) || new Date(r[0]).getTime() };
      if (isT) { o.answer = r[9]; o.link = r[10]; }
      rows.push(o);
    });
  }
  const c = content_(), m = c.getLastRow(), content = [];
  if (m > 1) c.getRange(2, 1, m - 1, 3).getValues().forEach(r => { let data = {}; try { data = JSON.parse(r[2]); } catch (x) {} content.push({ id: String(r[0]), kind: r[1], data: data }); });
  return json_({ ok: true, rows: rows, content: content });
}

// إيميل معلمة الصف من إعدادات لوحتها، وإلا البريد الافتراضي
function teacherEmail_(cfgId) {
  if (cfgId) { const c = content_(), m = c.getLastRow(); if (m > 1) { const v = c.getRange(2, 1, m - 1, 3).getValues();
    for (let i = v.length - 1; i >= 0; i--) if (String(v[i][0]) === String(cfgId)) { try { const e = JSON.parse(v[i][2]).email; if (e && /@/.test(e)) return e; } catch (x) {} } } }
  return TEACHER_EMAIL;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function esc_(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

// شغّليها مرة واحدة للموافقة على الصلاحيات
function تجربة() {
  log_(); content_(); folder_();
  MailApp.sendEmail(TEACHER_EMAIL, 'منصات الابتدائي | تم الربط ✅', 'تم ربط منصات الابتدائي بالبريد والجدول ومجلد الواجبات بنجاح.');
}
