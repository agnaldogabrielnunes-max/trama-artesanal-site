// Catálogo da Loja do Instagram/Facebook (Meta) — https://tramaartesanal.com.br/ofertas/catalogo.xml
// Mesma fonte da página de ofertas. O preço é o do cartão (vale para todos);
// o preço do Pix vai na descrição, porque depende da forma de pagamento.
const OFERTAS = require('../../ofertas/ofertas.js');
const SITE = 'https://tramaartesanal.com.br';
const xml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

exports.handler = async () => {
  const itens = OFERTAS.map(o => `<item>
<g:id>${xml(o.id)}</g:id>
<g:title>${xml(o.nome)}</g:title>
<g:description>${xml([o.material, o.extra, `${brl(o.pix)} no Pix ou ${o.vezes || 10}x de ${brl(o.parcela)} no cartão`, o.unidade ? 'Preço por unidade' : 'Preço do conjunto completo', o.prazo || (o.pronta ? 'Pronta entrega' : 'Fabricado sob encomenda'), 'Frete grátis para Sul e Sudeste', 'Foto ilustrativa'].filter(Boolean).join('. ') + '.')}</g:description>
<g:link>${xml(`${SITE}/ofertas/?o=${o.id}`)}</g:link>
<g:image_link>${xml(`${SITE}/ofertas/img/${o.id}.jpg`)}</g:image_link>
<g:price>${(o.parcela * (o.vezes || 10)).toFixed(2)} BRL</g:price>
<g:availability>${o.vendido ? 'out of stock' : 'in stock'}</g:availability>
<g:condition>new</g:condition>
<g:brand>Trama Artesanal</g:brand>
<g:google_product_category>Furniture &gt; Outdoor Furniture</g:google_product_category>
</item>`).join('\n');
  return { statusCode: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' },
    body: `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Trama Artesanal: ofertas</title><link>${SITE}/ofertas/</link><description>Conjuntos para área externa</description>\n${itens}\n</channel></rss>` };
};
