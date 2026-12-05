// Aba "Ultimas Noticias": busca /api/news (ou a function da Netlify) e atualiza sozinha.
(function () {
  const ENDPOINT = location.hostname.endsWith('netlify.app')
    ? '/.netlify/functions/news' : '/api/news';
  const INTERVALO = 5 * 60 * 1000;
  const alvo = () => document.getElementById('noticias-lista');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const seguro = u => /^https?:\/\//i.test(u || '') ? u : '';

  function ha(dataStr) {
    const t = new Date(dataStr).getTime(); if (!t) return '';
    const m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return 'há ' + m + ' min';
    if (m < 1440) return 'há ' + Math.round(m / 60) + ' h';
    return 'há ' + Math.round(m / 1440) + ' d';
  }

  function render(lista) {
    const el = alvo(); if (!el) return;
    if (!lista.length) { el.innerHTML = '<p class="nt-vazio">Nenhuma notícia agora. Tente de novo em instantes.</p>'; return; }
    el.innerHTML = lista.map((n, i) => {
      const img = seguro(n.imagem);
      return '<a class="nt-card' + (i === 0 ? ' nt-destaque' : '') + '" href="' + esc(seguro(n.url)) +
        '" target="_blank" rel="noopener noreferrer">' +
        '<div class="nt-img"' + (img ? ' style="background-image:url(\'' + esc(img) + '\')"' : '') + '></div>' +
        '<div class="nt-corpo"><span class="nt-meta">' + esc(n.fonte || 'Futebol') + ' · ' + esc(ha(n.data)) + '</span>' +
        '<h3>' + esc(n.titulo) + '</h3><p>' + esc((n.resumo || '').slice(0, 160)) + '</p></div></a>';
    }).join('');
  }

  async function carregar() {
    const el = alvo(); if (!el) return;
    try {
      const r = await fetch(ENDPOINT + '?q=futebol&lang=pt');
      if (!r.ok) throw 0;
      render((await r.json()).noticias || []);
      const s = document.getElementById('noticias-status');
      if (s) s.textContent = 'Atualizado às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      el.innerHTML = '<p class="nt-vazio">Não foi possível carregar as notícias agora.</p>';
    }
  }

  window.carregarNoticias = carregar;
  document.addEventListener('DOMContentLoaded', () => { carregar(); setInterval(carregar, INTERVALO); });

  // Logo / "FUT SG SPORTS" voltam para a aba Jogadores
  window.irParaInicio = function () {
    const btn = [...document.querySelectorAll('nav button, nav a, [role=tab], .tab, .aba')]
      .find(b => /jogadores/i.test(b.textContent));
    if (btn) btn.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-home]')) { e.preventDefault(); window.irParaInicio(); }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('.logo, .brand, .marca, [data-home]')) { e.preventDefault(); window.irParaInicio(); }
  });
})();
