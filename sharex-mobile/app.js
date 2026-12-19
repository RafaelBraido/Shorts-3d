import { buildRequest, parseLink } from './src/destinations.js';
import { createHistory } from './src/history.js';
import { fitSize } from './src/geometry.js';
import { createEditor } from './editor.js';
const $ = s => document.querySelector(s), history = createHistory(localStorage);
let editor = null;
function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = err ? 'err' : ''; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 4000); }
document.querySelectorAll('header button').forEach(b => b.onclick = () => {
  document.querySelectorAll('header button').forEach(x => x.classList.toggle('on', x === b));
  ['editor', 'destinos', 'historico'].forEach(v => $('#' + v).classList.toggle('hide', v !== b.dataset.v));
  if (b.dataset.v === 'historico') renderHistory();
});
const getDest = () => { try { return JSON.parse(localStorage.getItem('sharex.dest')); } catch { return null; } };
function loadDestForm() {
  const d = getDest() || { type: 'custom' }; $('#dtype').value = d.type; $('#durl').value = d.url || '';
  $('#dauth').value = d.headers?.Authorization ? 'Authorization: ' + d.headers.Authorization : ''; $('#dclient').value = d.clientId || '';
  $('#f-custom').classList.toggle('hide', d.type !== 'custom'); $('#f-imgur').classList.toggle('hide', d.type !== 'imgur');
}
$('#dtype').onchange = () => { const t = $('#dtype').value; $('#f-custom').classList.toggle('hide', t !== 'custom'); $('#f-imgur').classList.toggle('hide', t !== 'imgur'); };
$('#savedest').onclick = () => {
  const type = $('#dtype').value; let d;
  if (type === 'imgur') d = { type, clientId: $('#dclient').value.trim() };
  else { const a = $('#dauth').value.replace(/^Authorization:\s*/i, '').trim(); d = { type, url: $('#durl').value.trim(), headers: a ? { Authorization: a } : {} }; }
  if ((type === 'imgur' && !d.clientId) || (type === 'custom' && !/^https?:\/\//.test(d.url))) return toast('Preencha o destino corretamente.', true);
  localStorage.setItem('sharex.dest', JSON.stringify(d)); toast('Destino salvo.');
};
async function openBlob(blob) {
  if (!blob || !blob.type.startsWith('image/')) return toast('Esse arquivo não é uma imagem.', true);
  let bmp; try { bmp = await createImageBitmap(blob); } catch { return toast('Não consegui abrir essa imagem.', true); }
  const sz = fitSize({ w: bmp.width, h: bmp.height }, 10_000_000), c = document.createElement('canvas'); c.width = sz.w; c.height = sz.h;
  c.getContext('2d').drawImage(bmp, 0, 0, sz.w, sz.h);
  editor = createEditor($('#cv'), c); $('#pick').classList.add('hide'); $('#work').classList.remove('hide');
}
$('#file').onchange = e => openBlob(e.target.files[0]);
$('#tools').addEventListener('click', e => { const t = e.target.dataset.t; if (!t) return;
  document.querySelectorAll('#tools [data-t]').forEach(b => b.classList.toggle('on', b === e.target)); editor.setTool(t); });
$('#color').oninput = e => editor?.setColor(e.target.value);
$('#undo').onclick = () => editor?.undo();
$('#new').onclick = () => { editor = null; $('#work').classList.add('hide'); $('#pick').classList.remove('hide'); $('#file').value = ''; };
$('#dl').onclick = async () => { const b = await editor.toBlob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `sharex-${Date.now()}.png`; a.click(); };
$('#send').onclick = async () => {
  const dest = getDest(); if (!dest) { document.querySelector('[data-v=destinos]').click(); return toast('Configure um destino primeiro.', true); }
  const btn = $('#send'); btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    const blob = await editor.toBlob(); const { url, init } = buildRequest(dest, blob);
    let res; try { res = await fetch(url, init); } catch { throw new Error('Sem conexão com o destino. A imagem continua aqui, tente de novo.'); }
    let body = null; try { body = await res.json(); } catch {}
    if (!res.ok && !body) throw new Error(`O destino respondeu com erro ${res.status}.`);
    const link = parseLink(dest, body);
    history.add({ url: link, dest: dest.type, at: Date.now() });
    try { await navigator.clipboard.writeText(link); toast('Link copiado: ' + link); } catch { toast('Enviado: ' + link); }
  } catch (e) { toast(e.message, true); }
  btn.disabled = false; btn.textContent = 'Enviar e copiar link';
};
function renderHistory() {
  const l = history.list(), box = $('#list'); box.innerHTML = '';
  if (!l.length) { box.innerHTML = '<div class="empty">Nenhum envio ainda.</div>'; return; }
  for (const e of l) { const d = document.createElement('div'); d.className = 'item';
    const a = document.createElement('a'); a.href = e.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = e.url;
    const c = document.createElement('button'); c.className = 'btn'; c.textContent = 'Copiar'; c.onclick = () => navigator.clipboard.writeText(e.url).then(() => toast('Copiado.'));
    const x = document.createElement('button'); x.className = 'btn'; x.textContent = '✕'; x.onclick = () => { history.remove(e.id); renderHistory(); };
    d.append(a, c, x); box.append(d); }
}
loadDestForm();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(async () => {
  if (new URLSearchParams(location.search).has('shared')) {
    const c = await caches.open('shared-v1'), r = await c.match('shared-image');
    if (r) { await c.delete('shared-image'); openBlob(await r.blob()); }
    window.history.replaceState(null, '', location.pathname);
  }
}).catch(() => {});

// Instalação (PWA)
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
let deferred = null;
const showInstall = () => { if (!standalone && !localStorage.getItem('sharex.noinstall')) $('#install').classList.remove('hide'); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; showInstall(); });
addEventListener('appinstalled', () => $('#install').classList.add('hide'));
$('#installbtn').onclick = async () => { if (!deferred) return toast('Use o menu ⋮ do navegador → "Adicionar à tela inicial".'); deferred.prompt(); await deferred.userChoice; deferred = null; };
$('#installhide').onclick = () => { localStorage.setItem('sharex.noinstall', '1'); $('#install').classList.add('hide'); };
setTimeout(showInstall, 1500);
