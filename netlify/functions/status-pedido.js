// Status de um pedido no PagBank (sem dados pessoais). Usado pelo ERP para confirmar pagamentos.
const { consultar } = require('../lib/pagbank.js');
const json = (statusCode, b) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(b) });
exports.handler = async event => {
  try {
    const r = await consultar(String((event.queryStringParameters || {}).id || ''));
    return r ? json(200, r) : json(400, { erro: 'id inválido' });
  } catch (e) { return json(502, { erro: 'não confirmado' }); }
};
