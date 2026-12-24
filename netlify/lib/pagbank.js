// Consulta o PagBank e resume o pedido, sem dados pessoais.
const base = () => (process.env.PAGBANK_AMBIENTE === 'producao' ? 'https://api.pagseguro.com' : 'https://sandbox.api.pagseguro.com');

function resumoStatus(cobrancas) {
  const st = (cobrancas || []).map(c => String(c.status || '').toUpperCase());
  if (st.includes('PAID')) return 'PAID';
  if (st.length && st.every(s => s === 'DECLINED')) return 'DECLINED';
  if (st.length && st.every(s => s === 'CANCELED')) return 'CANCELED';
  return st[0] || 'WAITING';
}

// id: ORDE_... (pedido) ou CHEC_... (link de pagamento)
async function consultar(id) {
  const caminho = /^ORDE_[\w-]+$/.test(id) ? '/orders/' : /^CHEC_[\w-]+$/.test(id) ? '/checkouts/' : null;
  if (!caminho) return null;
  const r = await fetch(base() + caminho + encodeURIComponent(id), { headers: { Authorization: `Bearer ${process.env.PAGBANK_TOKEN}` } });
  if (!r.ok) throw Object.assign(new Error(`PagBank ${r.status}`), { http: r.status });
  const d = await r.json();
  const itens = (d.items || []).reduce((s, i) => s + (i.unit_amount || 0) * (i.quantity || 1), 0);
  const cobr = d.charges || [];
  const paga = cobr.find(c => c.status === 'PAID') || cobr[0];
  const qr = (d.qr_codes || [])[0];
  const total = (paga && paga.amount && paga.amount.value) || (qr && qr.amount && qr.amount.value) || itens;
  const mp = paga && paga.payment_method;
  return {
    referencia: d.reference_id, status: caminho === '/orders/' ? resumoStatus(cobr) : 'WAITING', total: total / 100,
    forma: mp ? (mp.type === 'PIX' ? 'PIX' : `CARTAO ${mp.installments || 1}x`) : null,
  };
}
module.exports = { consultar };
