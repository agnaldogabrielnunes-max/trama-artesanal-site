// Saúde do pagamento: diz se o PagBank aceita a chave do site. Não mostra a chave nem cria cobrança.
exports.handler = async () => {
  const teste = async host => {
    try { return (await fetch(`https://${host}/public-keys/card`, { headers: { Authorization: `Bearer ${process.env.PAGBANK_TOKEN}` } })).status; } catch (e) { return 0; }
  };
  const [producao, sandbox] = await Promise.all([teste('api.pagseguro.com'), teste('sandbox.api.pagseguro.com')]);
  const ambiente = process.env.PAGBANK_AMBIENTE === 'producao' ? 'producao' : 'sandbox';
  // 401/403 = chave recusada; qualquer outra resposta = chave reconhecida
  return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'CDN-Cache-Control': 'no-store', 'Cloudflare-CDN-Cache-Control': 'no-store' },
    body: JSON.stringify({ ambiente, chaveCadastrada: !!process.env.PAGBANK_TOKEN, producao, sandbox }) };
};
