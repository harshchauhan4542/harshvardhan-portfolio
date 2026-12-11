const pick = (kind) => {
  try { return kind === 'local' ? window.localStorage : window.sessionStorage; } catch { return null; }
};

export function loadList(kind, key) {
  try { return JSON.parse(pick(kind)?.getItem(key)) || []; } catch { return []; }
}

export function saveList(kind, key, value) {
  try { pick(kind)?.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
}

export function getFlag(kind, key) {
  try { return pick(kind)?.getItem(key) === '1'; } catch { return false; }
}

export function setFlag(kind, key) {
  try { pick(kind)?.setItem(key, '1'); } catch { /* storage blocked */ }
}
