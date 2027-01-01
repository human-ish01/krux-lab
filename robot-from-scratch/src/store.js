// What this browser remembers about the reader: their place, the duck's name, pages read, the trained numbers.
const KEY = 'robotfromscratch.';
export const store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* private window */ } },
  clear() { try { Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k)); } catch { /* same */ } },
};
const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const duckName = () => store.get('name', '');
// {duck} in any line becomes the name the reader gave it. {Duck} is the same at the start of a sentence.
export const named = (s) => { const n = duckName(); return String(s).replace(/\{duck\}/g, n || 'the duck').replace(/\{Duck\}/g, n || 'The duck'); };
export const namedHtml = (s) => { const n = escape(duckName()); return String(s).replace(/\{duck\}/g, n || 'the duck').replace(/\{Duck\}/g, n || 'The duck'); };
