const KEY = 'sharex.history', MAX = 200;
export function createHistory(storage) {
  const read = () => { try { const v = JSON.parse(storage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
  const write = (l) => storage.setItem(KEY, JSON.stringify(l));
  return {
    add(entry) { const e = { ...entry, id: Math.random().toString(36).slice(2) + Date.now().toString(36) };
      write([...read(), e].slice(-MAX)); return e; },
    list() { return read().reverse(); },
    remove(id) { write(read().filter(e => e.id !== id)); },
  };
}
