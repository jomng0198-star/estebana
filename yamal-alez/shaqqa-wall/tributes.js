export const themes = ['emerald', 'parchment', 'night'];
export const stickers = ['flag', 'heart', 'palm'];

export function icon(name, className = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('class', `icon ${className}`);
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `icons.svg#${name}`);
  svg.append(use);
  return svg;
}

export function populateStickers(target, names) {
  target.replaceChildren(...stickers.filter(name => names.includes(name)).map(name => icon(name, name)));
}

export function tributeCard(entry) {
  const card = document.createElement('article');
  card.className = `tribute theme-${themes.includes(entry.theme) ? entry.theme : 'emerald'}`;
  const title = document.createElement('strong');
  title.dir = 'auto';
  title.textContent = entry.title || 'إلى حماة الوطن';
  const message = document.createElement('p');
  message.dir = 'auto';
  message.textContent = entry.message || (entry.fingerprint ? 'بصمتك عهد ووفاء لجنود الوطن' : 'إهداء لجنود الوطن');
  const row = document.createElement('div');
  row.className = 'sticker-row';
  populateStickers(row, Array.isArray(entry.stickers) ? entry.stickers : []);
  card.append(icon(entry.fingerprint ? 'finger' : 'palm', 'tribute-mark'), title, message, row);
  return card;
}
