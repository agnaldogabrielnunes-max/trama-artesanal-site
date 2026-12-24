// Status de um pedido no PagBank (sem dados pessoais). Usado pelo ERP para confirmar pagamentos.
const { consultar } = require('../lib/pagbank.js');
const json = (statusCode, b) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'CDN-Cache-Control': 'no-store', 'Cloudflare-CDN-Cache-Control': 'no-store' }, body: JSON.stringify(b) });
exports.handler = async event => {
  try {
    const r = await consultar(String((event.queryStringParameters || {}).id || ''));
    return r ? json(200, r) : json(400, { erro: 'id inválido' });
  } catch (e) {
    console.error('status-pedido', e.message);
    // 404: pedido não existe; 424: PagBank não autorizou ou está fora do ar
    return e.http === 404 ? json(404, { erro: 'pedido não existe' }) : json(424, { erro: 'não confirmado', pagbank: e.http || 0 });
  }
};
