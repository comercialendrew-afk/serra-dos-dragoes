// Dragões: cada espécie tem anatomia própria (BODY), cores próprias (SKIN) e cinco formas (FORM).
// Aparência por espécie. forms = as cinco formas, do filhote ao lendário: [corpo, costas, barriga, asa, base da asa]
const SKIN = {
  fire: { horn: 0x33201f, eye: 0xffd23c, glow: 0xff7a1c, rough: .5, kind: 0, forms: [[0xe39a62, 0xa8644a, 0xffe6c0, 0xf0b088, 0xb06a50], [0xe2602e, 0x96301c, 0xffd08a, 0xf08a48, 0x9a3a22], [0xd2301a, 0x74100f, 0xffb84f, 0xf2662a, 0x8a1c14], [0xb4141a, 0x3f0b10, 0xffa02e, 0xe8421a, 0x5a0c12], [0x8a0e16, 0x22070b, 0xff8a1e, 0xff5216, 0x3a070c]] },
  poison: { horn: 0xd8d0a8, eye: 0xffb02a, glow: 0xa8ff2a, rough: .4, kind: 1, forms: [[0x9cc070, 0x5f7a4a, 0xf0ecb8, 0xb89acc, 0x6a5a80], [0x66a03c, 0x3f5a34, 0xe6dc8a, 0xa070c4, 0x4f3a70], [0x468a2c, 0x2c3a3c, 0xdccf60, 0x9450c0, 0x36205c], [0x2c7a34, 0x1c1c38, 0xc8e04a, 0x8a34cc, 0x260f48], [0x1c6436, 0x120e28, 0xb4f03a, 0x8a28d8, 0x1a0a36]] },
  ice: { horn: 0xdff6ff, eye: 0x2bffe6, glow: 0x6fe8ff, rough: .3, kind: 2, forms: [[0xcfe6ee, 0x9fbdd2, 0xffffff, 0xdaf0f6, 0x9cc4dc], [0xa8d6ea, 0x6a9cc8, 0xf6fcff, 0xc0ecf8, 0x6aaad8], [0x86c6e8, 0x3a70b4, 0xf4fcff, 0xaeeaf9, 0x3f8fd0], [0x5aa8e4, 0x1d4896, 0xf0fbff, 0x8adfff, 0x1c5ab4], [0x3f86e0, 0x12286e, 0xf0fcff, 0x66d4ff, 0x1a44ae]] },
  twin: { horn: 0x2c2230, eye: 0xffe27a, glow: 0xff7a1c, glow2: 0x6fe8ff, rough: .4, kind: 5, forms: null },
  // As duas cabeças do dragão duplo: mesma linhagem, uma de brasa e outra de geada
  brasa: { horn: 0x2c1c20, eye: 0xffc83a, glow: 0xff7a1c, forms: [[0xc8785a, 0x7a4444, 0xffdcb0, 0xe0906a, 0x7a4448], [0xb8482c, 0x5a2434, 0xffc88a, 0xe86a34, 0x5a2030], [0xa82a22, 0x3c1230, 0xffb050, 0xf0561f, 0x44102a], [0x98161e, 0x220a26, 0xff9c34, 0xf24a14, 0x2c0a20], [0x86101c, 0x14061e, 0xff8a22, 0xff5210, 0x1e0618]] },
  geada: { horn: 0xb8dcf0, eye: 0x7affff, glow: 0x6fe8ff, forms: [[0x7aa4cc, 0x50689c, 0xe6f2fa, 0x9cd0e8, 0x4f6a9c], [0x4a84c4, 0x2f4484, 0xdcf0fc, 0x6cbce8, 0x2f4888], [0x2f6cbc, 0x1e2864, 0xd4f0ff, 0x46b0f0, 0x1e2f70], [0x2056b0, 0x14184c, 0xccf0ff, 0x2ca4f8, 0x141e58], [0x1a48a8, 0x0c0e38, 0xc8f4ff, 0x24b0ff, 0x0e1444]] },
  thunder: { horn: 0xffe6a0, eye: 0xfff06a, glow: 0xffe25a, rough: .34, kind: 3, forms: [[0x86a2d4, 0x5c70a8, 0xfff0c4, 0xf0d890, 0x6478b0], [0x4c78c8, 0x30488c, 0xffe8a0, 0xffd45a, 0x34509a], [0x2f5cbc, 0x1c2c70, 0xffdf80, 0xffc42a, 0x203684], [0x2046a8, 0x121a50, 0xffd650, 0xffb80e, 0x16225f], [0x1a3190, 0x0a0f38, 0xffe25a, 0xffc400, 0x0f1648]] },
  night: { horn: 0xb9a4ff, eye: 0xd9b8ff, glow: 0xa078ff, rough: .3, kind: 4, forms: [[0x6f6896, 0x4b4672, 0xb0a6cc, 0x8478ac, 0x504a76], [0x524a7c, 0x332c58, 0x8a7cb4, 0x685a9c, 0x3a3262], [0x3a3064, 0x1f183e, 0x6a5a9e, 0x54408c, 0x261c48], [0x2a2056, 0x120d2a, 0x5a44a0, 0x46309a, 0x1a1238], [0x1c1546, 0x0b0820, 0x5a3cc0, 0x4a2cba, 0x140c30]] },
};
Object.assign(SKIN, {
  wind: { horn: 0x6a5a48, eye: 0xffc83a, glow: 0xd8fff0, rough: .55, kind: 5, forms: [[0xf2e8d4, 0xb8a488, 0xffffff, 0xfffaf0, 0xc8b496], [0xeadcc0, 0x9a8466, 0xffffff, 0xfdf6e6, 0xa8906c], [0xe2d0ac, 0x7a6248, 0xfffdf4, 0xfaf4e4, 0x8a6e4c], [0xdcc698, 0x5c4632, 0xfffaf0, 0xf6fbf4, 0x6e5236], [0xe8d2a0, 0x463222, 0xffffff, 0xfbfffa, 0x5a4028]] },
  tide: { horn: 0xffc4a4, eye: 0xffe07a, glow: 0x4affe0, rough: .26, kind: 1, forms: [[0x7cc4b8, 0x4a8c94, 0xffe8d8, 0xffb8a0, 0x5a9ea0], [0x42a89e, 0x226c7c, 0xffdcc4, 0xff9a80, 0x2f7e88], [0x1f9088, 0x0f4e62, 0xffd0b0, 0xff8468, 0x17606e], [0x157c7c, 0x0a384c, 0xffc49c, 0xff6e54, 0x0e4a5c], [0x0e6c74, 0x06263a, 0xffba88, 0xff5c46, 0x083648]] },
  steel: { horn: 0x2c2e36, eye: 0xff7a2a, glow: 0xff6a1c, rough: .3, kind: 0, forms: [[0x9aa0ac, 0x6a6e7a, 0xd8b890, 0xb08468, 0x5e5058], [0x7e8694, 0x4a4e5a, 0xcaa070, 0xa0643c, 0x44383e], [0x667080, 0x333740, 0xbc8a54, 0x94502a, 0x322a30], [0x565e6e, 0x262932, 0xb87c40, 0x8a421e, 0x261f26], [0x4a5262, 0x1a1c24, 0xd08a3c, 0x963c14, 0x1a161c]] },
  crystal: { horn: 0xc8d4ff, eye: 0xffd8ff, glow: 0xc89aff, rough: .5, kind: 2, forms: [[0x98a0bc, 0x6c7496, 0xdce4f8, 0xc8b8f0, 0x7880a8], [0x727ca4, 0x4a5280, 0xccd8f4, 0xb898f0, 0x565e92], [0x58648e, 0x343c6a, 0xbccaf0, 0xa87cf0, 0x40487c], [0x465180, 0x262d58, 0xb4c4f4, 0x9c64f4, 0x303868], [0x3a4678, 0x1a2048, 0xb0c4ff, 0x9450ff, 0x242a5a]] },
  aurora: { horn: 0xfff0d8, eye: 0x7affd8, glow: 0xffa0dc, glow2: 0x8affd8, rough: .28, kind: 5, forms: [[0xffd4e2, 0xeaa0c4, 0xffffff, 0xffc4dc, 0xc8ecdc], [0xffb4d2, 0xe07ab4, 0xfffafc, 0xffa8d2, 0xa0ead0], [0xff96c4, 0xcc569e, 0xfff4fa, 0xff8cc8, 0x7ce4c8], [0xff7cb8, 0xb43c90, 0xfff0f8, 0xff72c0, 0x5ce0c4], [0xff6cb0, 0x9c2c88, 0xffffff, 0xff60ba, 0x4ae8c8]] },
});
Object.assign(SKIN, {
  root: { horn: 0x7a5230, eye: 0xffc23a, glow: 0x9aff6a, rough: .62, kind: 5, forms: [[0xb89468, 0x7a5a3c, 0xe8dcb0, 0x9ccc78, 0x6a7a44], [0x9a7044, 0x5a3f28, 0xdccc94, 0x74b458, 0x4a6a34], [0x7e5632, 0x3f2a1a, 0xcdbc7e, 0x4f9e44, 0x35582a], [0x6a4426, 0x2c1c12, 0xc4b46c, 0x3a8c3c, 0x274a24], [0x5a381e, 0x1e120c, 0xc0b464, 0x2c8038, 0x1c3e20]] },
  echo: { horn: 0x2c3040, eye: 0xffa04a, glow: 0xdfeaff, rough: .5, kind: 5, forms: [[0xc4ccdc, 0x8a94ac, 0xffffff, 0xf4b8a4, 0x9aa4bc], [0xa0acc4, 0x66728e, 0xf8faff, 0xf09a84, 0x76829e], [0x7f8ca8, 0x465270, 0xf0f4ff, 0xe87c68, 0x566282], [0x66738f, 0x303a56, 0xecf2ff, 0xe06450, 0x404c6c], [0x566282, 0x222a44, 0xe8f0ff, 0xe04c3c, 0x323c5c]] },
  magma: { horn: 0x1c1416, eye: 0xffd23a, glow: 0xff6a1e, rough: .78, kind: 5, forms: [[0x7a6460, 0x4c3a3a, 0xffb070, 0xd85a2a, 0x5a4240], [0x5c4a4a, 0x382a2c, 0xff9a50, 0xd84a1c, 0x443234], [0x463838, 0x281c20, 0xff8638, 0xe04414, 0x34262a], [0x382c2e, 0x1c1216, 0xff7628, 0xe83c0c, 0x281c20], [0x2c2226, 0x120a0e, 0xff6a1c, 0xf03404, 0x1e1418]] },
  mirror: { horn: 0xf0c04a, eye: 0x5ae0ff, glow: 0xdce8ff, rough: .2, kind: 5, forms: [[0xb8a4e4, 0x7c68b8, 0xf6f2ff, 0xf4b8dc, 0xd4c8f4], [0x9c82d8, 0x5e4a9e, 0xf2ecff, 0xf09cd0, 0xc0b0ee], [0x8466cc, 0x463488, 0xeee6ff, 0xec82c6, 0xac98e6], [0x6e4cbe, 0x342470, 0xeae0ff, 0xe86cbc, 0x9a82de], [0x5c38b0, 0x26185a, 0xe6dcff, 0xe458b2, 0x8a6ed6]] },
  sun: { horn: 0xfff0c0, eye: 0xffffff, glow: 0xffd040, rough: .4, kind: 5, forms: [[0xffe08a, 0xf4a848, 0xfffdf0, 0xffc070, 0xf0c060], [0xffd260, 0xea8a2c, 0xfffae4, 0xffaa4c, 0xe6a840], [0xfcc038, 0xd86c1a, 0xfff6d4, 0xff9230, 0xd89028], [0xf6b020, 0xc4520e, 0xfff2c4, 0xff7c1c, 0xc87a18], [0xf0a010, 0xae3c06, 0xffeeb4, 0xff680e, 0xb8660e]] },
  sand: { horn: 0x4a2c20, eye: 0x4ae0d0, glow: 0xffd070, rough: .58, kind: 5, forms: [[0xf0d8a4, 0xc89a64, 0xfff6dc, 0xf0a878, 0xc48a5c], [0xe8c480, 0xb07a44, 0xfff0cc, 0xe88a58, 0xa8683c], [0xdcb064, 0x935a30, 0xffecc0, 0xdc6c40, 0x8a4c2c], [0xd09c4c, 0x743e22, 0xffe8b4, 0xcc5230, 0x6a3420], [0xc88c3c, 0x5a2a1a, 0xffe4a8, 0xc03c24, 0x4e2218]] },
});
SKIN.queen = { horn: 0xffe08a, eye: 0x7af0ff, glow: 0xffd890, rough: .3, kind: 0, forms: Array(5).fill([0xf4ecdc, 0xd0a040, 0xffffff, 0xffe2a0, 0xc88a30]) };
SKIN.twin.forms = SKIN.twin.forms || SKIN.fire.forms.map((f, i) => f.map((c, k) => C3(c).lerp(C3(SKIN.ice.forms[i][k]), .5).getHex()));
// Dragão de Ferro, o chefe final: anatomia de fogo, mais pesada, com couro de aço e brasa por dentro
const IRON = { horn: 0x23252d, eye: 0xff4a2a, glow: 0xff5a1c, rough: .3, kind: 0, forms: Array(5).fill([0x5a6070, 0x23262f, 0x8a8f9c, 0x5c2430, 0x20222a]) };
function ironDragon() { const s = SKIN.fire, b = BODY.fire, m = matCache.fire4; SKIN.fire = IRON; matCache.fire4 = matCache.iron; BODY.fire = { ...b, trunk: b.trunk.map(([w, h]) => [w * 1.12, h * 1.06]), wing: ['bat', 1.22, .42, .25] }; try { return dragonModel('fire', 4); } finally { matCache.iron = matCache.fire4; SKIN.fire = s; BODY.fire = b; if (m) matCache.fire4 = m; else delete matCache.fire4; } }
// O Devorador, chefe final: corpo de serpente couraçada, couro negro, chifres de osso e brasa vermelha por dentro. Monta um dragão com outra pele e outra anatomia
const DEVOUR = { horn: 0xd8ccb4, eye: 0xff3020, glow: 0xff2438, rough: .34, kind: 0, forms: Array(5).fill([0x2c2430, 0x100c14, 0x8a2430, 0x6a1420, 0x1c1018]) };
function devourerDragon() { const s = SKIN.poison, b = BODY.poison, m = matCache.poison4; SKIN.poison = DEVOUR; matCache.poison4 = matCache.devourer; BODY.poison = { ...b, H: .98, lift: .2, trunk: b.trunk.map(([w, h]) => [w * 1.42, h * 1.34]), neck: .36, nw: [1.45, 1.5, 1.6, 1.5, 1.25], nh: [1.35, 1.25, 1.15, 1.1, 1.1], TL: 1.35, legs: [1.15, 1.5, -.38, 1], wing: ['rag', 1.38, .44, .24] }; try { return dragonModel('poison', 4); } finally { matCache.devourer = matCache.poison4; SKIN.poison = s; BODY.poison = b; if (m) matCache.poison4 = m; else delete matCache.poison4; } }
// Chefes do capítulo 3: a Serpente do Mar Partido e O Primeiro, com a mesma troca de pele e anatomia
const FROSTY = { horn: 0xe8f6ff, eye: 0xffe04a, glow: 0x9ae4ff, rough: .3, kind: 5, forms: Array(5).fill([0x3a7aa8, 0x1c3f68, 0xe4f4fc, 0x7ac8e8, 0x265a86]) }, ANCIENT = { horn: 0xd8c8a0, eye: 0xffffff, glow: 0xffe0a0, rough: .7, kind: 5, forms: Array(5).fill([0x8a7c78, 0x4c4250, 0xe0d4bc, 0xb89a5c, 0x5e5262]) };
function outroDragao(base, skin, body, id) { const s = SKIN[base], b = BODY[base], k = base + 4, m = matCache[k]; SKIN[base] = skin; matCache[k] = matCache[id]; BODY[base] = { ...b, ...body(b) }; try { return dragonModel(base, 4); } finally { matCache[id] = matCache[k]; SKIN[base] = s; BODY[base] = b; if (m) matCache[k] = m; else delete matCache[k]; } }
const serpentDragon = () => outroDragao('tide', FROSTY, b => ({ H: .7, lift: .3, trunk: b.trunk.map(([w, h]) => [w * 1.3, h * 1.24]), neck: .46, nw: [1.4, 1.42, 1.4, 1.3, 1.2], nh: [1.35, 1.32, 1.28, 1.22, 1.15], TL: 1.6, legs: [1.1, .8, -.38, 1], semAsas: true }), 'serpent');
const firstDragon = () => outroDragao('thunder', ANCIENT, b => ({ H: 1.02, lift: .2, trunk: b.trunk.map(([w, h]) => [w * 1.55, h * 1.3]), neck: .36, nw: [1.45, 1.4, 1.35, 1.3, 1.25], nh: [1.4, 1.34, 1.28, 1.22, 1.2], TL: 1.3, legs: [1.15, 1.5, -.38, 1], wing: ['rag', 1.34, .46, .24] }), 'first');
// O Eclipse, chefe do final: anatomia do dragão de Areia, com a gola em chamas em volta do couro negro
const CORONA = { horn: 0xffc860, eye: 0xffe49a, glow: 0xffa030, rough: .5, kind: 5, forms: Array(5).fill([0x1c1628, 0x08060e, 0x3a2c50, 0xff9a28, 0x120e1e]) };
const eclipseDragon = () => outroDragao('sand', CORONA, b => ({ H: 1, lift: .2, trunk: b.trunk.map(([w, h]) => [w * 1.42, h * 1.5]), neck: .38, nw: [1.45, 1.4, 1.34, 1.28, 1.2], nh: [1.4, 1.34, 1.28, 1.22, 1.16], TL: 1.35, legs: [1.15, 1.5, -.38, 1], wing: ['rag', 1.42, .46, .24] }), 'eclipse');
// O Verme das Dunas: a mesma troca de pele e anatomia, baixo e comprido
const DUNE = { horn: 0x5a3420, eye: 0x4ae8d8, glow: 0xffc860, rough: .6, kind: 5, forms: Array(5).fill([0xc08a50, 0x7a4426, 0xf0d8a8, 0xb06a3c, 0x7a4426]) };
function wormDragon() { const s = SKIN.poison, b = BODY.poison, m = matCache.poison4; SKIN.poison = DUNE; matCache.poison4 = matCache.worm; BODY.poison = { ...b, H: .66, lift: .26, trunk: b.trunk.map(([w, h]) => [w * 1.4, h * 1.2]), neck: .42, nw: [1.6, 1.65, 1.7, 1.6, 1.4], nh: [1.5, 1.45, 1.4, 1.35, 1.3], TL: 1.6, legs: [1.1, .7, -.38, 1], semAsas: true }; try { return dragonModel('poison', 4); } finally { matCache.worm = matCache.poison4; SKIN.poison = s; BODY.poison = b; if (m) matCache.poison4 = m; else delete matCache.poison4; } }
// Traços que mudam a cada forma: quanto maior, mais imponente
const FORM = {
  head: [1.38, 1.16, 1.04, 1.02, 1.05], eye: [1.6, 1.3, 1.05, .95, .95], neck: [.72, .9, 1, 1.08, 1.14], bulk: [.94, .96, 1.02, 1.08, 1.15], wing: [.68, .85, 1, 1.09, 1.17],
  teeth: [1, 2, 4, 6, 7], horn: [.14, .32, .5, .68, .82], glow: [0, 0, .22, .7, 1.25],
};
/* Anatomia. H: altura do corpo; lift: quanto o peito se ergue; trunk: [largura, altura] em quadril, lombo, meio, peito e ombro;
   neck: comprimento de cada osso; nw/nh: largura e altura ao longo do pescoço; rest/tr: pose do pescoço e da cauda; TL: comprimento da cauda;
   legs: [abertura, grossura, posição de trás, tem patas da frente]; wing: [feitio, tamanho, y, z] */
const BODY = {
  fire: { H: .84, lift: .08, trunk: [[.31, .32], [.42, .44], [.52, .55], [.6, .66], [.46, .54]], neck: .28, nw: [1.1, 1.12, 1.1, 1.1, 1.1], nh: [1.15, 1.12, 1.1, 1.1, 1.1], rest: [-1, -.35, .15, .5, .6], tr: [-.22, -.22, .1, .1, .1, .16, .16], TL: 1, legs: [1, 1.12, -.36, 1], wing: ['bat', 1.08, .4, .25] },
  poison: { H: .74, lift: .14, trunk: [[.27, .27], [.35, .35], [.43, .43], [.46, .47], [.38, .42]], neck: .33, nw: [1.1, 1.35, 1.8, 1.6, 1.05], nh: [1.08, .98, .85, .84, .92], rest: [-1.05, -.45, .12, .56, .66], tr: [-.16, -.06, .16, .22, .24, .2, .1], TL: 1.16, legs: [1.35, .98, -.38, 1], wing: ['rag', 1.06, .34, .2] },
  ice: { H: .8, lift: .1, trunk: [[.42, .42], [.56, .56], [.64, .65], [.63, .67], [.5, .55]], neck: .2, nw: [1.35, 1.35, 1.35, 1.3, 1.25], nh: [1.3, 1.3, 1.3, 1.25, 1.2], rest: [-.72, -.25, .1, .4, .4], tr: [-.2, -.18, .08, .1, .1, .1, .1], TL: .82, legs: [.95, 1.5, -.36, 1], wing: ['crystal', .92, .46, .22] },
  thunder: { H: .98, lift: .2, trunk: [[.27, .3], [.33, .36], [.42, .48], [.5, .57], [.37, .46]], neck: .33, nw: [.98, .92, .88, .88, .92], nh: [1.02, .95, .9, .9, .95], rest: [-1.02, -.42, .12, .56, .66], tr: [-.2, -.14, .08, .12, .14, .16, .16], TL: 1.18, legs: [.95, .95, -.36, 1], wing: ['bat', 1.02, .42, .26] },
  twin: { H: .88, lift: .08, trunk: [[.35, .33], [.45, .44], [.56, .54], [.63, .58], [.54, .47]], neck: .36, nw: [.95, .9, .9, .9, .92], nh: [1, .95, .92, .92, .95], rest: [-.98, -.4, .12, .54, .64], tr: [-.22, -.2, .08, .1, .12, .14, .14], TL: 1.05, legs: [1, 1.12, -.37, 1], wing: ['bat', 1.12, .42, .2] },
  night: { H: .62, lift: 0, trunk: [[.33, .19], [.5, .26], [.62, .32], [.58, .33], [.36, .27]], neck: .25, nw: [1, .95, .92, .92, .95], nh: [.85, .8, .8, .8, .82], rest: [-.6, -.25, .12, .36, .32], tr: [-.06, .02, .08, .12, .14, .16, .18], TL: 1.38, legs: [1.25, .82, -.4, 1], wing: ['manta', 1.05, .16, .3] },
  queen: { H: .86, lift: .16, trunk: [[.29, .3], [.38, .4], [.45, .5], [.47, .56], [.36, .45]], neck: .32, nw: [.95, .92, .92, .92, .95], nh: [1, .95, .92, .92, .95], rest: [-1.05, -.4, .15, .55, .64], tr: [-.2, -.2, .1, .1, .1, .14, .16], TL: 1.12, legs: [1, .95, -.36, 1], wing: ['bat', 1.12, .42, .25] },
};
Object.assign(BODY, {
  wind: { H: .94, lift: .16, trunk: [[.25, .27], [.31, .34], [.4, .45], [.48, .54], [.35, .42]], neck: .3, nw: [1, .95, .9, .92, .98], nh: [1.02, .96, .92, .92, .98], rest: [-1.05, -.42, .14, .56, .66], tr: [-.16, -.1, .06, .08, .1, .1, .1], TL: .92, legs: [.9, .86, -.36, 1], wing: ['feather', 1.2, .42, .26] },
  tide: { H: .7, lift: .16, trunk: [[.29, .29], [.38, .37], [.47, .45], [.49, .5], [.4, .44]], neck: .36, nw: [1.15, 1.1, 1.05, 1.02, 1], nh: [1.15, 1.08, 1, .98, .98], rest: [-1.1, -.42, .16, .6, .68], tr: [-.1, .02, .14, .18, .2, .18, .14], TL: 1.3, legs: [1.3, .92, -.38, 1], wing: ['rag', .9, .36, .22] },
  steel: { H: .86, lift: .12, trunk: [[.4, .4], [.52, .52], [.64, .64], [.74, .76], [.58, .62]], neck: .23, nw: [1.5, 1.5, 1.45, 1.35, 1.25], nh: [1.45, 1.42, 1.36, 1.28, 1.2], rest: [-.8, -.3, .1, .45, .5], tr: [-.24, -.2, .08, .1, .1, .12, .12], TL: .9, legs: [1.1, 1.7, -.36, 1], wing: ['bat', .86, .5, .2] },
  crystal: { H: .68, lift: .06, trunk: [[.38, .34], [.52, .45], [.62, .52], [.62, .54], [.48, .46]], neck: .22, nw: [1.3, 1.25, 1.2, 1.15, 1.1], nh: [1.2, 1.15, 1.1, 1.05, 1.05], rest: [-.7, -.28, .1, .42, .42], tr: [-.12, -.06, .08, .1, .12, .12, .12], TL: .98, legs: [1.25, 1.35, -.38, 1], wing: ['crystal', .7, .4, .2] },
  aurora: { H: .96, lift: .2, trunk: [[.25, .27], [.32, .34], [.39, .43], [.42, .5], [.32, .4]], neck: .36, nw: [.92, .88, .86, .88, .92], nh: [.98, .92, .88, .9, .94], rest: [-1.08, -.42, .15, .58, .68], tr: [-.2, -.16, .06, .12, .16, .18, .2], TL: 1.3, legs: [.92, .82, -.36, 1], wing: ['bat', 1.22, .44, .26] },
});
Object.assign(BODY, {
  root: { H: .84, lift: .1, trunk: [[.36, .36], [.46, .47], [.56, .57], [.6, .64], [.47, .52]], neck: .29, nw: [1.3, 1.25, 1.18, 1.12, 1.08], nh: [1.3, 1.22, 1.14, 1.08, 1.05], rest: [-.95, -.38, .12, .5, .58], tr: [-.2, -.14, .08, .12, .14, .14, .14], TL: 1.08, legs: [1.12, 1.42, -.37, 1], wing: ['feather', 1, .42, .24] },
  echo: { H: .8, lift: .14, trunk: [[.27, .29], [.35, .37], [.44, .46], [.46, .5], [.34, .4]], neck: .24, nw: [1.2, 1.12, 1.05, 1.02, 1.02], nh: [1.2, 1.1, 1.04, 1, 1], rest: [-.92, -.36, .14, .54, .6], tr: [-.16, -.06, .1, .14, .16, .16, .16], TL: 1.02, legs: [1.05, 1.02, -.37, 1], wing: ['bat', 1.24, .42, .24] },
  magma: { H: .72, lift: .06, trunk: [[.44, .4], [.6, .54], [.72, .64], [.74, .68], [.58, .56]], neck: .2, nw: [1.5, 1.46, 1.4, 1.3, 1.22], nh: [1.4, 1.36, 1.3, 1.22, 1.15], rest: [-.66, -.22, .1, .38, .4], tr: [-.16, -.1, .08, .1, .1, .1, .1], TL: .84, legs: [1.2, 1.62, -.38, 1], wing: ['bat', .72, .44, .2] },
  mirror: { H: .94, lift: .18, trunk: [[.27, .29], [.35, .37], [.43, .47], [.47, .54], [.35, .43]], neck: .34, nw: [1, .95, .92, .94, .98], nh: [1.04, .97, .93, .93, .97], rest: [-1.08, -.44, .14, .58, .68], tr: [-.18, -.12, .08, .12, .14, .14, .14], TL: 1.06, legs: [.94, .92, -.36, 1], wing: ['bat', 1.18, .44, .26] },
  sun: { H: .9, lift: .14, trunk: [[.32, .33], [.42, .44], [.52, .56], [.62, .7], [.48, .58]], neck: .28, nw: [1.3, 1.24, 1.16, 1.1, 1.06], nh: [1.34, 1.24, 1.15, 1.1, 1.06], rest: [-1.02, -.4, .14, .54, .62], tr: [-.22, -.18, .08, .12, .14, .16, .16], TL: 1.1, legs: [1.02, 1.2, -.36, 1], wing: ['feather', 1.2, .44, .26] },
  sand: { H: .64, lift: .1, trunk: [[.3, .26], [.4, .33], [.5, .4], [.52, .43], [.4, .38]], neck: .27, nw: [1.12, 1.05, 1, .98, 1], nh: [1.05, 1, .95, .95, .98], rest: [-.86, -.34, .14, .5, .5], tr: [-.08, 0, .1, .14, .16, .18, .2], TL: 1.32, legs: [1.38, .98, -.4, 1], wing: ['bat', .94, .34, .24] },
});
// Crânio de cada espécie: seções [z, y, meia-largura, meia-altura]; eye: posição do olho; fang: dentes
const SKULL = {
  fire: { k: [[-.22, 0, .16, .16], [-.05, .04, .235, .21], [.1, .07, .262, .215], [.24, .06, .23, .182], [.36, .035, .178, .132], [.5, .03, .162, .112], [.62, .045, .168, .11], [.71, .03, .12, .08], [.74, .015, .01, .01]], eye: [.198, .13, .235], ez: [1, 1] },
  poison: { k: [[-.22, 0, .15, .14], [-.06, .04, .245, .185], [.09, .06, .275, .19], [.23, .052, .235, .152], [.36, .03, .178, .115], [.5, .025, .15, .1], [.63, .035, .15, .095], [.72, .02, .105, .065], [.755, 0, .01, .01]], eye: [.21, .118, .215], ez: [1.05, .8] },
  ice: { k: [[-.24, 0, .17, .17], [-.08, .05, .25, .24], [.08, .09, .285, .262], [.2, .08, .255, .222], [.3, .04, .2, .155], [.4, .02, .175, .12], [.48, .015, .16, .105], [.55, .01, .105, .07], [.58, 0, .01, .01]], eye: [.215, .15, .2], ez: [.95, .95] },
  thunder: { k: [[-.24, .01, .13, .135], [-.07, .05, .2, .185], [.08, .075, .225, .19], [.23, .06, .19, .152], [.38, .035, .14, .108], [.54, .02, .115, .086], [.68, .025, .112, .08], [.78, .01, .07, .05], [.81, 0, .01, .01]], eye: [.172, .122, .21], ez: [1.15, .8] },
  night: { k: [[-.26, .02, .1, .1], [-.08, .04, .21, .148], [.08, .06, .25, .155], [.24, .055, .222, .128], [.4, .035, .168, .094], [.54, .02, .128, .07], [.66, .01, .09, .05], [.73, .005, .05, .03], [.76, 0, .01, .01]], eye: [.192, .092, .235], ez: [1.25, .62] },
};
SKULL.brasa = SKULL.geada = { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * 1.08 : z, y, w * .88, h * .88]), eye: [.176, .116, .225], ez: [1.1, .82] };
SKULL.queen = { ...SKULL.fire, k: SKULL.fire.k.map(([z, y, w, h]) => [z, y, w * .86, h * .9]), eye: [.172, .12, .235] };

Object.assign(SKULL, {
  wind: { k: SKULL.thunder.k.map(([z, y, w, h]) => [z > .2 ? z * .84 : z, y, w * 1.04, h * 1.04]), eye: [.178, .125, .2], ez: [1.2, 1] },
  tide: { k: SKULL.poison.k.map(([z, y, w, h]) => [z > .2 ? z * 1.05 : z, y, w * .9, h * 1.02]), eye: [.19, .122, .2], ez: [1.15, 1] },
  steel: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * .9 : z, y, w * 1.16, h * 1.12]), eye: [.23, .14, .235], ez: [.95, .72] },
  crystal: { k: SKULL.ice.k.map(([z, y, w, h]) => [z > .2 ? z * 1.12 : z, y, w * .94, h * .84]), eye: [.205, .128, .21], ez: [1.1, .85] },
  aurora: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * .94 : z, y, w * .82, h * .86]), eye: [.165, .115, .225], ez: [1.25, 1.05] },
});
Object.assign(SKULL, {
  root: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * 1.1 : z, y, w * .98, h * 1.02]), eye: [.19, .13, .22], ez: [1, 1] },
  echo: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * .78 : z, y, w * 1.04, h * 1.02]), eye: [.2, .135, .2], ez: [1.3, 1.25] },
  magma: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * .92 : z, y, w * 1.16, h * 1.06]), eye: [.21, .13, .22], ez: [.95, .85] },
  mirror: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * 1.04 : z, y, w * .84, h * .88]), eye: [.17, .118, .22], ez: [1.2, 1] },
  sun: { k: SKULL.fire.k.map(([z, y, w, h]) => [z > .2 ? z * .92 : z, y, w * 1.06, h * 1.06]), eye: [.195, .135, .225], ez: [1.05, .95] },
  sand: { k: SKULL.poison.k.map(([z, y, w, h]) => [z > .2 ? z * .94 : z, y, w * .96, h * .94]), eye: [.2, .116, .21], ez: [1.2, .95] },
});
const VEILG = new THREE.CylinderGeometry(1.45, 1.25, 1.5, 48, 1, true), VEILM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uN: { value: NOISE }, uT: U.time }, vertexShader: 'varying vec2 u;uniform float uT;void main(){u=uv;vec3 p=position;float a=atan(p.z,p.x);p.xz*=1.+.12*sin(a*3.+uT*.7)+.07*sin(a*5.-uT);p.y+=.14*sin(a*2.+uT*.6);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D uN;uniform float uT;void main(){float n=texture2D(uN,vec2(u.x*1.0+uT*.012,.3)).r,r=.6+.4*sin(u.x*150.+n*20.);float a=smoothstep(.0,.12,u.y)*pow(max(0.,1.-u.y),1.6)*smoothstep(.35,.7,n)*r;gl_FragColor=vec4(mix(vec3(.25,1.,.7),vec3(1.,.25,.65),smoothstep(.05,.5,u.y))*a*.55,1.);}' }); // véu de luz do dragão da Aurora
const GEMS = [[0x5a2ac8, 0xe8c0ff], [0x2a6ad0, 0xc8f0ff], [0xb03ac0, 0xffd0f4]]; // cores dos cristais do dragão de Cristal

const matCache = {};
function skinMats(type, stage) {
  return matCache[type + stage] ??= (() => {
    const c = SKIN[type], g = FORM.glow[stage], u = { uGl: { value: C3(c.glow).multiplyScalar(g) }, uG2: { value: C3(c.glow2 ?? c.glow).multiplyScalar(g) }, uSh: { value: [.5, .8, 1.3, .8, 1, .9][c.kind] } };
    // Brilho próprio, sempre suave: brasa que flui, gotas de toxina, geada cintilante, corrente em zigue-zague, estrelas
    const GLOW = ['float v=smoothstep(.56,.86,q.r)*.55;', 'float v=smoothstep(.2,.1,q.a)*.9;', 'float v=smoothstep(.66,.95,texture2D(uN,vO.zy*1.7+vO.x).g)*.5+.12;',
      'float zz=abs(fract(vO.z*.85+abs(fract(vO.y*2.1)-.5)*.34-uT*.16)-.5);float v=smoothstep(.055,.0,zz)*.9;', 'float v=smoothstep(.15,.05,texture2D(uN,vO.zy*.8+vO.x*.37).a)*1.3+smoothstep(.55,.85,q.r)*.16;', 'float v=smoothstep(.56,.86,q.r)*.5;'][c.kind];
    const hide = patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: SCALES, normalMap: SCALEN, normalScale: new THREE.Vector2(.62 + stage * .12, .62 + stage * .12), roughnessMap: SCALER, roughness: c.rough * (1.25 - stage * .11), envMapIntensity: .6 + stage * .16 }), 'hide' + c.kind, s => {
      add(s, 'vertexShader', 'common', 'attribute float surf;varying float vS;varying vec3 vO;'); add(s, 'vertexShader', 'begin_vertex', 'vS=surf;vO=position;'); add(s, 'fragmentShader', 'common', 'varying float vS;varying vec3 vO;uniform sampler2D uN;uniform vec3 uGl,uG2;uniform float uT,uSh;');
      // surf: 0 escama, 1 placa metálica, 2 aceso, 3 liso (chifre, garra, dente, pena)
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'if(vS<.5){\n#include <map_fragment>\nfloat mt=texture2D(uN,vO.zy*vec2(.33,.41)+vO.x*.27).r;diffuseColor.rgb*=.8+.42*mt;}else{diffuseColor.rgb*=.86+.28*texture2D(uN,vO.xy*1.3+vO.z).g;}');
      s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness;if(vS<.5)roughnessFactor*=texture2D(roughnessMap,vRoughnessMapUv).g*(1.15-.3*mt0);if(vS>2.5)roughnessFactor=.26+.16*mt0;').replace('if(vS<.5){\n', 'float mt0=texture2D(uN,vO.zy*1.1+vO.x*.6).r;if(vS<.5){\n');
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'if(vS<.5){\n#include <normal_fragment_maps>\n}');
      add(s, 'fragmentShader', 'metalnessmap_fragment', 'float pl=step(.5,vS)*(1.-step(1.5,vS));metalnessFactor=pl*.85;roughnessFactor=mix(roughnessFactor,.28,pl);');
      add(s, 'fragmentShader', 'emissivemap_fragment', `{float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=mix(diffuseColor.rgb,vec3(.55,.7,.9)*.35,.25)*rm*.6*uSh;}totalEmissiveRadiance+=diffuseColor.rgb*step(1.5,vS)*(1.-step(2.5,vS))*1.3;
        if(vS<.5){vec4 q=texture2D(uN,vO.zy*vec2(.42,.5)+vO.x*.21+vec2(uT*.006,0.));${GLOW}vec3 gl=mix(uGl,uG2,smoothstep(-.08,.08,vO.x));totalEmissiveRadiance+=gl*v*(.75+.3*sin(uT*2.2+vO.z*5.));}`);
    }, u);
    const wing = patch(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .6 - stage * .06, envMapIntensity: .5 }), 'wing' + (c.kind === 4 ? 4 : 0), s => {
      add(s, 'fragmentShader', 'common', 'uniform sampler2D uN;uniform vec3 uGl;uniform float uT;varying vec2 vMU;'); add(s, 'vertexShader', 'common', 'varying vec2 vMU;'); add(s, 'vertexShader', 'begin_vertex', 'vMU=uv;');
      add(s, 'fragmentShader', 'color_fragment', 'float q=texture2D(uN,vMU*vec2(.5,.12)).r;float vn=smoothstep(.12,.0,abs(fract(vMU.x*4.+sin(vMU.y*5.)*.12)-.5));diffuseColor.rgb*=(.76+.44*q)*(1.-.2*vn);');
      add(s, 'fragmentShader', 'emissivemap_fragment', `totalEmissiveRadiance+=diffuseColor.rgb*.2;float wv=smoothstep(1.2,2.,vMU.y)*.5;${c.kind === 4 ? 'wv+=smoothstep(.14,.04,texture2D(uN,vMU*vec2(.7,.55)).a)*2.;' : ''}totalEmissiveRadiance+=uGl*wv*.5*(.8+.3*sin(uT*1.8+vMU.x*4.));` + GLSL.rim);
      add(s, 'fragmentShader', 'lights_fragment_end', GLSL.passa('.55')); add(s, 'fragmentShader', 'roughnessmap_fragment', 'roughnessFactor*=1.2-.45*q;');
    }, u);
    return { hide, wing };
  })();
}
const G_PLATE = new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI * .5);
// Lâmina pontuda (pena, chama, folha) e cristal facetado: comprimento 1 no eixo z
const LEAF = weld(new THREE.LatheGeometry([[.001, 0], [.45, .06], [.86, .2], [1, .36], [.86, .58], [.5, .8], [.2, .93], [.001, 1]].map(p => new THREE.Vector2(...p)), 10).rotateX(Math.PI / 2));
const CRYSTAL = (() => { const g = new THREE.LatheGeometry([[.001, 0], [.7, .02], [1, .2], [.82, .7], [.001, 1]].map(p => new THREE.Vector2(...p)), 6).rotateX(Math.PI / 2).toNonIndexed(); g.computeVertexNormals(); return g; })();
function blade(geo, a, b, w, th, color, up = V(0, 1, 0), surf = 3) { // color: cor única ou [base, ponta]
  const g = geo.clone(), z = b.clone().sub(a), x = up.clone().cross(z).normalize(), y = z.clone().cross(x).normalize(), t = C3(0), A = Array.isArray(color) ? color.map(C3) : null;
  paint(g, A ? (_, __, k) => t.copy(A[0]).lerp(A[1], smooth(.15, .95, k)) : color, surf); return g.applyMatrix4(new THREE.Matrix4().makeBasis(x.multiplyScalar(w), y.multiplyScalar(th), z).setPosition(a));
}

// Junta todas as peças do dragão que usam o mesmo material numa peça só, movida por um esqueleto. O desenho fica igual (cada vértice guarda a posição
// da sua própria peça, de onde sai a pintura) e o processador do celular faz 1 ou 2 pedidos de desenho por dragão, em vez de uns 25.
function funde(root, mats) {
  root.updateMatrixWorld(true); const nos = [], invs = [], osso = (n, inv) => { nos.push(n); invs.push(inv); return nos.length - 1; }, fixo = new Map(), feitas = [], um = new THREE.Matrix4(), v = new THREE.Vector3();
  for (const mat of mats) {
    const L = []; root.traverse(o => { if (o.isMesh && o.material === mat) L.push(o); }); if (L.length < 2 && mat !== mats[0]) continue;
    let n = 0; for (const m of L) n += m.geometry.attributes.position.count; const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), real = new Float32Array(n * 3); let o = 0, R = 0;
    for (const m of L) {
      const p = m.geometry.attributes.position, c = p.count;
      if (m.isSkinnedMesh) { const K = m.skeleton, id = K.bones.map((b, i) => osso(b, K.boneInverses[i])), A = m.geometry.attributes.skinIndex.array, W = m.geometry.attributes.skinWeight.array; for (let i = 0; i < c * 4; i++) si[o * 4 + i] = id[A[i]]; sw.set(W, o * 4); K.dispose(); }
      else { let k = fixo.get(m.parent); if (k === undefined) fixo.set(m.parent, k = osso(m.parent, um)); for (let i = 0; i < c; i++) { si[(o + i) * 4] = k; sw[(o + i) * 4] = 1; } }
      for (let i = 0; i < c; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); real[(o + i) * 3] = v.x; real[(o + i) * 3 + 1] = v.y; real[(o + i) * 3 + 2] = v.z; const d = v.length(); if (d > R) R = d; } o += c;
    }
    const g = merge(L.map(m => m.geometry)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.userData.real = real; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R);
    const s = new THREE.SkinnedMesh(g, mat); s.castShadow = s.receiveShadow = true; s.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R * 1.3); for (const m of L) m.parent.remove(m); feitas.push(s);
  }
  const K = new THREE.Skeleton(nos, invs); for (const s of feitas) { root.add(s); s.bind(K, um); }
}
function dragonModel(type, stage, gold) { // gold: laço no nível máximo, com chifres e coleira de ouro
  const c = gold ? { ...SKIN[type], horn: 0xffcc4a } : SKIN[type], B = BODY[type], M = skinMats(type, stage), skin = M.hide, root = new THREE.Group(), body = new THREE.Bone(); root.add(body);
  const twin = type === 'twin', F = k => FORM[k][stage], NN = 5, NT = 7, bulk = F('bulk'), len = B.neck * F('neck'), TS = .3 * B.TL * (.85 + stage * .05), tmp = C3(0), tm2 = C3(0), grow = .55 + stage * .15;
  const pal = f => f.map(C3), PAL = pal((c.forms || SKIN.brasa.forms)[stage]), PL = twin ? pal(SKIN.brasa.forms[stage]) : PAL, PR = twin ? pal(SKIN.geada.forms[stage]) : PAL, hx = k => (c.forms || SKIN.brasa.forms)[stage][k];
  const lift = z => B.lift * smooth(-.5, .6, z), tone = (k, x, out) => twin ? out.copy(PL[k]).lerp(PR[k], smooth(-.26, .26, x)) : out.copy(PAL[k]);
  // Largura e altura do tronco em qualquer ponto, para encostar pernas, placas e espinhos
  const TZ = [-.7, -.35, 0, .32, .58], girth = (z, k) => { let i = 0; while (i < 3 && z > TZ[i + 1]) i++; const f = Math.max(0, Math.min(1, (z - TZ[i]) / (TZ[i + 1] - TZ[i]))); return (B.trunk[i][k] * (1 - f) + B.trunk[i + 1][k] * f) * bulk; }, back = z => lift(z) + girth(z, 1) + .04 * smooth(.2, .6, z);
  const kindOf = x => twin ? (x > 0 ? 'ice' : 'fire') : type;
  const hide = P0 => (s, z, cx) => { // costas escuras, flancos vivos com desenho da espécie, barriga clara em placas
    const get = (k, o) => P0 ? o.copy(P0[k]) : tone(k, cx, o), a = .2 + stage * .13; get(0, tmp).lerp(get(1, tm2), Math.max(0, s - .3) * 1.3);
    let m = 0; if (type === 'fire' || type === 'twin') m = smooth(.35, .95, Math.sin(z * 8 + s * 2.4)) * a * .8;
    else if (type === 'poison') m = smooth(.1, .75, Math.sin(z * 9) * Math.sin(s * 4.2 + 1)) * a * 1.1; // losangos de cobra
    else if (type === 'ice') m = smooth(0, .9, s) * .3; else if (type === 'thunder') m = smooth(.5, .72, Math.sin(z * 8.5 + Math.abs((s * 2.4 + 9) % 1 - .5) * 3.2)) * a; // raios
    else if (type === 'root') m = smooth(.1, .8, Math.sin(s * 13 + Math.sin(z * 4.5) * 2)) * a; else if (type === 'echo') m = smooth(.35, .75, Math.sin(Math.hypot(z * 1.6, s * 2.2) * 9)) * a * smooth(-.1, .6, s); else if (type === 'mirror') m = smooth(.55, .8, Math.max(Math.sin(z * 11 + s * 6), Math.sin(z * 11 - s * 6))) * a * smooth(-.2, .5, s); else if (type === 'sun') m = smooth(.3, .8, Math.sin(Math.atan2(s - .1, z - .3) * 11)) * a; else if (type === 'magma') m = smooth(.72, .95, Math.abs(Math.sin(z * 7 + Math.sin(s * 5) * 1.7) * Math.cos(s * 6 + Math.sin(z * 5) * 1.3))) * a; else if (type === 'sand') m = smooth(.15, .6, Math.sin(z * 12 + Math.sin(s * 3) * 1.2)) * a * smooth(-.2, .5, s); // casca de árvore e faixas de lagarto
    if (type === 'thunder' && stage) { if (s > -.3) tmp.lerp(get(1, tm2), smooth(0, .8, s) * .5).lerp(tm2.set(c.glow), Math.min(.9, m * 1.3) * smooth(-.3, .1, s)); } else if (s > -.3) tmp.lerp(get(1, tm2), Math.min(.9, m) * smooth(-.3, .1, s)); if (type === 'ice') tmp.lerp(tm2.set(0xffffff), smooth(.55, 1, s) * .45);
    const k = smooth(-.38, -.6, s); if (k > 0) tmp.lerp(get(2, tm2), k * (type === 'night' ? .6 : 1)).multiplyScalar(1 - k * .32 * smooth(.72, 1, Math.abs(Math.sin(z * 19)))); return tmp;
  };
  const smth = g => { g.attributes.surf.array.fill(3); return g; }, lit = g => { g.attributes.surf.array.fill(2); return g; }, HP = (...a) => smth(P(...a)), HN = (...a) => horn(...a).map(smth), fl = (g, k = 4) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; };
  const hornC = c.horn, hot = stage > 1 ? 0xffc23c : 0xe08a4a, icy = type === 'crystal' ? GEMS[0] : [0x6ab4e0, 0xf4fdff], flame = [hx(1), stage > 2 ? 0xffa82c : hot];
  // Adorno do dorso, no feitio da espécie. h = tamanho (0..1)
  const crest = (kind, x, y, z, h, out = []) => {
    const k = h * grow; if (kind === 'fire') out.push(blade(LEAF, V(x, y - .05, z + .05), V(x, y + .34 * k, z - .26 * k), .035, .11 * k + .03, flame, V(0, 1, .6)));
    else if (kind === 'queen') out.push(blade(LEAF, V(x, y - .05, z + .04), V(x, y + .3 * k, z - .24 * k), .03, .07 * k + .03, [0xd0a040, 0xfff0c0], V(0, 1, .6)));
    else if (kind === 'poison') { out.push(smth(tube([V(x, y - .04, z), V(x, y + .17 * k, z - .04), V(x, y + .34 * k, z - .22 * k)], [.05, .034, .003], hornC, 6, 7))); if (stage) for (const s of [-1, 1]) out.push(P(G_.ball2, stage > 2 ? c.glow : hx(3), V(x + s * (.09 + .05 * h), y - .03, z), .016 + .02 * k, null, stage > 2 ? 2 : 3)); }
    else if (kind === 'ice') { out.push(blade(CRYSTAL, V(x, y - .06, z), V(x, y + .42 * k, z - .16 * k), .075 * k + .02, .075 * k + .02, icy)); if (stage) for (const s of [-1, 1]) out.push(blade(CRYSTAL, V(x + s * .05, y - .07, z + .02), V(x + s * (.12 + .16 * k), y + .24 * k, z - .06 * k), .05 * k + .015, .05 * k + .015, icy)); }
    else if (kind === 'thunder') { const w = .05 * k + .02, a = V(x, y - .06, z + .04), b = V(x, y + .2 * k, z - .06 * k), d = V(x, y + .17 * k, z - .13 * k), e = V(x, y + .46 * k, z - .3 * k), g = [hx(1), c.glow]; out.push(blade(CRYSTAL, a, b.clone().lerp(d, .3), .024, w * 1.3, g, V(0, 1, .6)), blade(CRYSTAL, d.clone().add(V(0, -.05 * k, .03)), e, .018, w, [0xff9a10, 0xffc23a], V(0, 1, .6), stage > 2 ? 2 : 3)); } // espinho em forma de raio
    else if (kind === 'wind') out.push(blade(LEAF, V(x, y - .05, z + .05), V(x, y + .2 * k, z - .46 * k), .02, .07 * k + .025, [hx(1), 0xfffaf0], V(0, 1, .6)));
    else if (kind === 'tide') out.push(blade(LEAF, V(x, y - .07, z + .1), V(x, y + .4 * k, z - .2 * k), .014, .15 * k + .03, [hx(1), hx(3)], V(0, 1, .6)));
    else if (kind === 'steel') out.push(blade(CRYSTAL, V(x, y - .08, z + .1), V(x, y + .2 * k, z - .24 * k), .13 * k + .05, .05 * k + .03, [0x30333c, 0x8f96a4], V(0, 1, .4), 1));
    else if (kind === 'crystal') { const g = GEMS[Math.abs(Math.round(z * 10)) % 3]; out.push(blade(CRYSTAL, V(x, y - .08, z), V(x, y + .58 * k, z - .2 * k), .1 * k + .02, .1 * k + .02, g, V(0, 1, 0), stage > 3 && Math.abs(Math.round(z * 10)) % 4 === 0 ? 2 : 3)); for (const s of [-1, 1]) out.push(blade(CRYSTAL, V(x + s * .07, y - .09, z + .03), V(x + s * (.16 + .24 * k), y + .32 * k, z - .02 * k), .07 * k + .015, .07 * k + .015, GEMS[(Math.abs(Math.round(z * 10)) + 1) % 3])); }
    else if (kind === 'aurora') { out.push(blade(LEAF, V(x, y - .05, z + .05), V(x, y + .3 * k, z - .3 * k), .02, .075 * k + .025, [hx(3), 0xa8ffe0], V(0, 1, .6))); if (stage > 1) out.push(P(G_.ball, 0xfff0fa, V(x, y + .3 * k, z - .3 * k), .012 + .012 * k, null, 2)); }
    else if (kind === 'root') { const gr = [[0x3a6a24, 0x9ad05a], [0x5a7a20, 0xd8c84a], [0x2c6a34, 0x7ad070]]; out.push(smth(tube([V(x, y - .06, z), V(x + .02, y + .13 * k, z - .03), V(x - .02, y + .27 * k, z - .12 * k)], [.045, .03, .006], 0x5a3a22, 6, 7))); for (const s of stage ? [-1, 0, 1] : [0]) { const q = V(x + s * .015, y + (.2 - Math.abs(s) * .08) * k, z - .06 * k); out.push(blade(LEAF, q, q.clone().add(V(s * .2 * k, (.24 - Math.abs(s) * .08) * k, -.2 * k)), .05 * k + .02, .01, gr[(Math.abs(Math.round(z * 10)) + s + 3) % 3], V(s * .6, 1, .4))); } }
    else if (kind === 'echo') out.push(blade(LEAF, V(x, y - .06, z + .05), V(x, y + .3 * k, z - .3 * k), .02, .12 * k + .03, [hx(1), hx(3)], V(0, 1, .5)), smth(tube([V(x, y - .04, z + .05), V(x, y + .2 * k, z - .06 * k), V(x, y + .33 * k, z - .3 * k)], [.018, .013, .003], hornC, 7, 6)));
    else if (kind === 'mirror') { out.push(blade(CRYSTAL, V(x, y - .06, z + .04), V(x, y + .38 * k, z - .24 * k), .02, .1 * k + .03, [hx(1), 0xffffff], V(0, 1, .6), 1)); if (stage > 1) out.push(P(G_.octa, 0xf0c04a, V(x, y + .1 * k, z - .03), V(.02, .045, .05), null, 1)); }
    else if (kind === 'sun') { const st = stage > 2 ? 2 : 3; out.push(blade(LEAF, V(x, y - .05, z + .06), V(x, y + .36 * k, z - .16 * k), .03, .09 * k + .03, [hx(1), 0xffe88a], V(0, 1, .6), st)); if (stage) for (const s of [-1, 1]) out.push(blade(LEAF, V(x, y - .05, z + .02), V(x + s * .2 * k, y + .24 * k, z - .2 * k), .022, .06 * k + .02, [hx(1), 0xffc040], V(0, 1, .6), 3)); }
    else if (kind === 'magma') { const h2 = .34 * k + .05; out.push(smth(P(G_.rock, (X, Y) => C3(0x1c1418).lerp(C3(0x4a383a), .5 + .5 * Math.sin(Y * 30 + z * 9)), V(x, y + h2 * .3, z - .04 * k), V(.13 * k + .05, h2, .12 * k + .05), [-.35, z * 5, 0]))); if (stage > 0) out.push(P(G_.ball2, stage > 2 ? 0xffb040 : 0xff6a1e, V(x, y + h2 * .9, z - .1 * k), V(.055 * k + .012, .04 * k + .01, .055 * k + .012), null, 2)); }
    else if (kind === 'sand') out.push(blade(LEAF, V(x, y - .06, z + .06), V(x, y + .4 * k, z - .3 * k), .016, .1 * k + .03, [hx(1), hx(3)], V(0, 1, .6)), smth(rod(V(x, y - .04, z + .05), V(x, y + .42 * k, z - .3 * k), .014, .004, hornC)));
    else if (kind === 'night') out.push(P(G_.ball, stage > 1 ? c.glow : hx(1), V(x, y + .004, z), V(.016, .012, .05).multiplyScalar(.8 + k), null, stage > 1 ? 2 : 3));
    return out;
  };
  const legC = (x, y) => { tone(0, x, tmp).lerp(tone(1, x, tm2), .1 + .6 * smooth(-.35, -.75, y / B.H * .78)); return tmp; };

  // ---- ossos ----
  const tail = [], tb = []; let par = body; const tr0 = i => 1 - i / 7.4;
  for (let i = 0; i < NT; i++) {
    const g = new THREE.Bone(), r = girth(-.7, 1) * tr0(i + .4); g.position.copy(i ? V(0, 0, -TS) : V(0, -.05 + lift(-.7), -.7)); par.add(g); par = g; tail.push(g); tb.push(g);
    const T = twin ? [...crest('fire', -r * .3, r - .03, -TS * .4, .7 - i * .08), ...crest('ice', r * .3, r - .03, -TS * .4, .5 - i * .06)] : crest(type, 0, r - .015, -TS * .4, (type === 'poison' ? .7 : .8) - i * .08);
    if (type === 'night' && i % 2) T.length = Math.min(T.length, 1); g.add(mesh(merge(T), skin));
  }
  const skinned = (g, bones, idx) => { // pesos suaves em torno de cada junta
    const p = g.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const [b, id] = idx(p.getZ(i)), k = Math.floor(b + .5), w = b + .5 - k, e = w * w * (3 - 2 * w); si[i * 4] = id(k - 1); si[i * 4 + 1] = id(k); sw[i * 4] = 1 - e; sw[i * 4 + 1] = e; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = new THREE.SkinnedMesh(g, skin); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); return m;
  };
  const NY = .2 + B.lift, NW = [.26, .215, .185, .165, .15], NH = [.3, .235, .195, .175, .16];
  const neckKeys = [.7, 1.7, 3, 4.4, 5].map((k, i) => [.62 + len * k + (i > 3 ? .05 : 0), NY, NW[i] * B.nw[i] * 1, NH[i] * B.nh[i]]);
  const tw0 = girth(-.7, 0), th0 = girth(-.7, 1), tailKeys = [6.9, 6, 4.6, 3, 1.4].map((k, i) => [-.7 - TS * k, -.05, [.005, .3, .45, .62, .82][i] * (i ? tw0 : 1), [.005, .3, .45, .62, .82][i] * (i ? th0 : 1)]);
  const trunk = [...tailKeys, ...TZ.map((z, i) => [z, [-.05, -.02, 0, .02, .1][i] + lift(z), B.trunk[i][0] * bulk, B.trunk[i][1] * bulk])];

  // ---- cabeça ----
  const heads = [], buildHead = (P0, kind) => {
    const [a, b, y] = P0, Q = SKULL[kind], fc = gold && !twin ? c : SKIN[kind], hC = fc.horn, gC = fc.glow, L = F('horn'), sn = stage ? 1 : .74, mz = z => z > .22 ? .22 + (z - .22) * sn : z, aH = a.getHex(), bH = b.getHex(), beak = false, storm = kind === 'thunder', hydra = kind === 'brasa' || kind === 'geada', night = kind === 'night';
    const K = Q.k.map(([z, yy, w, h]) => [mz(z), yy, w, h]), tip = K[K.length - 1][0], at = z => { let i = 0; while (i < K.length - 2 && z > K[i + 1][0]) i++; const f = Math.max(0, Math.min(1, (z - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[i].map((v, n) => v + (K[i + 1][n] - v) * f); };
    const on = (z, ang, out = 1) => { const q = at(z); return V(Math.cos(ang) * q[2] * out, q[1] + Math.sin(ang) * q[3] * out, z); }; // ponto na superfície do crânio
    const face = (s, z) => { tmp.copy(a).lerp(b, smooth(.3, 1, s) * .55 + smooth(.5, .75, z) * .22); if (beak) tmp.lerp(tm2.set(0x3a3440), smooth(.26, .34, z)); if (kind === 'ice') tmp.lerp(tm2.set(0xffffff), smooth(.2, .45, z) * .7); if (s < -.45) tmp.lerp(y, .5); return tmp; };
    const h = [loft(K, face, 36, 24, 6, 5)], ey = F('eye'), S = (p, s) => V(p.x * s, p.y, p.z);
    for (const s of [-1, 1]) {
      const X = (x, yy, z) => V(x * s, yy, z), [ex, eyy, ez] = Q.eye, r = .056 * ey, e = .01 * (ey - 1), E = X(ex + e, eyy + e, ez), f = .62, dx = Math.sqrt(1 - f * f), look = V(s * dx, .06, f);
      // olho: globo aceso, íris, pupila em fenda, reflexo e pálpebra
      h.push(P(G_.ball2, fc.eye, E, V(r * .9, r * Q.ez[1], r * 1.18 * Q.ez[0]), [0, s * .5, 0], 2));
      h.push(HP(G_.ball, 0x0a0405, E.clone().addScaledVector(look, r * .88), V((stage > 1 ? .3 : .52) * r, .8 * r * Q.ez[1], .3 * r), [0, s * Math.atan2(dx, f), 0]), P(G_.ball, 0xffffff, E.clone().addScaledVector(look, r * 1.12).add(V(-s * .012, r * .36 * Q.ez[1], .012)), r * .17, null, 2));
      h.push(fl(P(G_PLATE, bH, E.clone().add(V(-s * .006, r * .1, 0)), V(r * 1.06, r * 1.06 * Q.ez[1], r * 1.36 * Q.ez[0]), [stage > 1 ? .28 : -.1, s * .5, s * (stage > 1 ? .2 : .55)]), 2)); // pálpebra
      const bw = [mz(.44), .3, .12, -.06].map((z, i) => S(on(z, [1.05, .78, .68, .5][i], [1, 1.06, 1.09, 1.03][i]), s)); if (!beak) h.push(tube(bw, kind === 'ice' ? [.012, .024, .026, .01] : [.012, .022 + stage * .003, .024 + stage * .003, .008], kind === 'ice' ? 0x8ec4e6 : bH, 14, 10));
      h.push(tube([S(on(-.06, -.2), s), S(on(.1, -.35, 1.03), s), S(on(mz(.33), -.3), s)], [.02, kind === 'ice' ? .085 : .055, .015], aH, 12, 10));
      const nz = beak ? .36 : tip - .09; h.push(HP(G_.ball, 0x1c0808, S(on(nz + .025, .85, .98), s), V(.02, .015, .028), [0, 0, s * .5])); if (!beak) h.push(fl(P(G_.ball2, aH, S(on(nz, .8, .86), s), V(.042, .034, .052)), 2));
      // dentes seguem a linha da boca
      const nt = beak ? 0 : kind === 'poison' ? Math.min(3, stage) : night ? Math.max(0, F('teeth') - 2) : F('teeth');
      for (let i = 0; i < nt; i++) { const u = i / Math.max(1, nt - 1), z = mz(.3) + u * (tip - .1 - mz(.3)), q = at(z), fang = stage > 1 && i === nt - 2, l = fang ? .09 + stage * .025 : .045 + stage * .008; h.push(HP(G_.cone, 0xfff2d8, X(q[2] * .84, q[1] - q[3] * .62 - l * .3, z), V(.013 + stage * .0014, l, .014), [Math.PI, 0, 0])); }
      if (kind === 'fire' || kind === 'queen') { // chifres grandes para trás e para cima, bochecha espinhosa
        const q = S(on(-.02, 1), s); if (!stage) h.push(HP(G_.cone, hC, q.add(V(0, .04, -.02)), V(.05, .14, .05), [-.5, 0, -s * .3]));
        else { const w = .055 + stage * .014; h.push(smth(tube([q, X(.26, .3 + L * .18, -.18 - L * .2), X(.4, .34 + L * .5, -.3 - L * .52), X(.34, .42 + L * .95, -.28 - L * .62)], [w, w * .82, w * .5, .003], hC, 14, 10))); for (let i = 1; i < 4; i++) h.push(smth(P(new THREE.TorusGeometry(w * (1 - i * .1), .009, 6, 14), 0x5a3a30, X(.19 + i * .045, .21 + L * .06 * i + i * .03, -.07 - L * .07 * i - i * .02), 1, [.9, s * .5, 0]))); }
        for (let i = 0; i < stage; i++) h.push(...HN(S(on(-.04 + i * .09, -.42), s), X(.75, -.25 - i * .1, -.6).normalize(), .09 + L * .16 - i * .015, .032, hC));
        if (stage > 1) for (let i = 0; i < 3; i++) h.push(blade(LEAF, S(on(-.12, 1.3 - i * .45, .8), s), X(.14 + i * .13, .34 + L * .26 - i * .15, -.34 - L * .3), .05, .02, kind === 'queen' ? [0xd0a040, 0xfff0c0] : flame, V(0, 0, 1), 3));
      } else if (kind === 'poison') { // basilisco: dois pares de chifres recurvos, leque espinhoso atrás do maxilar e presas longas
        const w = .046 + stage * .011, q = S(on(-.02, .95), s); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .03, -.02)), V(.04, .12, .04), [-.7, 0, -s * .4]));
        else { h.push(smth(tube([q, X(.24, .28 + L * .1, -.2 - L * .2), X(.33, .2 + L * .12, -.42 - L * .5), X(.27, .02 + L * .3, -.55 - L * .8)], [w, w * .85, w * .5, .003], (x, yy, z) => tm2.set(hC).multiplyScalar(.78 + .22 * Math.sin(z * 46)), 18, 11)), smth(tube([S(on(-.05, .3), s), X(.34, .1, -.16 - L * .14), X(.42 + L * .1, -.02 - L * .06, -.26 - L * .4)], [w * .72, w * .5, .003], hC, 12, 9))); }
        h.push(...HN(S(on(.2, .8), s), X(.35, .9, -.5).normalize(), .05 + L * .16, .026, hC));
        for (let i = 0; i < 2 + Math.min(3, stage); i++) { const A = -.05 - i * .3, a0 = S(on(-.08, A, .85), s), e = X(.3 + L * .24 - i * .035, .06 - i * .1 + L * .05, -.2 - L * .3 + i * .02); h.push(blade(LEAF, a0, e, .055, .012, [aH, hx(3)], V(0, 1, .4)), smth(rod(a0, e.clone().multiplyScalar(1.06), .014, .003, hC))); }
        if (stage > 0) h.push(smth(tube([X(.115, -.03, tip - .12), X(.125, -.1 - L * .08, tip - .08), X(.105, -.14 - L * .16, tip - .13)], [.022, .017, .002], 0xfff2d8, 8, 8)));
        for (let i = 0; i < Math.min(3, stage); i++) h.push(...HN(S(on(mz(.1 + i * .13), -.75), s), X(.5, -1, -.3).normalize(), .06 + L * .06, .022, hC));
      } else if (hydra) { // cabeças gêmeas: chifres longos varridos para trás, faces espinhosas
        const w = .05 + stage * .012, hot2 = kind === 'brasa', tipC = hot2 ? 0xff9a2c : 0xf4fdff, q = S(on(-.02, 1), s), hc = (x, yy, z) => tm2.set(hC).lerp(tmp.set(tipC), stage > 1 ? smooth(-.38 - L * .3, -.45 - L * .95, z) : 0); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .03, -.03)), V(.045, .13, .045), [-.8, 0, -s * .3]));
        else { h.push(smth(tube([q, X(.2, .3 + L * .12, -.22 - L * .22), X(.25, .34 + L * .26, -.4 - L * .6), X(.2, .46 + L * .5, -.48 - L * 1.02)], [w, w * .84, w * .5, .003], hc, 18, 11)), smth(tube([S(on(-.05, .45), s), X(.29, .2, -.22 - L * .2), X(.34 + L * .08, .2 + L * .1, -.3 - L * .62)], [w * .7, w * .5, .003], hc, 14, 9))); }
        for (let i = 0; i < 1 + stage; i++) { const a0 = S(on(-.08 + i * .07, -.2 - i * .18), s), d = X(.8, -.1 - i * .16, -.75).normalize(); if (hot2) h.push(...HN(a0, d, .1 + L * .2 - i * .02, .032, hC)); else h.push(blade(CRYSTAL, a0, a0.clone().addScaledVector(d, .16 + L * .28 - i * .03), .034, .034, icy)); }
      } else if (kind === 'ice') { // carneiro: chifres em espiral, sobrancelha nevada e barba de sincelos
        const R0 = .12 + L * .2, w = .055 + stage * .019, pts = []; const cx = .27, cy = .17, cz = -.08; if (!stage) h.push(HP(G_.cone, hC, S(on(-.04, .95), s).add(V(0, .03, 0)), V(.055, .1, .055), [-.4, 0, -s * .5]));
        else { for (let i = 0; i <= 7; i++) { const t = i / 7, A = 1.9 + t * (2.6 + stage * .75), rr = R0 * (1 - t * .5); pts.push(X(cx - .1 + t * (.2 + L * .22), cy + Math.sin(A) * rr, cz + Math.cos(A) * rr)); } h.push(smth(tube(pts, [w, w, w * .85, w * .6, .006], (x, yy, z) => tm2.set(0x7a9cc4).lerp(tmp.set(0xf4fdff), .5 + .5 * Math.sin(Math.atan2(yy - cy, z - cz) * 13)), 40, 12))); }
        for (let i = 0; i < 3 + stage; i++) { const A = 1.25 - i * (2.5 / (3 + stage)); h.push(blade(CRYSTAL, S(on(-.14, A, .85), s), X(.2 + Math.cos(A) * (.12 + L * .32), .04 + Math.sin(A) * (.2 + L * .4), -.24 - L * .22), .034 + stage * .006, .034 + stage * .006, icy)); }
        for (let i = 0; i < Math.min(4, 1 + stage); i++) h.push(blade(CRYSTAL, S(on(mz(.12 + i * .08), -1.0, .9), s), X(.1 - i * .015, -.2 - L * .14 + i * .02, mz(.1 + i * .08)), .022, .022, icy, V(0, 0, 1)));
      } else if (storm) { // tempestade: chifres em zigue-zague como raios, juba de lâminas e barbatana no maxilar
        const w = .05 + stage * .011, r0 = S(on(-.02, .98), s); if (!stage) h.push(HP(G_.cone, hC, r0.clone().add(V(0, .03, -.02)), V(.042, .13, .042), [-.7, 0, -s * .35]));
        else { const p1 = X(.25 + L * .05, .33 + L * .2, -.22 - L * .24), p2 = X(.17 + L * .05, .37 + L * .24, -.27 - L * .3), p3 = X(.31 + L * .1, .52 + L * .5, -.5 - L * .66), p4 = X(.24 + L * .1, .55 + L * .53, -.54 - L * .7), p5 = X(.34 + L * .14, .68 + L * .86, -.72 - L * 1), gold = (g, q) => { g.attributes.surf.array.fill(q); return g; }, P5 = [r0, p1, p2, p3, p4, p5], W = [1, .86, .78, .58, .5, .04];
          for (let i = 0; i < 5; i++) { const lt = stage > 2 && i > 2; h.push(gold(rod(P5[i], P5[i + 1], w * W[i], w * W[i + 1], lt ? 0xffae1a : 0xe8b23a), lt ? 2 : 1)); if (i < 4) h.push(gold(P(G_.ball, lt || (stage > 2 && i > 1) ? 0xffae1a : 0xe8b23a, P5[i + 1], w * W[i + 1]), stage > 2 && i > 1 ? 2 : 1)); }
          h.push(gold(blade(CRYSTAL, S(on(-.06, .42), s), X(.36 + L * .16, .22 + L * .12, -.24 - L * .46), w * .5, w * .75, 0xe8b23a), 1)); }
        for (let i = 0; i < 2 + stage; i++) h.push(blade(CRYSTAL, S(on(-.12, 1.35 - i * .36, .85), s), X(.05 + i * .07, .28 + L * .3 - i * .1, -.32 - L * .36), .022, .05, [bH, c.glow], V(0, 0, 1)));
        for (let i = 0; i < Math.min(3, 1 + stage); i++) h.push(blade(CRYSTAL, S(on(-.02 + i * .09, -.55), s), X(.27 + L * .14 - i * .03, -.12 - L * .08, -.14 - L * .22 + i * .08), .016, .042, [aH, c.glow]));
      } else if (kind === 'wind') { // falcão: penacho longo varrido pelo vento e chifres finos
        const q = S(on(-.02, .9), s); h.push(smth(tube([q, X(.2, .24 + L * .1, -.24 - L * .3), X(.22, .22 + L * .3, -.4 - L * .85)], [.035 + stage * .006, .026, .003], hC, 12, 9)));
        for (let i = 0; i < 3 + stage; i++) { const A = 1.35 - i * (2 / (3 + stage)), l = .3 + L * .75 - i * .04; h.push(blade(LEAF, S(on(-.1, A, .85), s), X(.12 + Math.cos(A) * (.12 + L * .16), .08 + Math.sin(A) * (.16 + L * .32), -.24 - l), .055, .014, i % 2 ? [aH, 0xffffff] : [bH, 0xfff6e0], V(0, 1, .3))); }
        if (stage > 1) h.push(blade(LEAF, S(on(.1, .5, 1), s), X(.3, .2, -.22), .03, .012, [bH, bH], V(0, 1, .3)));
      } else if (kind === 'tide') { // serpente do mar: leques de nadadeira, galhos de coral e bigodes
        const n = 4 + Math.min(2, stage), tips = []; for (let i = 0; i < n; i++) { const A = .75 - i * (1.7 / (n - 1)), l = .26 + L * .42; const a0 = S(on(-.06, A * .7, .85), s), e = X(.16 + Math.cos(A) * l, .05 + Math.sin(A) * l, -.16 - L * .26); tips.push(e); h.push(blade(LEAF, a0, a0.clone().lerp(e, .94), .075 + L * .04, .01, [hx(1), hx(3)], V(0, .2, 1)), smth(rod(a0, e, .013, .003, hC))); }
        if (stage) { const w = .034 + stage * .008, a0 = S(on(-.03, 1, 1), s), m1 = X(.19, .3 + L * .22, -.14 - L * .16), e = X(.26, .4 + L * .56, -.2 - L * .5); h.push(smth(tube([a0, m1, e], [w, w * .75, .008], hC, 12, 9)), ...(stage > 1 ? [smth(tube([m1, m1.clone().add(X(.1, .1 + L * .1, .03)), m1.clone().add(X(.13, .2 + L * .16, .06))], [w * .6, w * .4, .005], hC, 8, 8))] : [])); }
        h.push(smth(tube([X(.1, -.02, tip - .1), X(.2 + L * .08, -.1, tip - .02), X(.26 + L * .2, -.12 - L * .1, tip - .22), X(.3 + L * .3, -.04, tip - .42)], [.016, .012, .008, .002], hx(3), 14, 6)));
      } else if (kind === 'steel') { // touro de ferro: chifres grossos para a frente, sobrancelha de chapa e rebites
        const w = .07 + stage * .02, q = S(on(-.03, .75), s); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .03, 0)), V(.06, .12, .06), [0, 0, -s * .8]));
        else h.push(smth(tube([q, X(.32 + L * .2, .2 + L * .1, -.08), X(.42 + L * .34, .24 + L * .3, .08 + L * .18), X(.34 + L * .26, .3 + L * .52, .2 + L * .42)], [w, w * .9, w * .6, .004], (x, yy, z) => tm2.set(hC).lerp(tmp.set(gold ? 0xfff0b0 : 0xb87a3a), smooth(.08 + L * .1, .2 + L * .4, z)), 18, 12)));
        const pl = (z, A, k) => { const g = P(G_PLATE, i2 % 2 ? 0x8f96a4 : 0x5a606e, S(on(z, A, .98), s), V(.1 * k, .035, .1 * k), [0, 0, -s * (1.45 - A)], 1); i2++; return g; }; let i2 = 0; h.push(pl(.02, .95, 1.2), pl(-.12, .35, 1.1)); if (stage > 1) h.push(pl(mz(.28), .85, .8), pl(-.1, -.3, 1.1));
        for (let i = 0; i < 1 + Math.min(3, stage); i++) h.push(...HN(S(on(-.06 + i * .1, -.5), s), X(.85, -.3, -.5).normalize(), .08 + L * .12, .035, hC));
      } else if (kind === 'crystal') { // coroa de cristais em leque
        for (let i = 0; i < 3 + stage; i++) { const A = 1.45 - i * (2.3 / (3 + stage)), l = (.16 + L * .55) * (1 - (i % 2) * .3); h.push(blade(CRYSTAL, S(on(-.09, A, .8), s), X(.14 + Math.cos(A) * l, .08 + Math.sin(A) * l, -.18 - L * .3), .04 + stage * .009, .04 + stage * .009, GEMS[i % 3], V(0, 1, .2), stage > 2 && i % 3 === 0 ? 2 : 3)); }
        for (let i = 0; i < Math.min(3, stage); i++) h.push(blade(CRYSTAL, S(on(mz(.1 + i * .13), -.7, .9), s), X(.2, -.16 - L * .1, mz(.06 + i * .12)), .026, .026, GEMS[(i + 1) % 3]));
      } else if (kind === 'aurora') { // galhada delicada de luz e orelhas longas como véu
        const w = .03 + stage * .007, q = S(on(-.03, 1, 1), s); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .04, -.02)), V(.032, .12, .032), [-.4, 0, -s * .3]));
        else { const m1 = X(.2, .3 + L * .24, -.2 - L * .2), m2 = X(.3, .36 + L * .6, -.26 - L * .4), e = X(.24, .42 + L * 1.02, -.24 - L * .52), fork = (o, dx, dy, dz) => { const f = o.clone().add(X(dx, dy, dz)); h.push(smth(tube([o, o.clone().lerp(f, .5).add(V(0, .02, 0)), f], [w * .6, w * .45, .004], hC, 8, 8))); if (stage > 1) h.push(P(G_.ball, 0xffe0f4, f, .013 + stage * .004, null, 2)); }; h.push(smth(tube([q, m1, m2, e], [w, w * .85, w * .6, .005], hC, 18, 10))); fork(m1, .1, .12 + L * .12, .06); if (stage > 1) fork(m2, .14, .1 + L * .1, -.04); if (stage > 1) h.push(P(G_.ball, 0xffe0f4, e, .016 + stage * .004, null, 2)); }
        h.push(blade(LEAF, S(on(-.07, .25, .9), s), X(.34 + L * .3, .06 - L * .06, -.3 - L * .5), .07 + L * .03, .014, [hx(3), 0x9affdc], V(0, 1, .2)), blade(LEAF, S(on(-.08, -.1, .9), s), X(.24 + L * .2, -.08 - L * .1, -.28 - L * .4), .05, .012, [aH, 0xffe0f0], V(0, 1, .2)));
      } else if (kind === 'root') { // cervo de madeira: galhada que se ramifica, com folhas, e barba de musgo
        const w = .036 + stage * .012, q = S(on(-.03, 1, 1), s), wood = (x, y, z) => tm2.set(0x4a2e1a).lerp(tmp.set(gold ? 0xffcc4a : 0x9a7040), .5 + .5 * Math.sin(y * 40 + x * 20)), lf = [[0x3a6a24, 0x9ad05a], [0x6a7a20, 0xe8c040]], leaf2 = (p, dx, dy, l) => h.push(blade(LEAF, p, p.clone().add(X(dx * l, dy * l, -.3 * l)), .3 * l, .01, lf[h.length % 2], V(0, .4, 1)));
        if (!stage) h.push(HP(G_.cone, 0x7a5230, q.clone().add(V(0, .04, -.02)), V(.04, .12, .04), [-.4, 0, -s * .4]), blade(LEAF, q, q.clone().add(X(.1, .16, -.1)), .045, .01, lf[0], V(0, .4, 1)));
        else { const m1 = X(.26, .28 + L * .16, -.16 - L * .1), m2 = X(.42 + L * .12, .34 + L * .42, -.2 - L * .2), e = X(.44 + L * .2, .4 + L * .86, -.14 - L * .22); h.push(smth(tube([q, m1, m2, e], [w, w * .86, w * .6, .006], wood, 18, 10))); const tine = (o, dx, dy, dz, k) => { const f = o.clone().add(X(dx, dy, dz)); h.push(smth(tube([o, o.clone().lerp(f, .5).add(V(0, -.02, 0)), f], [w * .7 * k, w * .5 * k, .005], wood, 8, 8))); leaf2(f, .6, .7, .13 + L * .1); return f; }; tine(m1, .02, .16 + L * .2, .12 + L * .1, 1); if (stage > 1) tine(m2, .2 + L * .1, .1 + L * .12, .04, .9); if (stage > 2) tine(m2.clone().lerp(e, .5), -.14, .16 + L * .06, .05, .7); leaf2(e, .3, 1, .16 + L * .08); leaf2(m2, .9, .2, .15); if (stage > 3) h.push(P(G_.ball2, 0xd8ff8a, e, .03, null, 2)); }
        h.push(blade(LEAF, S(on(-.08, .2, .9), s), X(.32 + L * .14, .08, -.26 - L * .16), .075, .014, [hx(1), 0x8ac05a], V(0, 1, .2)));
        for (let i = 0; i < 2 + stage; i++) h.push(blade(LEAF, S(on(mz(.06 + i * .09), -1.1, .9), s), X(.09 - i * .012, -.2 - L * .2 + i * .02, mz(.02 + i * .08)), .03, .012, [0x4a6a2a, 0xa8c868], V(0, 0, 1)));
      } else if (kind === 'echo') { // morcego das montanhas: orelhas enormes em concha, com nervuras, e focinho curto
        const q = S(on(-.02, .75, .95), s), l = .36 + L * .62, w2 = .15 + L * .15, tip = X(.3 + L * .3, .14 + l, -.16 - L * .14), mid = q.clone().lerp(tip, .5).add(X(.12 + L * .08, .02, .02)); h.push(blade(LEAF, q.clone().add(V(0, -.05, 0)), tip, w2, .03, [hx(0), hx(1)], V(s * .35, .1, 1)), blade(LEAF, q.clone().add(V(0, 0, .03)), q.clone().lerp(tip, .9).add(V(0, 0, .035)), w2 * .66, .02, [hx(3), 0xffd8c8], V(s * .35, .1, 1)));
        for (const u of [-.5, 0, .5]) h.push(smth(tube([q.clone().add(V(0, 0, .05)), mid.clone().add(X(u * w2 * .7 - .1, 0, .05)), tip.clone().lerp(q, .16).add(V(0, 0, .05))], [.014, .01, .003], hx(3), 9, 6)));
        if (stage) h.push(smth(tube([S(on(-.1, 1.1, 1), s), X(.13, .3 + L * .16, -.24), X(.1, .34 + L * .38, -.36 - L * .2)], [.03 + stage * .006, .022 + stage * .004, .004], hC, 12, 9))); for (let i = 0; i < 3 + stage; i++) h.push(blade(LEAF, S(on(mz(-.06), -.5 - i * .16, .9), s), X(.26 + L * .06 - i * .02, -.12 - i * .05, -.22 - L * .12 - i * .02), .05, .012, [0xffffff, hx(0)], V(0, 1, .2)));
      } else if (kind === 'mirror') { // espelhos redondos em leque atrás da cabeça, com aro de ouro, e chifres finos em lira
        const w = .028 + stage * .006, q = S(on(-.03, 1, 1), s); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .04, -.02)), V(.03, .11, .03), [-.4, 0, -s * .3])); else h.push(smth(tube([q, X(.24, .28 + L * .2, -.14 - L * .1), X(.34 + L * .1, .36 + L * .46, -.22 - L * .16), X(.26 + L * .06, .42 + L * .74, -.2 - L * .1)], [w, w * .85, w * .6, .004], hC, 18, 10)));
        const n = 2 + stage; for (let i = 0; i < n; i++) { const A = 1.3 - i * (2 / Math.max(1, n - 1)), l = .24 + L * .38, r = (.06 + L * .085) * (i % 2 ? .8 : 1), c0 = X(.1 + Math.cos(A) * l, .1 + Math.sin(A) * l, -.2 - L * .2), a0 = S(on(-.1, A * .8, .85), s); h.push(smth(rod(a0, c0, .012, .008, hC)), P(G_.cyl, 0xf4f8ff, c0, V(r, .016, r), [Math.PI / 2 - .25, 0, -s * .3], 1), P(new THREE.TorusGeometry(r, .009 + L * .006, 7, 24), hC, c0.clone().add(V(0, 0, .006)), 1, [-.25, -s * .1, 0], 1)); }
        h.push(P(G_.octa, 0xbfeaff, X(0, .2 + L * .02, mz(.06)), V(.03, .05, .02), null, stage > 1 ? 2 : 3));
      } else if (kind === 'sun') { // leão de luz: juba de raios em volta da cabeça e topete aceso
        const n = 5 + stage, st = stage > 2 ? 2 : 3; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const A = 1.52 - (i + j * .5) * (2.75 / n), l = (.24 + L * .5) * (j ? .72 : 1) * (i % 2 ? .86 : 1); h.push(blade(LEAF, S(on(-.06 - j * .05, Math.max(-1.2, A * .85), .82), s), X(.06 + Math.cos(A) * l, .05 + Math.sin(A) * l, -.14 - L * (j ? .06 : .16)), .05 + L * .035, .016, j ? [hx(1), 0xffb030] : [hx(0), 0xfff0a0], V(0, .1, 1), j ? 3 : st)); }
        const q = S(on(.02, .95), s), w = .034 + stage * .008; h.push(stage ? smth(tube([q, X(.2, .27 + L * .14, .02), X(.28 + L * .1, .34 + L * .4, .02 + L * .04)], [w, w * .7, .004], hC, 12, 9)) : HP(G_.cone, hC, q.clone().add(V(0, .03, 0)), V(.034, .1, .034), [0, 0, -s * .3]));
        if (stage) h.push(P(G_.ball2, 0xffe070, X(0, .2, mz(.08)), V(.028 + L * .012, .036 + L * .016, .018), null, 2));
      } else if (kind === 'magma') { // cágado de lava: chifres grossos de basalto, rachados, com brasa na ponta, e queixo de pedra
        const q = S(on(-.02, .95, 1), s), w = .06 + stage * .017, e = X(.36 + L * .22, .2 + L * .34, .1 + L * .2), rk = (x, y, z) => tm2.set(0x120c10).lerp(tmp.set(0x5a4442), .5 + .5 * Math.sin(y * 34 + z * 26)); if (!stage) h.push(HP(G_.cone, hC, q.clone().add(V(0, .04, 0)), V(.05, .12, .05), [0, 0, -s * .6]));
        else { h.push(smth(tube([q, X(.27, .22 + L * .06, -.06), X(.4 + L * .18, .22 + L * .12, .0), e], [w, w * .92, w * .66, .014], rk, 16, 9)), P(G_.ball2, 0xffa030, e, V(.03 + L * .02, .045 + L * .03, .03 + L * .02), null, 2)); for (const u of [.4, .7]) h.push(P(new THREE.TorusGeometry(w * (1.02 - u * .3), .008, 5, 14), 0xff6a1e, q.clone().lerp(X(.4 + L * .18, .22 + L * .12, 0), u + .08), null, [0, 1.2 * s, 0], 2)); }
        for (let i = 0; i < 2 + stage; i++) h.push(smth(P(G_.rock, rk, S(on(mz(.02 + i * .1), -.85, 1), s), V(.05 + L * .025, .07 + L * .05, .05), [0, i * 2, s * .3])));
      } else if (kind === 'sand') { // lagarto de gola: leque aberto em volta do pescoço, preso por varetas
        const n = 6, R0 = .3 + L * .52, tips = []; for (let i = 0; i <= n; i++) { const A = 1.62 - i * (2.5 / n), a0 = S(on(-.1, Math.max(-1.2, A * .85), .8), s), e = X(Math.cos(A) * R0 + .06, .06 + Math.sin(A) * R0, -.2 - L * .16); tips.push(e); h.push(smth(rod(a0, e, .016, .005, hC))); if (i) h.push(blade(LEAF, a0.clone().lerp(tips[i - 1], .06), a0.clone().lerp(tips[i - 1].clone().lerp(e, .5), .98), R0 * .27, .012, [hx(1), i % 2 ? hx(3) : 0xffc860], V(0, .1, 1))); }
        const q = S(on(.02, .85), s), w = .032 + stage * .008; h.push(stage ? smth(tube([q, X(.2, .26 + L * .16, -.02), X(.22, .34 + L * .4, .06 + L * .06)], [w, w * .7, .004], hC, 10, 9)) : HP(G_.cone, hC, q.clone().add(V(0, .03, 0)), V(.03, .09, .03), [0, 0, -s * .3]));
        for (let i = 0; i < 1 + stage; i++) h.push(...HN(S(on(mz(.1 + i * .1), -.55), s), X(.8, -.2, -.4).normalize(), .05 + L * .06, .022, hC));
      } else if (night) { // antenas longas e penachos laterais
        const w = .02 + stage * .003; h.push(smth(tube([S(on(tip - .2, .1), s), X(.24, .02, tip - .08), X(.34 + L * .3, -.06, .25), X(.38 + L * .5, .04 + L * .1, -.15 - L * .3)], [w, w * .8, w * .5, .004], bH, 16, 7))); if (stage > 1) h.push(P(G_.ball, gC, X(.38 + L * .5, .04 + L * .1, -.15 - L * .3), .02 + stage * .005, null, 2));
        for (let i = 0; i < Math.min(3, stage); i++) h.push(P(G_.ball, gC, S(on(.13 - i * .07, .86 + i * .06, 1), s), .012 + stage * .002, null, 2));
      }
    }
    if (night) { // crista de lua crescente
      const R = .12 + L * .32, w = .02 + stage * .009, pts = []; for (let i = 0; i <= 10; i++) { const A = -.5 + i / 10 * 4.14; pts.push(V(Math.cos(A) * R, .2 + R * .78 + Math.sin(A + Math.PI) * R * 1, -.12 - L * .1)); } h.push((stage > 2 ? lit : smth)(tube(pts, [.002, w * .7, w * 1.25, w * .7, .002], stage > 2 ? 0xc8b0ff : hC, 30, 9)));
    }
    if ((kind === 'fire' || kind === 'queen') && stage > 2) h.push(...HN(on(tip - .13, Math.PI / 2), V(0, .8, .3).normalize(), .08 + stage * .035, .036, hC, V(0, .4, -.6)));
    if (kind === 'fire' && stage > 1) for (let i = 0; i < 3; i++) h.push(blade(LEAF, on(.12 - i * .1, Math.PI / 2, .9), V(0, .34 + L * .22 + i * .03, -.06 - i * .14 - L * .12), .022, .055, flame, V(0, 1, .5), stage > 3 ? 2 : 3));
    if (stage > 3 && !night && !beak) h.push(P(G_.octa, gC, on(.2, Math.PI / 2, 1.03), V(.042, .03, .07), [.2, 0, 0], 2)); // joia na testa
    const hd = new THREE.Group(); hd.scale.setScalar(F('head')); hd.add(mesh(merge(h), skin));
    // mandíbula calculada a partir do próprio crânio
    const jaw = new THREE.Group(), jz = beak ? .62 : 1, jC = (s, z) => { tmp.copy(a).lerp(y, smooth(-.1, -.6, s) * .8); if (beak) tmp.lerp(tm2.set(0x3a3440), smooth(.12, .2, z)); return tmp; }; jaw.position.set(0, -.05, .1);
    const jk = [-.18, -.04, .1, .28, .46, .58, .66, .69].map((z, i) => { const zz = mz(z * (z > .1 ? tip / (.76 * sn + .22 * (1 - sn)) : 1)) * (z > .1 ? 1 : 1), q = at(Math.min(tip - .01, zz)), w = [.5, .84, .88, .88, .86, .8, .5, .02][i]; return [(zz - .1) * (z > .1 ? jz + (1 - jz) * .3 : 1), Math.max(-.07, q[1] - q[3] * .8) + .02, Math.max(.004, q[2] * w), Math.max(.004, q[3] * [.3, .42, .42, .42, .42, .4, .3, .05][i])]; });
    const J = [loft(jk, jC, 26, 18, 5, 5)], jt = jk[5][0], nj = beak ? 0 : Math.max(1, F('teeth') - 1);
    J.push(smth(tube([V(0, jk[2][1] + .02, .02), V(0, jk[3][1] + .035, jt * .5), V(0, jk[5][1] + .04, jt * .95)], [.055, .045, .008], 0xe0455c, 8, 10)));
    if (kind === 'poison') for (const s of [-1, 1]) J.push(smth(tube([V(0, -.03, jt * .8), V(0, -.035, jt + .1), V(s * .05, -.03, jt + .2)], [.012, .01, .002], 0xff4f8a, 6, 6))); // língua bifurcada
    if (!night || stage > 1) for (const s of [-1, 1]) for (let i = 0; i < nj; i++) { const f = .35 + i / nj * .55, q = at(mz(.1 + f * .55)); J.push(HP(G_.cone, 0xfff2d8, V(q[2] * .7 * s, jk[3][1] + q[3] * .42, jt * f), V(.012, .045 + stage * .008, .012))); }
    jaw.add(mesh(merge(J), skin)); hd.add(jaw); const mouth = new THREE.Object3D(); mouth.position.set(0, -.04, tip - .03); hd.add(mouth); return { hd, jaw, mouth };
  };
  // ---- pescoços (um ou dois) ----
  for (const side of twin ? [-1, 1] : [0]) {
    const P0 = side < 0 ? PL : side > 0 ? PR : PAL, x0 = side * .27, neck = [], hk = side ? (side > 0 ? 'ice' : 'fire') : type; let q = body;
    for (let i = 0; i < NN; i++) { const g = new THREE.Bone(); g.position.copy(i ? V(0, 0, len) : V(x0, NY, .62)); q.add(g); q = g; neck.push(g); g.add(mesh(merge(crest(hk, 0, NH[i] * B.nh[i] * (twin ? .84 : 1) - .03, len * .4, .82 - i * .05)), skin)); }
    const H = buildHead(P0, twin ? (side < 0 ? 'brasa' : 'geada') : hk); H.hd.position.set(0, 0, len); q.add(H.hd);
    if (twin) { const g = loft([[.02, .04, .1, .12], [.3, .08, .3, .36], [.58, .14, .28, .33], ...neckKeys.map(k => [k[0], k[1], k[2] * .9, k[3] * .9])], hide(P0), 46, 22, 7, 2.6); g.translate(x0, 0, 0); skinned(g, [body, ...neck], z => [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)]); }

    heads.push({ neck, ...H, side });
  }
  if (twin) skinned(loft([...trunk.slice(0, 9), [.56, .08, .58 * bulk, .42], [.78, .1, .36, .26], [.88, .1, .01, .01]], hide(null), 70, 34, 9, 2.6), [body, ...tb], z => [z > -.55 ? -1 : (-.7 - z) / TS, k => k < 0 ? 0 : 1 + Math.min(NT - 1, k)]);
  else skinned(loft([...trunk, ...neckKeys], hide(null), 104, 28, 9, 2.6), [body, ...heads[0].neck, ...tb], z => z > 0 ? [(z - .62) / len, k => k < 0 ? 0 : 1 + Math.min(NN - 1, k)] : [(-.7 - z) / TS, k => k < 0 ? 0 : 1 + NN + Math.min(NT - 1, k)]);

  // ---- pernas, garras, placas ----
  const claws = type === 'steel', paws = [], t = [], cl = (.7 + stage * .16) * (claws ? 1.55 : 1), [sp, th, hz, front] = B.legs, G = -(B.H - .08), clawC = type === 'night' ? 0xc8c0e8 : stage > 3 && type === 'fire' ? c.glow : type === 'thunder' ? 0x3a3440 : hornC;
  for (const s of [-1, 1]) {
    const X = (x, y, z) => V(x * s, y, z), kb = (.86 + stage * .07) * th, clw = twin ? (s > 0 ? 0xdff6ff : 0x33201f) : clawC, feet = [];
    { const x = girth(hz, 0) * .74, y0 = lift(hz), w = .55 + .45 * Math.min(1, girth(hz, 1) / .45);
      t.push(fl(P(G_.ball2, legC, X(x, y0 - .1, hz), V(.2 * kb * w + .02, .36 * w * (front ? 1 : 1.15), .37 * kb * w), [.35, 0, 0]), 5), tube([X(x + .02, y0 - .02, hz - .04), X(x + .17 * sp, G * .42 + y0 * .5, hz + .2), X(x + .16 * sp, G * .72, hz - .15), X(x + .15 * sp, G, hz - .05)], [.24 * kb * w, .17 * kb * w, .085 * th ** .5, .085 * th ** .5], legC, 18, 14)); feet.push([x + .15 * sp, hz - .05, front ? 1.05 : 1.45]); }
    if (front) { const z = .46, x = girth(z, 0) * .72, y0 = lift(z), w = .55 + .45 * Math.min(1, girth(z, 1) / .5), pt = claws ? [] : t; if (claws) paws.push({ s, L: pt, at: V(x * s, y0 + .06, z) });
      pt.push(fl(P(G_.ball2, legC, X(x, y0 + .02, z), V(.17 * kb * w + .02, .27 * w, .24 * kb * w), [-.3, 0, 0]), 4), tube([X(x, y0 + .06, z + .01), X(x + .16 * sp, G * .37 + y0 * .5, z - .1), X(x + .13 * sp, G * .78, z + .12), X(x + .12 * sp, G, z + .16)], [.19 * kb * w, .125 * kb * w, .076 * th ** .5, .078 * th ** .5], legC, 18, 14)); feet.push([x + .12 * sp, z + .16, 1, pt]); }
    for (const [x, z, q, o = t] of feet) for (const k of front ? [-1, 0, 1] : [-1, 0, 1, 2]) { // dedos (o do trovão tem esporão de águia)
      const bk = k === 2, dx = bk ? 0 : k * .13 * th ** .5, dz = bk ? -.2 : .27 * q - Math.abs(k) * .04, e = V(s * x + dx, G - .035, z + dz), w = th ** .5;
      o.push(tube([V(s * x, G, z - .02), V(s * x + dx * .6, G + .03, z + dz * .5), e], [.08 * w, .064 * w, .038 * w], legC, 6, 9), smth(tube([e.clone().add(V(0, .01, bk ? .02 : -.02)), e.clone().add(V(k * .012, .035, (bk ? -.06 : .07) * cl)), e.clone().add(V(k * .02, -.025, (bk ? -.12 : .15) * cl * (front ? 1 : 1.25)))], [.036 * w, .027 * w, .002], clw, 6, 8)));
    }
    const kd = twin ? kindOf(s) : type; // ombros no feitio da espécie
    if (stage > 1) { const sy = lift(.42), sx = girth(.42, 0);
      if (kd === 'fire' && !twin) for (let i = 0; i < stage; i++) t.push(...HN(X(sx * .82, sy + .3 - i * .12, .44 - i * .1), X(.8, .5 - i * .15, -.45).normalize(), .16 + stage * .07 - i * .03, .058, hornC));
      if (kd === 'ice' && !twin) for (let i = 0; i < 2 + stage; i++) t.push(blade(CRYSTAL, X(sx * (.7 + .08 * (i % 2)), sy + .34 - (i % 3) * .1, .5 - i * .13), X(sx * .9 + .12 + stage * .05, sy + .5 + stage * .06 - (i % 3) * .14, .42 - i * .16), .06, .06, icy));
      if (type === 'thunder') for (let i = 0; i < 2 + stage; i++) t.push(blade(CRYSTAL, X(sx * .8, sy + .32 - i * .11, .46 - i * .08), X(sx * 1.05 + .1 + stage * .04, sy + .5 + stage * .05 - i * .16, .16 - i * .1 - stage * .05), .03, .06, [hx(1), c.glow]));
      if (type === 'poison') for (let i = 0; i < 1 + stage; i++) t.push(...HN(X(sx * .85, sy + .26 - i * .12, .42 - i * .12), X(.9, .45 - i * .12, -.5).normalize(), .14 + stage * .05 - i * .02, .045, hornC));
      if (type === 'steel') { for (let i = 0; i < 3; i++) t.push(P(G_PLATE, i % 2 ? 0x5a606e : 0x8f96a4, X(sx * (.8 + i * .06), sy + .36 - i * .17, .46 - i * .02), V(.27 + stage * .02, .09, .25), [0, 0, -s * (.6 + i * .3)], 1)); for (let i = 0; i < stage - 1; i++) t.push(...HN(X(sx * .9, sy + .42 - i * .1, .56 - i * .16), X(.9, .6, -.1).normalize(), .14 + stage * .03, .05, hornC)); }
      if (type === 'crystal') for (let i = 0; i < 3 + stage; i++) t.push(blade(CRYSTAL, X(sx * .72, sy + .3 - (i % 3) * .12, .5 - i * .15), X(sx * 1.05 + .16 + stage * .05, sy + .56 + stage * .06 - (i % 3) * .2, .44 - i * .17), .075, .075, GEMS[i % 3]));
      if (type === 'wind') for (let i = 0; i < 3 + stage; i++) t.push(blade(LEAF, X(sx * .75, sy + .28 - i * .09, .48 - i * .04), X(sx * 1.12 + .06, sy + .14 - i * .12, .04 - i * .05), .07, .014, [hx(0), 0xffffff], V(s, .4, 0)));
      if (type === 'tide') for (let i = 0; i < 1 + stage; i++) t.push(blade(LEAF, X(sx * .82, sy + .16 - i * .1, .46 - i * .16), X(sx * 1.15 + .12, sy + .22 - i * .14, .1 - i * .2), .09, .012, [hx(1), hx(3)], V(0, 1, .3)));
      if (type === 'mirror') for (let i = 0; i < 1 + Math.min(3, stage); i++) { const q = X(sx * (.86 + i * .03), sy + .26 - i * .15, .46 - i * .12), r = .13 + stage * .012 - i * .016; t.push(P(G_.cyl, 0xf4f8ff, q, V(r, .03, r), [0, 0, -s * (.7 + i * .3)], 1), P(new THREE.TorusGeometry(r, .016, 7, 24).rotateX(Math.PI / 2), hornC, q, 1, [0, 0, -s * (.7 + i * .3)], 1)); }
      if (type === 'sun') for (let i = 0; i < 4 + stage; i++) t.push(blade(LEAF, X(sx * .74, sy + .32 - i * .1, .48 - i * .05), X(sx * 1.1 + .12, sy + .42 - i * .15, .18 - i * .06), .065, .016, i % 2 ? [hx(1), 0xffc040] : [hx(0), 0xfff0a0], V(s, .5, 0), i % 2 || stage < 3 ? 3 : 2));
      if (type === 'magma') for (let i = 0; i < 5 + stage; i++) { const q = X(sx * (.66 + (i % 3) * .12), sy + .3 - (i % 3) * .16, .46 - i * .12); t.push(smth(P(G_.rock, i % 2 ? 0x2a1e22 : 0x4a383a, q, V(.12 + stage * .015, .1 + stage * .012, .12), [i, i * 2, i]))); if (stage > 1 && i % 2 === 0) t.push(P(G_.ball2, 0xff7a20, q.clone().add(X(.03, -.06, .05)), V(.035, .02, .05), null, 2)); }
      if (type === 'root') for (let i = 0; i < 4 + stage * 2; i++) { const q = X(sx * (.7 + (i % 3) * .1), sy + .36 - (i % 3) * .13, .5 - i * .1); t.push(blade(LEAF, q, q.clone().add(X(.16 + stage * .03, .14 - (i % 3) * .08, -.12)), .06 + stage * .006, .012, [[0x3a6a24, 0x9ad05a], [0x5a7a20, 0xd8c84a], [0x2c6a34, 0x7ad070]][i % 3], X(1, .6, 0))); }
      if (type === 'aurora') for (let i = 0; i < 2 + stage; i++) t.push(P(G_.ball, i % 2 ? 0xa8ffe0 : 0xffe0f4, X(girth(.4 - i * .17, 0) * .95, lift(.4 - i * .17) + .1, .4 - i * .17), .012 + stage * .004, null, 2));
      if (type === 'night') for (let i = 0; i < 3 + stage; i++) t.push(P(G_.ball, c.glow, X(girth(.36 - i * .17, 0) * .93, lift(0) + .1, .36 - i * .17), .012 + stage * .004, null, 2)); }
  }

  if ((type === 'fire' || type === 'queen') && stage > 2) for (let i = 0; i < 4; i++) t.push(P(G_PLATE, type === 'queen' ? 0xffe08a : stage > 3 ? 0xffb24a : 0x9a5a3a, V(0, lift(.5) + .1 - i * .15, .78 - i * .075), V(.25 - i * .025, .06, .12), [1.3 + i * .22, 0, 0], 1));
  if (twin) { // duas fileiras no dorso: chamas de um lado, cristais do outro
for (let i = 0; i < 6; i++) { const z = .42 - i * .2, h = 1 - Math.abs(i - 2) * .06; crest('fire', -.13, back(z) - .04, z, h, t); crest('ice', .13, back(z) - .04, z, h * .8, t); }
  } else for (let i = 0; i < 6; i++) { const z = .42 - i * .2; crest(type, 0, back(z) - .02, z, 1.05 - Math.abs(i - 2) * .06, t); }
  body.add(mesh(merge(t), skin));
  for (const p of paws) { p.g = new THREE.Group(); p.g.position.copy(p.at); p.g.add(mesh(merge(p.L).translate(-p.at.x, -p.at.y, -p.at.z), skin)); body.add(p.g); } // patas soltas: o de Ferro golpeia com elas
  if (gold) { const r = NW[1] * B.nw[1] * 1.12, y = NH[1] * B.nh[1] * 1.12; heads.forEach(H => H.neck[1].add(mesh(merge([P(new THREE.TorusGeometry(1, .16, 10, 34), 0xffd45a, V(0, 0, len * .4), V(r, y, .3), null, 1), P(G_.octa, SKIN[type].glow, V(0, -y * 1.12, len * .42), V(.05, .075, .04), null, 2)]), skin))); }
  if (type === 'aurora') { const v = new THREE.Mesh(VEILG, VEILM); v.position.y = 1.15; v.scale.setScalar(.75 + stage * .12); v.renderOrder = 4; root.add(v); }

  // ---- ponta da cauda ----
  const ts = .7 + stage * .16, W3 = hx(3), W4 = hx(4), tipOf = (kind, x) => kind === 'fire' || kind === 'queen' ? [-2, -1, 0, 1, 2].map(k => blade(LEAF, V(x, 0, -.1), V(x + k * .13 * ts, (.16 - Math.abs(k) * .05) * ts, (-.62 + Math.abs(k) * .13) * ts), .075 * ts, .03 * ts, kind === 'queen' ? [0xd0a040, 0xfff0c0] : flame, V(0, 1, 0), stage > 2 && kind === 'fire' && !k ? 2 : 3))
    : kind === 'ice' ? [P(G_.ball2, 0x9fd4f0, V(x, 0, -.16), .11 * ts, null, 3), ...Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, u = k / 9 * 1.7 - .7, q = Math.sqrt(Math.max(0, 1 - u * u)); return blade(CRYSTAL, V(x, 0, -.16), V(x + Math.cos(a) * q * .3 * ts, Math.sin(a) * q * .3 * ts, -.16 - u * .34 * ts), .055 * ts, .055 * ts, icy); })] 
    : kind === 'wind' ? Array.from({ length: 7 }, (_, i) => { const k = i - 3; return blade(LEAF, V(k * .02, 0, -.06), V(k * .17 * ts, .02, (-.86 + Math.abs(k) * .09) * ts), .085 * ts, .012, [hx(1), i % 2 ? 0xffffff : 0xf4e6c8], V(0, 1, 0)); })
    : kind === 'tide' ? [-1, 1].flatMap(s => [blade(LEAF, V(0, 0, -.06), V(s * .5 * ts, .04, -.52 * ts), .15 * ts, .014, [hx(1), hx(3)], V(0, 1, 0)), blade(LEAF, V(0, 0, -.08), V(s * .2 * ts, .02, -.62 * ts), .1 * ts, .012, [hx(1), hx(3)], V(0, 1, 0))])
    : kind === 'steel' ? [P(G_.ball2, 0x4a4e5a, V(0, 0, -.2 * ts), .17 * ts, null, 1), P(new THREE.TorusGeometry(.165 * ts, .025, 8, 24), 0xc08a3a, V(0, 0, -.2 * ts), 1, null, 1), ...Array.from({ length: 10 }, (_, k) => { const a = k * 2.4, u = k / 9 * 1.8 - .9, q = Math.sqrt(1 - u * u), d = V(Math.cos(a) * q, Math.sin(a) * q, -u); return blade(CRYSTAL, V(0, 0, -.2 * ts).addScaledVector(d, .12 * ts), V(0, 0, -.2 * ts).addScaledVector(d, .31 * ts), .045 * ts, .045 * ts, [0x30333c, 0xc8ccd6], V(.1, 1, .2), 1); })]
    : kind === 'crystal' ? Array.from({ length: 10 }, (_, k) => { const a = k * 2.4, u = k / 10 * 1.6 - .6, q = Math.sqrt(Math.max(0, 1 - u * u)); return blade(CRYSTAL, V(0, 0, -.12), V(Math.cos(a) * q * .36 * ts, Math.sin(a) * q * .36 * ts, -.16 - (.12 + Math.max(0, u)) * .5 * ts), .07 * ts, .07 * ts, GEMS[k % 3], V(0, 1, .1), stage > 2 && k % 3 === 0 ? 2 : 3); })
    : kind === 'aurora' ? [-1, 0, 1].map(k => blade(LEAF, V(k * .02, 0, -.04), V(k * .3 * ts, .1 * ts, (-1.1 + Math.abs(k) * .22) * ts), .085 * ts, .012, [hx(3), k ? 0x9affdc : 0xffe4f4], V(0, 1, 0), k || stage < 2 ? 3 : 2))
    : kind === 'root' ? [...Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, l = .5 + (k % 3) * .14; return blade(LEAF, V(0, 0, -.05 - k * .02), V(Math.cos(a) * .26 * ts, Math.sin(a) * .22 * ts, -l * ts - .08), .09 * ts, .012, [[0x3a6a24, 0x9ad05a], [0x5a7a20, 0xd8c84a], [0x2c6a34, 0x7ad070]][k % 3], V(Math.cos(a), Math.sin(a), .2)); }), P(G_.ball2, stage > 2 ? 0xd8ff8a : 0xd87a3a, V(0, 0, -.2 * ts), .07 * ts, null, stage > 2 ? 2 : 3)]
    : kind === 'echo' ? [-1, 0, 1].flatMap(s => [blade(LEAF, V(0, 0, 0), V(s * .24 * ts, .04 * ts, (-.5 + Math.abs(s) * .1) * ts), .1 * ts, .014, [hx(1), hx(3)], V(0, 1, 0)), smth(tube([V(0, .01, 0), V(s * .1 * ts, .04 * ts, -.24 * ts), V(s * .24 * ts, .05 * ts, (-.5 + Math.abs(s) * .1) * ts)], [.022 * ts, .014 * ts, .004], hornC, 8, 6))])
    : kind === 'mirror' ? [-2, -1, 0, 1, 2].flatMap(k => { const e = V(k * .19 * ts, .02, (-.56 + Math.abs(k) * .07) * ts), r = (.12 - Math.abs(k) * .012) * ts; return [smth(rod(V(k * .02, 0, -.03), e, .018 * ts, .01 * ts, hornC)), P(G_.cyl, 0xf4f8ff, e, V(r, .016, r), [.25, 0, 0], 1), P(new THREE.TorusGeometry(r, .013 * ts, 7, 24).rotateX(Math.PI / 2), hornC, e, 1, [.25, 0, 0], 1)]; })
    : kind === 'sun' ? [P(G_.ball2, 0xffd040, V(0, 0, -.24 * ts), .12 * ts, null, stage > 1 ? 2 : 3), ...Array.from({ length: 12 }, (_, k) => { const a = k / 12 * 6.283, l = k % 2 ? .28 : .38; return blade(LEAF, V(Math.cos(a) * .1 * ts, 0, (-.24 + Math.sin(a) * .1) * ts), V(Math.cos(a) * l * ts, .02, (-.24 + Math.sin(a) * l) * ts), .055 * ts, .016, k % 2 ? [hx(1), 0xffb030] : [hx(0), 0xfff0a0], V(0, 1, 0), stage > 2 ? 2 : 3); })]
    : kind === 'magma' ? [smth(P(G_.rock, (x, y) => C3(0x1a1216).lerp(C3(0x5a4644), .5 + .5 * Math.sin(y * 24 + x * 18)), V(0, 0, -.16 * ts), V(.2 * ts, .19 * ts, .22 * ts))), ...Array.from({ length: 7 }, (_, k) => { const a = k * .9; return P(G_.cone, k % 2 ? 0x2a1e22 : 0x4a383a, V(Math.cos(a) * .17 * ts, Math.sin(a) * .17 * ts, (-.12 - (k % 3) * .06) * ts), V(.055 * ts, .16 * ts, .055 * ts), [0, 0, a - 1.57]); }), P(new THREE.TorusGeometry(.17 * ts, .014 * ts, 6, 24), 0xff7a20, V(0, 0, -.15 * ts), 1, [.2, .3, 0], 2)]
    : kind === 'sand' ? [...Array.from({ length: 5 + stage }, (_, k) => P(G_.ball2, k % 2 ? 0xe8d0a0 : 0xa8703c, V(0, .012 * k * ts, (-.05 - k * .085) * ts), V((.105 - k * .008) * ts, (.095 - k * .008) * ts, .055 * ts), null, 3)), blade(LEAF, V(0, .01, (-.05 - (4 + stage) * .085) * ts), V(0, .1 * ts, (-.42 - stage * .09) * ts), .04 * ts, .03 * ts, [0xa8703c, 0xffe0a0], V(0, 1, 0))]
    : [];
  tail[NT - 1].add(mesh(merge(twin ? [...tipOf('fire', -.09), ...tipOf('ice', .13)] : type === 'poison' ? [ // maça de espinhos curvos com gotas de toxina
      ...[0, 1, 2].flatMap(i => [-1, 1].flatMap(q => HN(V(q * .03, .01, -.02 - i * .12 * ts), V(q, .25, -.7).normalize(), (.24 - i * .02) * ts, .042 * ts, hornC, V(0, .1, -.8)))), smth(tube([V(0, 0, -.1), V(0, .03 * ts, -.42 * ts), V(0, .2 * ts, -.78 * ts)], [.075 * ts, .05 * ts, .002], hornC, 12, 10)), ...(stage > 1 ? [-1, 0, 1].map(q => P(G_.ball2, c.glow, V(q * .06 * ts, .04, -.14 - Math.abs(q) * .05), .035 * ts, null, 2)) : [])]
    : type === 'thunder' ? (stage ? [0, -1, 1] : [0]).flatMap(k => { const q = k ? .72 : 1, p = [V(k * .02, .01, -.04), V(k * .2 * ts + .07 * ts, .02, -.36 * ts * q), V(k * .2 * ts - .05 * ts, .02, -.4 * ts * q), V(k * .36 * ts + .05 * ts, .03, -1.02 * ts * q)]; return [blade(CRYSTAL, p[0], p[1], .075 * ts * q, .03, [hx(1), c.glow]), (stage > 1 ? lit : smth)(blade(CRYSTAL, p[2].clone().add(V(0, 0, .08 * ts)), p[3], .07 * ts * q, .025, 0xffae1a))]; })
    : type === 'night' ? [(() => { const R = .2 * ts, pts = []; for (let i = 0; i <= 10; i++) { const A = -2.2 + i / 10 * 4.4; pts.push(V(Math.sin(A) * R, 0, -.1 - R + Math.cos(A) * R * 1)); } return (stage > 1 ? lit : smth)(tube(pts, [.002, .03 * ts, .05 * ts, .03 * ts, .002], stage > 1 ? c.glow : W3, 28, 9)); })(), P(G_.ball2, stage > 1 ? 0xd8c8ff : W3, V(0, 0, -.12 - .2 * ts), .055 * ts, null, stage > 1 ? 2 : 3)]
    : tipOf(type, 0)), skin));

  // ---- asas ----
  const wings = [], web = (fa, fb, dir, A, B2, notch) => { // membrana abaulada entre dois dedos
    const n = 14, m = 16, pos = [], uv = [], col = [], idx = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = i / n, q = Math.sin(Math.PI * s), t = j / m * (1 - notch * Math.pow(q, .8)), a = fa.getPoint(t), b = fb.getPoint(t); a.lerp(b, s); a.y += q * Math.sin(Math.PI * Math.min(1, j / m)) * .1 - q * .03; pos.push(a.x, a.y, a.z); uv.push(s * 1.6 + dir, t * 2); tmp.copy(B2).lerp(A, .25 + .75 * smooth(0, .55, t) * (.55 + .45 * q)).toArray(col, col.length); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('surf', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const [ws, wk0, wy, wz] = B.wing;
  for (const [dz, dy, wk, rear] of type === 'thunder' ? [[0, 0, 1, 0], [-.5, -.16, .7, 1]] : [[0, 0, 1, 0]]) for (const s of [-1, 1]) { // o do trovão tem quatro asas
    const style = ws, Q = s < 0 ? PL : PR, WA = Q[3], WB = Q[4], ah = Q[0].getHex(), bh = Q[1].getHex(), X = (x, y, z) => V(x * s, y, z), inner = new THREE.Group(), outer = new THREE.Group(), O = V(0, 0, 0), W = X(1.05, .1, .3), sh = V(0, 0, .1), k = F('wing') * wk * wk0;
    inner.position.set(girth(wz, 0) * .62 * s, wy + dy + B.lift * .75, wz + dz); inner.scale.setScalar(k); const arm = [sh, X(.5, .02, .02), W], plume = style === 'crystal' || style === 'feather';
    if (plume) {
      const ice = style === 'crystal', geo = ice ? CRYSTAL : LEAF, IN = [tube(arm, ice ? [.15, .1, .09] : [.12, .08, .065], ah, 12, 12)], OUT = [P(G_.ball2, ah, O, ice ? .1 : .078), tube([O, X(.5, .03, .02), X(.95, .01, -.12)], [.075, .055, .02], ah, 10, 10)], n = ice ? 7 : 11, col = i => ice ? icy : [WB.getHex(), i % 3 ? WA.getHex() : c.glow], ac = new THREE.CatmullRomCurve3(arm);
      for (let i = 0; i < n; i++) { const u = i / (n - 1), A = .16 + u * 1.42, L2 = (ice ? 1.42 : 1.75) * (1 - u * .42), b = X(.9 * (1 - u) + .02, .015 - i * .003, -.09 * (1 - u)); OUT.push(blade(geo, b, b.clone().add(X(Math.cos(A) * L2, -.03, -Math.sin(A) * L2)), ice ? .14 : .135, ice ? .032 : .012, col(i))); if (i % 2 === 0) OUT.push(blade(geo, b.clone().add(V(0, .035, .02)), b.clone().add(X(Math.cos(A) * L2 * .5, .03, -Math.sin(A) * L2 * .5)), ice ? .09 : .1, ice ? .04 : .014, ice ? icy : [bh, WB.getHex()])); }
      const m = ice ? 5 : 8; for (let i = 0; i < m; i++) { const u = i / (m - 1), b = ac.getPoint(.12 + u * .85), l = (ice ? .72 : .85) + u * .16; IN.push(blade(geo, b, b.clone().add(X(.1 + u * .02, -.04, -l)), ice ? .14 : .135, ice ? .032 : .012, col(i))); if (i % 2 === 0) IN.push(blade(geo, b.clone().add(V(0, .05, .02)), b.clone().add(X(.06, .02, -l * .52)), .1, .02, ice ? icy : [bh, WB.getHex()])); }
      if (ice) IN.push(...[.35, .65, .95].map(u => { const b = ac.getPoint(u); return blade(CRYSTAL, b, b.clone().add(V(0, .2 + stage * .04, .06)), .05, .05, icy); }));
      inner.add(mesh(merge(IN), skin)); outer.add(mesh(merge(OUT), skin));
    } else {
      const rag = style === 'rag', man = style === 'manta', fing = (a, b, bx, bz) => new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, .5).add(X(bx, .1, bz)), b), T1 = man ? X(1, -.02, -1.35) : X(.95, 0, -1), notch = man ? .02 : rag ? .3 : type === 'thunder' ? .34 : .16 + stage * .035;
      const EP = man ? [[2.05, -.04, -.95], [1.5, -.05, -1.5], [.75, -.05, -1.72]] : rag ? [[1.7, .04, -.2], [1.55, -.02, -.95], [.9, -.03, -1.45]] : [[1.95, .02, -.3], [1.6, -.02, -1], [.85, -.03, -1.38]];
      const inA = fing(W, T1, .12, .02), inB = fing(sh, X(.05, -.05, man ? -1.15 : -.8), .1, 0), FG = [fing(O, X(...EP[0]), man ? .32 : .1, man ? .42 : .2), fing(O, X(...EP[1]), .18, .12), fing(O, X(...EP[2]), .16, .02), fing(O, T1.clone().sub(W), .12, .02)];
      const bk = man ? .6 : rag ? .9 : 1, bone = (f, r) => fl(tube([0, .33, .66, 1].map(q => f.getPoint(q)), [r * bk, r * .7 * bk, r * .45 * bk, .006], bh, 12, 8), 1), claw = (f, r) => stage > 1 && !man ? HN(f.getPoint(.97), f.getPoint(1).sub(f.getPoint(.9)).normalize(), .06 + stage * .035, r, stage > 3 ? c.glow : hornC) : [];
      inner.add(mesh(web(inA, inB, 5, WA, WB, notch * (rag ? .6 : 1)), M.wing), mesh(merge([tube(arm, [.12 * bk + .02, .075 * bk + .01, .07 * bk], ah, 12, 12), bone(inA, .04), ...claw(inA, .025)]), skin));
      outer.add(mesh(merge([web(FG[0], FG[1], 0, WA, WB, notch), web(FG[1], FG[2], 1.7, WA, WB, notch), web(FG[2], FG[3], 3.4, WA, WB, notch)]), M.wing), mesh(merge([P(G_.ball, ah, O, .075 * bk + .005), bone(FG[0], .062), bone(FG[1], .048), bone(FG[2], .044), ...FG.slice(0, 3).flatMap(f => claw(f, .022)), ...(man ? [] : HN(O, V(0, .5, 1).normalize(), .12 + stage * .06, .034 + stage * .006, twin ? (s < 0 ? 0x33201f : 0xb8dcf0) : hornC))]), skin));
    }
    outer.position.copy(W); inner.add(outer); body.add(inner); wings.push({ inner, outer, s, rear });
  }
  if (B.semAsas) for (const w of wings) body.remove(w.inner); funde(root, [skin, M.wing]); body.position.y = B.H;
  const rest = B.rest, trest = B.tr, low = type === 'night', snake = type === 'poison' ? 1.4 : low ? 1.5 : 1, op = heads.map(() => 0); let any = 0;
  const R = {
    swipe: 0, side: 1, bite: 0, lunge: 0, shake: 0, /* mordida: boca aberta, pescoço esticado, sacudida */ root, wings, heads, mouths: heads.map(h => h.mouth), mouth: heads[0].mouth,
    // breath 0..1 = boca aberta; pitch = quanto a cabeça abaixa; fly 0..1 = voando; hd = qual cabeça sopra (-1 = todas)
    animate(time, breath, pitch, fly = 0, hd = -1) {
      any += (breath - any) * .25; const f = Math.sin(time * 1.7); body.position.y = B.H + f * .015;
      heads.forEach((H, n) => {
        const on = hd < 0 || hd === n; op[n] += ((on ? breath : 0) - op[n]) * .25; const o = op[n], T = time + n * 1.9;
        H.neck.forEach((g, i) => { g.rotation.x = rest[i] * (1 - fly * .72) + Math.sin(T * 1.7) * .03 + (i > 2 ? pitch * .4 : 0) + o * [.25, .15, 0, -.1, -.1][i] + R.lunge * [.6, .32, .04, -.22, -.34][i]; g.rotation.y = Math.sin(T * .9 + i * .5) * .05 * snake * (1 - o) + R.shake * .17 + H.side * [.5, .2, -.08, -.22, -.2][i] * (1 - o * .35); });
        H.hd.rotation.x = .1 + pitch * .3 - o * .15; H.jaw.rotation.x = .05 + o * .6 + R.bite * .95 + (n ? .04 * Math.max(0, Math.sin(T * .7)) : 0);
      });
      tail.forEach((g, i) => { g.rotation.y = Math.sin(time * 1.3 - i * .5) * .14 * snake + .05; g.rotation.x = trest[i] * (1 - fly * .8); });
      for (const p of paws) { const q = p.s === R.side ? R.swipe : R.swipe * .35; p.g.rotation.set(-q * 1.7, 0, p.s * Math.max(0, q) * .25); }
      const open = any;
      for (const w of wings) {
        const lag = w.rear * 1.1, fl = Math.sin(time * 10 - lag), fl2 = Math.sin(time * 10 - .9 - lag), up = w.rear ? .22 : low ? .2 : .62;
        w.inner.rotation.z = w.s * (up + f * .1 + open * .3); w.outer.rotation.z = -w.s * ((low ? .22 : .45) - f * .12 - open * .3); w.outer.rotation.y = w.s * (.3 - open * .25); w.inner.rotation.y = w.rear ? w.s * .35 : 0;
        if (fly) { const mx = (a, b) => a + (b - a) * fly; w.inner.rotation.z = mx(w.inner.rotation.z, w.s * (.18 + fl * .72)); w.outer.rotation.z = mx(w.outer.rotation.z, w.s * fl2 * .5); w.outer.rotation.y = mx(w.outer.rotation.y, 0); }
      }
    },
  }; return R;
}
