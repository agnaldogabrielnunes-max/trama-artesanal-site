// netlify/functions/webhook-pagbank.js
//
// O PagBank chama esta URL automaticamente quando o status de um pedido
// muda (ex: pagamento aprovado, recusado, Pix pago).
//
// Não confiamos no corpo da notificação: pegamos só o id do pedido e
// consultamos o status verdadeiro na API do PagBank (com o nosso token).
// Depois atualizamos o ERP — quando o pedido fica pago, ele aparece no
// painel (Vendas / Fluxo do pedido) e entra no Financeiro.

const { atualizarPagamento } = require('../lib/erp.js');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Método não permitido.' };
  }

  let notificacao;
  try {
    notificacao = JSON.parse(event.body);
  } catch (e) {
    console.error('Webhook PagBank: corpo inválido', event.body);
    return { statusCode: 400, body: 'JSON inválido.' };
  }

  const pedidoId = notificacao && notificacao.id;
  if (!pedidoId || !/^ORDE_/.test(pedidoId)) {
    console.log('Webhook PagBank ignorado (sem id de pedido):', JSON.stringify(notificacao));
    return { statusCode: 200, body: JSON.stringify({ recebido: true, ignorado: true }) };
  }

  try {
    const resultado = await atualizarPagamento(pedidoId);
    console.log(`Webhook PagBank: ${pedidoId} -> ERP: ${resultado}`);
    return { statusCode: 200, body: JSON.stringify({ recebido: true, status: resultado }) };
  } catch (erro) {
    // Respondendo erro, o PagBank tenta de novo mais tarde.
    console.error('Webhook PagBank: falha ao atualizar o ERP', pedidoId, erro.message);
    return { statusCode: 500, body: JSON.stringify({ erro: 'Falha ao processar notificação.' }) };
  }
};
