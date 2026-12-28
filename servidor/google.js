// Entrar com o Google: confere a assinatura do comprovante que o Google entrega ao aparelho. Só o resumo do número da conta vai para o banco; nome, e-mail e foto são descartados.
const LISTA = 'https://www.googleapis.com/oauth2/v3/certs'; let guardadas = null, em = 0;
async function chavesGoogle(novo) { if (!guardadas || Date.now() - em > (novo ? 6e4 : 36e5)) { const r = await fetch(LISTA); if (!r.ok) throw new Error('chaves do Google: ' + r.status); guardadas = (await r.json()).keys; em = Date.now(); } return guardadas; }
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), abre = s => JSON.parse(new TextDecoder().decode(bytes(s)));
// Devolve o número da conta Google (sub), ou '' se o comprovante não vale
async function confereGoogle(cred, id, agora, chaves = chavesGoogle) {
  if (!id || typeof cred !== 'string' || cred.length > 5000 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(cred)) return ''; const [a, b, c] = cred.split('.'); let h, p, ass; try { h = abre(a); p = abre(b); ass = bytes(c); } catch (e) { return ''; } if (!h || !p || h.alg !== 'RS256' || typeof h.kid !== 'string') return '';
  const acha = L => L.find(k => k.kid === h.kid && k.kty === 'RSA'), k = acha(await chaves()) || acha(await chaves(true)); if (!k) return '';
  const R = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, chave = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, R, false, ['verify']); if (!(await crypto.subtle.verify(R, chave, ass, new TextEncoder().encode(a + '.' + b)))) return '';
  return p.aud === id && ['accounts.google.com', 'https://accounts.google.com'].includes(p.iss) && typeof p.exp === 'number' && p.exp * 1000 > agora && typeof p.sub === 'string' && /^\d{5,255}$/.test(p.sub) ? p.sub : '';
}
module.exports = { confereGoogle };
