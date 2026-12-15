import { populateStickers, tributeCard, themes, stickers as stickerNames } from './tributes.js';

// تخزين المشاركات: نفس جدول Google الخاص بمبادرة يامال العز (config.json في المجلد الأعلى)
const WALL_PUBLIC = 'ibnk';   // إهداءات وافق أصحابها على نشرها
const WALL_PRIVATE = 'ibnkx'; // إهداءات محفوظة بدون نشر
const SCHOOL = 'مدارس ابن خلدون';
let API = '';
async function api() {
  if (API) return API;
  const config = await fetch('../config.json', { cache: 'no-store' }).then(r => r.json());
  API = config.api || '';
  return API;
}

const byId = id => document.getElementById(id);
const form = byId('submission');
const fingerprint = byId('fingerprint');
const fingerprintDefault = byId('fingerprint-note').textContent;
const modes = { message: 'رسالة إلى جندي', card: 'بطاقة وفاء' };
const modeButtons = [...form.querySelectorAll('[data-mode]')];
const themeButtons = [...document.querySelectorAll('[data-theme]')];
const stickerButtons = [...document.querySelectorAll('[data-sticker]')];
let mode = 'message';

function updatePreview() {
  byId('tribute-preview').className = `tribute theme-${mode === 'card' ? byId('card-theme').value : 'emerald'}`;
  byId('preview-title').textContent = (mode === 'card' && byId('card-title').value.trim()) || 'إلى حماة الوطن';
  byId('preview-words').textContent = byId('words').value.trim() || 'هنا تظهر كلماتك من القلب.';
  const selected = stickerButtons.filter(button => button.getAttribute('aria-pressed') === 'true').map(button => button.dataset.sticker);
  byId('stickers').value = selected.join(',');
  populateStickers(byId('preview-stickers'), selected);
}

for (const button of modeButtons) button.addEventListener('click', () => {
  mode = button.dataset.mode;
  byId('kind').value = modes[mode];
  for (const control of modeButtons) control.setAttribute('aria-pressed', String(control === button));
  byId('card-fields').hidden = byId('card-title').disabled = byId('theme-controls').hidden = mode !== 'card';
  updatePreview();
});
for (const button of themeButtons) button.addEventListener('click', () => {
  for (const control of themeButtons) control.setAttribute('aria-pressed', String(control === button));
  byId('card-theme').value = button.dataset.theme;
  updatePreview();
});
for (const button of stickerButtons) button.addEventListener('click', () => {
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  updatePreview();
});
byId('words').addEventListener('input', updatePreview);
byId('card-title').addEventListener('input', updatePreview);

fingerprint.addEventListener('click', () => {
  const selected = fingerprint.getAttribute('aria-pressed') !== 'true';
  fingerprint.setAttribute('aria-pressed', String(selected));
  byId('fingerprint-value').value = selected ? 'yes' : 'no';
  byId('fingerprint-note').textContent = selected ? 'خُتمت رسالتك ببصمتك. اضغط مرة أخرى لإزالة الختم.' : fingerprintDefault;
});

// ترميز تفاصيل البطاقة في رقم واحد: عنوان(1000) + لون(100) + بصمة(10) + ملصقات(1-7)
function encode({ hasTitle, theme, fp, stickers }) {
  const mask = stickers.reduce((sum, name) => sum + (1 << stickerNames.indexOf(name)), 0);
  return (hasTitle ? 1000 : 0) + Math.max(0, themes.indexOf(theme)) * 100 + (fp ? 10 : 0) + mask;
}
function decode(row) {
  const c = Number(row.c) || 0;
  const hasTitle = c >= 1000;
  const theme = themes[Math.floor((c % 1000) / 100)] || 'emerald';
  const fp = Math.floor((c % 100) / 10) === 1;
  const mask = c % 10;
  const text = String(row.text || '');
  let title = '', message = text;
  if (hasTitle) { const cut = text.indexOf('\n'); title = cut < 0 ? text : text.slice(0, cut); message = cut < 0 ? '' : text.slice(cut + 1); }
  if (message === '·') message = '';
  return { id: row.id, title, message, theme, fingerprint: fp, stickers: stickerNames.filter((_, i) => mask & (1 << i)) };
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('[type=submit]');
  const label = submit.querySelector('span');
  const error = byId('form-error');
  if (submit.disabled) return;
  error.hidden = true;
  const words = byId('words').value.trim();
  const title = mode === 'card' ? byId('card-title').value.trim() : '';
  const fp = byId('fingerprint-value').value === 'yes';
  if (!words && !title && !fp) { error.textContent = 'أضف رسالة أو بصمة رمزية قبل الإرسال.'; error.hidden = false; return; }
  if (!byId('category').value) { error.textContent = 'اختر الفئة قبل الإرسال.'; error.hidden = false; byId('category').focus(); return; }
  submit.disabled = true;
  label.textContent = 'جارٍ الإرسال…';
  try {
    const endpoint = await api();
    if (!endpoint) throw new Error('No API');
    const stickers = byId('stickers').value ? byId('stickers').value.split(',') : [];
    const body = (title ? title + '\n' : '') + (words || (title ? '·' : 'بصمة وفاء لجنود الوطن'));
    const name = [byId('name').value.trim(), byId('grade').value.trim()].filter(Boolean).join(' — ');
    const payload = {
      action: 'add', col: byId('category').value, name, text: body.slice(0, 280), school: SCHOOL,
      c: encode({ hasTitle: Boolean(title), theme: mode === 'card' ? byId('card-theme').value : 'emerald', fp, stickers }),
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), at: Date.now(),
      wall: byId('consent').checked ? WALL_PUBLIC : WALL_PRIVATE
    };
    await fetch(endpoint, { method: 'POST', body: JSON.stringify(payload), signal: AbortSignal.timeout(30000) });
    location.assign('thanks.html');
  } catch {
    error.textContent = 'تعذّر إرسال المشاركة. بقيت مشاركتك هنا، حاول مرة أخرى.';
    error.hidden = false;
    submit.disabled = false;
    label.textContent = 'أرسل رسالتي';
  }
});

const wallStatus = byId('wall-status');
const retry = byId('wall-retry');
let modKey = '';

async function rows(endpoint, wall) {
  const response = await fetch(`${endpoint}?action=list&wall=${wall}`, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Wall unavailable');
  return (await response.json()).rows || [];
}

function card(entry) {
  const element = tributeCard(entry);
  if (modKey) {
    const hide = document.createElement('button');
    hide.type = 'button'; hide.className = 'hide-btn'; hide.textContent = 'إخفاء';
    hide.addEventListener('click', () => hideEntry(entry.id, element));
    element.append(hide);
  }
  return element;
}

async function loadWall() {
  retry.hidden = true;
  wallStatus.querySelector('p').textContent = 'جارٍ تحميل الرسائل…';
  try {
    const endpoint = await api();
    const [shown, kept] = await Promise.all([rows(endpoint, WALL_PUBLIC), rows(endpoint, WALL_PRIVATE).catch(() => [])]);
    byId('participation-count').textContent = new Intl.NumberFormat('ar-SA').format(shown.length + kept.length);
    byId('participation-caption').textContent = 'رسالة وصلت';
    const entries = shown.sort((a, b) => b.at - a.at).map(decode);
    byId('wall-entries').replaceChildren(...entries.map(card));
    wallStatus.hidden = entries.length > 0;
    wallStatus.querySelector('p').textContent = 'لا توجد رسائل على الجدار بعد. اكتب أول رسالة.';
  } catch {
    byId('participation-caption').textContent = 'العداد غير متاح الآن';
    wallStatus.hidden = false;
    wallStatus.querySelector('p').textContent = 'تعذّر تحميل الجدار. تأكد من الاتصال ثم اضغط إعادة المحاولة.';
    retry.hidden = false;
  }
}

async function hideEntry(id, element) {
  try {
    const endpoint = await api();
    const response = await fetch(endpoint, { method: 'POST', body: JSON.stringify({ action: 'hide', id, key: modKey, wall: WALL_PUBLIC }) });
    const result = await response.json().catch(() => ({ ok: true }));
    if (result.ok === false) { byId('mod-note').textContent = 'رمز الإشراف غير صحيح'; return; }
    element.remove();
    byId('mod-note').textContent = 'تم إخفاء الإهداء';
  } catch { byId('mod-note').textContent = 'تعذّر الإخفاء، حاول مرة أخرى'; }
}

byId('mod-link').addEventListener('click', () => { byId('mod-bar').hidden = false; setTimeout(() => byId('mod-code').focus(), 300); });
byId('mod-enter').addEventListener('click', () => {
  modKey = byId('mod-code').value.trim();
  byId('mod-note').textContent = modKey ? 'وضع الإشراف مفعّل: اضغطي «إخفاء» تحت أي إهداء' : '';
  loadWall();
});
retry.addEventListener('click', loadWall);
loadWall();

// مشغل الصوت
const audio = byId('anthem-audio');
const toggle = byId('anthem-toggle');
const time = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
function setIcon(playing) {
  toggle.querySelector('use').setAttribute('href', `icons.svg#${playing ? 'pause' : 'play'}`);
  toggle.setAttribute('aria-pressed', String(playing));
  toggle.setAttribute('aria-label', playing ? 'إيقاف الصوت' : 'تشغيل الصوت');
}
toggle.addEventListener('click', () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
audio.addEventListener('play', () => setIcon(true));
audio.addEventListener('pause', () => setIcon(false));
audio.addEventListener('ended', () => { setIcon(false); audio.currentTime = 0; });
audio.addEventListener('timeupdate', () => {
  const total = audio.duration || 184;
  byId('anthem-progress').value = audio.currentTime / total;
  byId('anthem-time').textContent = `${time(audio.currentTime)} / ${time(total)}`;
});
