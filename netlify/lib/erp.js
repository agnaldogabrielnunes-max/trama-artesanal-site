// netlify/lib/erp.js
//
// Liga o checkout do site ao ERP (Supabase, função "site-pedidos").
// Autorizado pelo Agnaldo em 24/12/2026: em vez da senha SITE_PEDIDOS_SEGREDO, a função
// do banco só aceita um pedido, e só marca como pago, depois de conferir o status verdadeiro em
// https://tramaartesanal.com.br/.netlify/functions/status-pedido, que consulta o PagBank.

const URL_ERP = 'https://qgunpfgdsqqgfkimvwhg.supabase.co/functions/v1/site-pedidos';

async function erp(corpo) {
  const resp = await fetch(URL_ERP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(`site-pedidos falhou (${resp.status}): ${dados.erro || ''}`);
  return dados;
}

// Grava o pedido como "pendente" (dados.pagbank_order_id obrigatório, menos nas reservas do robô).
const registrarPedido = dados => erp({ acao: 'registrar', p: dados });

// Atualiza o status consultando o PagBank pelo id do pedido (ORDE_...). Pago entra no painel e no financeiro.
const atualizarPagamento = idPagbank => erp({ acao: 'atualizar', id: idPagbank }).then(d => d.status);

// Reserva do robô que virou pedido: sai da lista de pendentes.
const baixarReserva = (reserva, referencia) => erp({ acao: 'baixar', reserva, referencia });

module.exports = { registrarPedido, atualizarPagamento, baixarReserva };
