// Ofertas da campanha (carrossel turbinado). Fonte única: a página /ofertas e a
// função pedido-oferta usam ESTE arquivo. Mudou preço ou acabou? Altere só aqui.
// pix = total no Pix | parcela = valor de cada uma das 10x | vendido: true tira de venda
(function (raiz, lista) {
  if (typeof module !== 'undefined' && module.exports) module.exports = lista;
  else raiz.OFERTAS = lista;
})(typeof self !== 'undefined' ? self : this, [
  { id: 'mesa-fibra-6-cadeiras', amb: 'piscina', nome: 'Jogo de mesa com 6 cadeiras + 2 espreguiçadeiras', material: 'Alumínio com fibra sintética', extra: 'Mesa lateral de brinde', pix: 5700, parcela: 634, pronta: false },
  { id: 'mesa-espreguicadeiras-promo', amb: 'piscina', nome: 'Jogo de mesa + 2 espreguiçadeiras com braço amadeirado', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 5300, parcela: 590, pronta: false },
  { id: 'mesa-sling-espreguicadeiras', amb: 'piscina', nome: 'Combo jogo de mesa + espreguiçadeiras em tela sling', material: 'Alumínio e tela sling', extra: '', pix: 6236, parcela: 720, pronta: false },
  { id: 'mesa-corda-espreguicadeiras', amb: 'piscina', nome: 'Combo jogo de mesa com cadeiras trançadas + 2 espreguiçadeiras', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 9000, parcela: 1000, pronta: false },
  { id: 'mesa-8-cadeiras-banquetas', amb: 'gourmet', nome: 'Combo jogo de mesa com 8 cadeiras + 4 banquetas', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 6372, parcela: 780, pronta: false },
  { id: 'mesa-madeira-sling', amb: 'gourmet', nome: 'Jogo de mesa para área gourmet', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 7275, parcela: 810, pronta: false },
  { id: 'sofa-corda-nautica', amb: 'sofa', nome: 'Jogo de sofá completo em corda náutica', material: 'Alumínio, corda náutica e tecido linho externo', extra: '', pix: 8900, parcela: 989, pronta: true },
  { id: 'sofa-corda-verde', amb: 'sofa', nome: 'Jogo de sofá com poltronas e mesa de centro', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 14850, parcela: 1650, pronta: false },
  { id: 'mega-combo', amb: 'completo', nome: 'Mega combo: sofá, mesa gourmet, mesa redonda e espreguiçadeiras', material: 'Direto da fábrica, os 4 ambientes da foto do anúncio', extra: '', pix: 15112, parcela: 1777, pronta: false },
]);
