// Confere se toda melhoria mostra um número maior que o atual, em todos os dragões e níveis. No console: await import('/ferramentas/testes/cartoes.js'); cartoes()
window.cartoes = () => {
  Storage.prototype.setItem = () => {}; const bad = []; let n = 0, num = t => parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.'));
  Camp.data = newCamp(); PHASES.forEach((f, i) => Camp.data.ph[i] = { e: 5, s: 2, m: [], d: 1 }); TYPES.forEach(t => Camp.data.sp[t] = true); UI.play(phaseMap(PHASES[9]), null, PHASES[9]); document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.gold = 1e6;
  const max = {}; for (const p of PERKS) max[p.id] = p.max || p.cost?.length || 5;
  for (const t of TYPES) { const p = world.perches.find(p => !p.dragon); buy(p, t); const d = p.dragon;
    for (const [bond, perks] of [[0, {}], [5, {}], [10, max]]) { Camp.data.bond[t] = bond; Camp.data.up = perks;
      for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) { d.up = [a, b, c]; d.st = stats(t, d.up); UI.select(p); document.querySelectorAll('#dock [data-up] .d').forEach((el, k) => { const m = el.textContent.match(/^(\S+) → (\S+)/); n++; if (!m || !(num(m[2]) > num(m[1]))) bad.push(`${t} ${[a, b, c]} laço ${bond}: ${el.textContent}`); }); } }
    d.up = [0, 0, 0]; d.st = stats(t, d.up); p.dragon = null; S.dragons.splice(S.dragons.indexOf(d), 1); scene.remove(d.model.root); }
  return `${n} cartões, ${bad.length} com problema\n${bad.slice(0, 12).join('\n')}`;
};
