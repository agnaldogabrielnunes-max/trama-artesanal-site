// netlify/functions/pedido-oferta.js
//
// Checkout da página /ofertas e do robô de vendas (Tina).
//   acao "frete"    -> { uf, frete, totalPix, totalCartao }
//   acao "reservar" -> o robô grava o interesse no ERP (pedido pendente) para a equipe acompanhar
//   acao "pagar"    -> PIX: QR Code + copia e cola | CARTAO: link de pagamento do PagBank (até 10x)
// O preço sai sempre de ofertas/ofertas.js, nunca do navegador.

const crypto = require('crypto');
const OFERTAS = require('../../ofertas/ofertas.js');
const { freteOferta } = require('../lib/frete-oferta.js');
const { registrarPedido, baixarReserva } = require('../lib/erp.js');

const SITE = 'https://tramaartesanal.com.br';
const api = () => (process.env.PAGBANK_AMBIENTE === 'producao' ? 'https://api.pagseguro.com' : 'https://sandbox.api.pagseguro.com');
const json = (statusCode, corpo) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
const dig = v => String(v || '').replace(/\D/g, '');
const txt = (v, n) => String(v || '').trim().slice(0, n);
const cent = v => Math.round(v * 100);
const novaRef = p => `${p}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;

function cpfValido(cpf) {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) return false;
  const dv = n => {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(cpf[i]) * (n + 1 - i);
    return ((s * 10) % 11) % 10;
  };
  return dv(9) === Number(cpf[9]) && dv(10) === Number(cpf[10]);
}

async function pagbank(caminho, corpo) {
  const r = await fetch(api() + caminho, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.PAGBANK_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('PagBank recusou', caminho, r.status, JSON.stringify(dados));
    return null;
  }
  return dados;
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return json(405, { erro: 'Método não permitido.' });
  let p;
  try { p = JSON.parse(event.body) || {}; } catch (e) { return json(400, { erro: 'JSON inválido.' }); }

  const oferta = OFERTAS.find(o => o.id === p.oferta);
  if (!oferta) return json(400, { erro: 'Oferta não encontrada.' });
  if (oferta.vendido) return json(409, { erro: 'Esta oferta acabou. Fale com a gente no WhatsApp para ver uma opção parecida.' });

  const end = p.endereco || {};
  const cep = dig(end.cep);
  const cartao = p.metodo === 'CARTAO';
  const vezes = oferta.vezes || 10;
  const precoCartao = Math.round(oferta.parcela * vezes * 100) / 100;
  const f = freteOferta(cep, cartao ? precoCartao : oferta.pix);
  if (f.erro) return json(400, { erro: f.erro });
  if (p.acao === 'frete') {
    const fPix = freteOferta(cep, oferta.pix).frete;
    const fCartao = freteOferta(cep, precoCartao).frete;
    return json(200, { uf: f.uf, fretePix: fPix, freteCartao: fCartao, totalPix: oferta.pix + fPix, totalCartao: precoCartao + fCartao });
  }

  const preco = cartao ? precoCartao : oferta.pix;
  const total = preco + f.frete;
  const cli = p.cliente || {};
  const nome = txt(cli.nome, 80);
  const tel = dig(cli.telefone);
  if (nome.length < 2) return json(400, { erro: 'Informe o seu nome.' });
  if (tel.length < 10 || tel.length > 11) return json(400, { erro: 'Informe o WhatsApp com DDD.' });

  const registro = {
    cliente_nome: nome, cliente_telefone: tel, cliente_cep: cep,
    itens: [{ sku: `OFERTA:${oferta.id}`, nome: `${oferta.nome} (oferta /ofertas)`, quantidade: 1, preco }],
    valor_total: total, valor_frete: f.frete, valor_desconto: 0,
    afiliado_ref: txt(p.ref, 30).toLowerCase().replace(/[^a-z0-9]/g, '') || null,
  };

  if (p.acao === 'reservar') {
    const ref = novaRef('ROBO');
    try {
      await registrarPedido({ ...registro, referencia_externa: ref, cliente_endereco: { uf: f.uf },
        forma_pagamento: `${cartao ? `CARTAO ${vezes}x` : 'PIX'} (robô, aguardando pagamento)`, pagbank_status: 'WAITING' });
    } catch (e) {
      console.error('ERP: reserva do robô falhou', e.message);
      return json(424, { erro: 'Não consegui anotar o pedido agora.' });
    }
    return json(200, { reserva: ref });
  }

  if (p.acao !== 'pagar') return json(400, { erro: 'Ação inválida.' });

  const cpf = dig(cli.cpf);
  const email = txt(cli.email, 120);
  if (!cpfValido(cpf)) return json(400, { erro: 'CPF inválido. Confira o número.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json(400, { erro: 'E-mail inválido.' });
  for (const c of ['rua', 'numero', 'bairro', 'cidade']) if (!txt(end[c], 100)) return json(400, { erro: 'Complete o endereço de entrega.' });
  if (nome.split(/\s+/).length < 2) return json(400, { erro: 'Informe nome e sobrenome.' });
  if (!process.env.PAGBANK_TOKEN) return json(500, { erro: 'Pagamento indisponível agora. Fale com a gente no WhatsApp.' });

  const ref = novaRef('TRAMA');
  const webhook = `${process.env.URL || SITE}/.netlify/functions/webhook-pagbank`;
  const endereco = {
    street: txt(end.rua, 100), number: txt(end.numero, 20), complement: txt(end.complemento, 40) || 'S/N',
    locality: txt(end.bairro, 60), city: txt(end.cidade, 90), region_code: f.uf, country: 'BRA', postal_code: cep,
  };
  const fone = { country: '55', area: tel.slice(0, 2), number: tel.slice(2), type: 'MOBILE' };
  const itens = [{ reference_id: oferta.id, name: oferta.nome.slice(0, 64), quantity: 1, unit_amount: cent(preco) }];
  if (f.frete > 0) itens.push({ reference_id: 'frete', name: 'Frete', quantity: 1, unit_amount: cent(f.frete) });

  // Se o PagBank falhar, o pedido fica anotado no painel para a equipe mandar o link ao cliente.
  const falhou = async erro => {
    let anotado = /^ROBO-/.test(String(p.reserva || ''));
    if (!anotado) {
      try {
        await registrarPedido({ ...registro, referencia_externa: novaRef('ROBO'), cliente_email: email, cliente_endereco: { ...end, uf: f.uf },
          forma_pagamento: `${cartao ? `CARTAO ${vezes}x` : 'PIX'} (PagBank falhou, enviar link)`, pagbank_status: 'WAITING' });
        anotado = true;
      } catch (e) { console.error('ERP: pedido com falha no PagBank não foi anotado', e.message); }
    }
    return json(424, { erro: erro + (anotado ? ' Seu pedido já está anotado com a nossa equipe.' : ''), whatsapp: true });
  };

  let saida, idPagbank;
  try {
    if (!cartao) {
      const d = await pagbank('/orders', {
        reference_id: ref, customer: { name: nome, email, tax_id: cpf, phones: [fone] }, items: itens,
        shipping: { address: endereco }, qr_codes: [{ amount: { value: cent(total) } }], notification_urls: [webhook],
      });
      const qr = d && d.qr_codes && d.qr_codes[0];
      if (!qr) return falhou('O Pix não abriu agora.');
      const img = (qr.links || []).find(l => l.media === 'image/png');
      idPagbank = d.id;
      saida = { metodo: 'PIX', copiaCola: qr.text, qr: img ? img.href : null };
    } else {
      const d = await pagbank('/checkouts', {
        reference_id: ref, customer_modifiable: true, customer: { name: nome, email, tax_id: cpf, phone: { country: '+55', area: fone.area, number: fone.number } },
        items: itens, payment_methods: [{ type: 'CREDIT_CARD' }],
        payment_methods_configs: [{ type: 'CREDIT_CARD', config_options: [
          { option: 'INSTALLMENTS_LIMIT', value: String(vezes) }, { option: 'INTEREST_FREE_INSTALLMENTS', value: String(vezes) }] }],
        redirect_url: `${SITE}/ofertas/?pago=1`, return_url: `${SITE}/ofertas/`, payment_notification_urls: [webhook],
      });
      const link = d && (d.links || []).find(l => l.rel === 'PAY');
      if (!link) return falhou('O link do cartão não abriu agora.');
      idPagbank = d.id;
      saida = { metodo: 'CARTAO', link: link.href };
    }
  } catch (e) {
    console.error('PagBank fora do ar', e.message);
    return falhou('Não consegui falar com o PagBank agora.');
  }

  try {
    await registrarPedido({ ...registro, referencia_externa: ref, pagbank_order_id: idPagbank, cliente_email: email, cliente_cpf: cpf,
      cliente_endereco: { cep, rua: endereco.street, numero: endereco.number, complemento: endereco.complement, bairro: endereco.locality, cidade: endereco.city, uf: f.uf },
      forma_pagamento: cartao ? `CARTAO ${vezes}x` : 'PIX', pagbank_status: 'WAITING' });
    // A reserva do robô virou pedido de verdade: baixa a reserva para não duplicar no painel.
    if (/^ROBO-\d{13}-[0-9a-f]{8}$/.test(String(p.reserva || ''))) await baixarReserva(p.reserva, ref);
  } catch (e) {
    console.error('ERP: falha ao registrar pedido da oferta', ref, e.message);
  }
  return json(200, { ...saida, pedido: ref, total, frete: f.frete });
};
