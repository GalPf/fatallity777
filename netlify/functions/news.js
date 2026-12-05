// Netlify Function -> /.netlify/functions/news?q=futebol&lang=pt
// (use so se hospedar na Netlify; na Vercel use api/news.js)
exports.handler = async (event) => {
  const key = process.env.CURRENTS_API_KEY;
  const p = event.queryStringParameters || {};
  const q = String(p.q || 'futebol').slice(0, 60);
  const lang = /^[a-z]{2}$/.test(p.lang || '') ? p.lang : 'pt';
  if (!key) return { statusCode: 500, body: JSON.stringify({ erro: 'CURRENTS_API_KEY nao configurada' }) };
  try {
    const r = await fetch('https://api.currentsapi.services/v1/search?' +
      new URLSearchParams({ keywords: q, language: lang, page_size: '30', apiKey: key }));
    const d = await r.json();
    const noticias = (d.news || []).map(n => ({
      id: n.id, titulo: n.title, resumo: n.description, url: n.url,
      imagem: n.image && n.image !== 'None' ? n.image : null, fonte: n.author || '', data: n.published
    }));
    return { statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
      body: JSON.stringify({ noticias }) };
  } catch (e) { return { statusCode: 500, body: JSON.stringify({ erro: 'Erro ao buscar noticias' }) }; }
};
