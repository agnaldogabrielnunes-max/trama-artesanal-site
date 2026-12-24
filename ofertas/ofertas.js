// Ofertas da campanha (carrossel turbinado). Fonte única: a página /ofertas e a
// função pedido-oferta usam ESTE arquivo. Mudou preço ou acabou? Altere só aqui.
// pix = total no Pix | parcela = valor de cada parcela | vezes = número de parcelas (10 se não informar)
// vendido: true tira de venda | fotos = quantas fotos há em /ofertas/banners (id.jpg, id-2.jpg...)
// Banner da página: /ofertas/banners/ID.jpg (4:5). Foto limpa do catálogo da Meta: /ofertas/img/ID.jpg
(function (raiz, lista) {
  if (typeof module !== 'undefined' && module.exports) module.exports = lista;
  else raiz.OFERTAS = lista;
})(typeof self !== 'undefined' ? self : this, [
  { id: 'mesa-fibra-6-cadeiras', amb: 'piscina', nome: 'Jogo de mesa com 6 cadeiras + 2 espreguiçadeiras', material: 'Alumínio com fibra sintética', extra: 'Mesa lateral de brinde', pix: 5700, parcela: 634, pronta: false },
  { id: 'mesa-espreguicadeiras-promo', amb: 'piscina', nome: 'Jogo de mesa + 2 espreguiçadeiras com braço amadeirado', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 5000, parcela: 1059.8, vezes: 5, pronta: false },
  { id: 'mesa-sling-espreguicadeiras', amb: 'piscina', nome: 'Combo jogo de mesa + espreguiçadeiras em tela sling', material: 'Alumínio e tela sling', extra: '', pix: 6236, parcela: 720, pronta: false },
  { id: 'ombrelone-lateral', amb: 'piscina', nome: 'Ombrelone lateral 4,10 m', material: '4,10 m de cobertura e 2,80 m de altura total', extra: 'Verde musgo ou cinza-escuro', pix: 3125, parcela: 350, unidade: true, prazo: 'Prazo de entrega confirmado no atendimento', fotos: 3, pronta: false },
  { id: 'mesa-8-cadeiras-banquetas', amb: 'gourmet', nome: 'Combo jogo de mesa com 8 cadeiras + 4 banquetas', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 6372, parcela: 780, pronta: false },
  { id: 'mesa-madeira-sling', amb: 'gourmet', nome: 'Jogo de mesa para área gourmet', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 7275, parcela: 810, pronta: false },
  { id: 'mesa-corda-nautica', amb: 'gourmet', nome: 'Jogo de mesa com cadeiras em corda náutica', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 7990, parcela: 1677.8, vezes: 5, pronta: false },
  { id: 'mesa-redonda-trancada', amb: 'gourmet', nome: 'Jogo de mesa redonda com cadeiras trançadas', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 4500, parcela: 530, pronta: false },
  { id: 'sofa-corda-nautica', amb: 'sofa', nome: 'Jogo de sofá completo em corda náutica', material: 'Alumínio, corda náutica e tecido linho externo', extra: '', pix: 8900, parcela: 989, pronta: true },
  { id: 'sofa-3-lugares-poltronas', amb: 'sofa', nome: 'Jogo de sofá de 3 lugares + 2 poltronas + 2 mesas de centro', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 10000, parcela: 1250, pronta: false },
  { id: 'sofa-corda-verde', amb: 'sofa', nome: 'Jogo de sofá com poltronas e mesa de centro', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 14850, parcela: 1650, pronta: false },
  { id: 'mesa-corda-espreguicadeiras', amb: 'piscina', nome: 'Combo jogo de mesa com cadeiras trançadas + 2 espreguiçadeiras', material: 'Conjunto igual ao da foto do anúncio', extra: '', pix: 9000, parcela: 1000, pronta: false },
  { id: 'mega-combo', amb: 'completo', nome: 'Mega combo: sofá, mesa gourmet, mesa redonda e espreguiçadeiras', material: 'Direto da fábrica, os 4 ambientes da foto do anúncio', extra: '', pix: 15112, parcela: 1777, pronta: false },
]);
