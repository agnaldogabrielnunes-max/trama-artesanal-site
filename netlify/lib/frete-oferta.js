// Frete das ofertas: grátis no Sul e Sudeste (como no anúncio). Nas demais regiões,
// o menor valor entre a regra geral do site e 10% da compra (regra do anúncio).
const { calcularFrete } = require('../functions/frete.js');
const SUL_SUDESTE = ['PR', 'SC', 'RS', 'SP', 'RJ', 'MG', 'ES'];

function freteOferta(cep, valor) {
  const r = calcularFrete(cep, valor);
  if (r.erro) return { erro: r.erro };
  const frete = SUL_SUDESTE.includes(r.uf) ? 0 : Math.min(r.frete, Math.round(valor * 10) / 100);
  return { uf: r.uf, frete };
}
module.exports = { freteOferta };
