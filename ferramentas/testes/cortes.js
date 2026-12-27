// Procura botões com texto cortado, fora da tela ou cobertos por outro elemento, na tela atual. No console: await import('/ferramentas/testes/cortes.js'); cortes()
window.cortes = () => {
  const out = [], W = innerWidth, H = innerHeight, dlg = [...document.querySelectorAll('dialog[open]')].pop();
  for (const b of (dlg || document).querySelectorAll('button')) {
    const r = b.getBoundingClientRect(), n = (b.textContent.trim() || b.getAttribute('aria-label') || b.id).slice(0, 26); if (!r.width || getComputedStyle(b).visibility === 'hidden' || b.closest('#cmap,.bl,#coach')) continue;
    if (b.scrollWidth > b.clientWidth + 1) out.push(`cortado: ${n} (${b.scrollWidth - b.clientWidth}px)`);
    let roll = b.parentElement; while (roll && !(/auto|scroll/.test(getComputedStyle(roll).overflowY) && roll.scrollHeight > roll.clientHeight + 2)) roll = roll.parentElement;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.left < -1 || r.right > W + 1 || !roll && (r.top < -1 || r.bottom > H + 1)) { out.push(`fora: ${n}`); continue; }
    if (roll) { const q = roll.getBoundingClientRect(); if (y < q.top || y > q.bottom) continue; } const t = document.elementFromPoint(x, y); if (t && !b.contains(t) && !b.disabled && !(roll && t.closest('.go'))) out.push(`coberto: ${n} por ${t.id || t.className || t.tagName}`);
  }
  return out.join('; ') || 'ok';
};
