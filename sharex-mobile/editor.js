import { normalizeRect } from './src/geometry.js';
export function createEditor(canvas, image) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  canvas.width = image.width; canvas.height = image.height; ctx.drawImage(image, 0, 0);
  const undoStack = []; let tool = 'retangulo', start = null, snap = null, color = '#ef4444';
  const pt = e => { const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height }; };
  const lw = () => Math.max(3, canvas.width / 150);
  function arrow(a, b) {
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw(); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    const ang = Math.atan2(b.y - a.y, b.x - a.x), s = lw() * 5;
    ctx.beginPath(); ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - s * Math.cos(ang - 0.4), b.y - s * Math.sin(ang - 0.4));
    ctx.lineTo(b.x - s * Math.cos(ang + 0.4), b.y - s * Math.sin(ang + 0.4)); ctx.closePath(); ctx.fill();
  }
  function pixelate(r) {
    if (r.w < 2 || r.h < 2) return;
    const bs = Math.max(8, Math.round(Math.min(r.w, r.h) / 6)), img = ctx.getImageData(r.x, r.y, r.w, r.h);
    const t = document.createElement('canvas'); t.width = Math.ceil(r.w / bs); t.height = Math.ceil(r.h / bs);
    const tc = t.getContext('2d'); tc.imageSmoothingEnabled = false;
    const src = document.createElement('canvas'); src.width = r.w; src.height = r.h; src.getContext('2d').putImageData(img, 0, 0);
    tc.drawImage(src, 0, 0, t.width, t.height);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(t, 0, 0, t.width, t.height, r.x, r.y, r.w, r.h); ctx.imageSmoothingEnabled = true;
  }
  const push = () => { undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (undoStack.length > 15) undoStack.shift(); };
  function draw(a, b, final) {
    const r = normalizeRect(a, b, { w: canvas.width, h: canvas.height });
    if (tool === 'seta') arrow(a, b);
    else if (tool === 'retangulo') { ctx.strokeStyle = color; ctx.lineWidth = lw(); ctx.strokeRect(r.x, r.y, r.w, r.h); }
    else if (tool === 'borrar') { if (final) pixelate(r); else { ctx.strokeStyle = '#fff'; ctx.setLineDash([8, 6]); ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.setLineDash([]); } }
    else if (tool === 'recortar') {
      if (!final) { ctx.strokeStyle = '#22c55e'; ctx.lineWidth = lw(); ctx.strokeRect(r.x, r.y, r.w, r.h); return; }
      if (r.w < 10 || r.h < 10) return;
      const d = ctx.getImageData(r.x, r.y, r.w, r.h); canvas.width = r.w; canvas.height = r.h; ctx.putImageData(d, 0, 0);
    } else if (tool === 'texto' && final) {
      const t = prompt('Texto:'); if (!t) return;
      const size = Math.max(24, canvas.width / 18); ctx.font = `bold ${size}px sans-serif`; ctx.fillStyle = color;
      ctx.strokeStyle = '#000'; ctx.lineWidth = size / 8; ctx.strokeText(t, a.x, a.y); ctx.fillText(t, a.x, a.y);
    }
  }
  canvas.addEventListener('pointerdown', e => { start = pt(e); snap = ctx.getImageData(0, 0, canvas.width, canvas.height); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!start || tool === 'texto') return; ctx.putImageData(snap, 0, 0); draw(start, pt(e), false); });
  canvas.addEventListener('pointerup', e => { if (!start) return; ctx.putImageData(snap, 0, 0);
    undoStack.push(snap); if (undoStack.length > 15) undoStack.shift(); draw(start, pt(e), true); start = null; });
  return {
    setTool(t) { tool = t; }, setColor(c) { color = c; },
    undo() { const s = undoStack.pop(); if (!s) return; canvas.width = s.width; canvas.height = s.height; ctx.putImageData(s, 0, 0); },
    toBlob(type = 'image/png') { return new Promise(res => canvas.toBlob(res, type, 0.92)); },
    size: () => ({ w: canvas.width, h: canvas.height }),
  };
}
