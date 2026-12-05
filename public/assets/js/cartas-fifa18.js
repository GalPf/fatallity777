// criarCarta({nome, overall, pos, tipo, pais, nasceu, clube, foto, stats, skills, pernaFraca})
//  tipo: ouro|prata|bronze|roxa|copa-azul|copa-vermelha|verde|azulpetroleo|especial
//  pais/nasceu: codigo ISO (ex.: 'br'); clube: id de CLUBES (ex.: 'fla'); foto: data:image/... ou caminho local
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const iso = c => /^[a-z]{2}(-[a-z]{3})?$/.test(c || '') ? c : '';
  const lum = h => { const n = parseInt(h.replace('#', '').padEnd(6, h.replace('#','')[0] || '0'), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11); };

  function escudo(c) {
    if (!c) return '';
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    const txt = lum(c[3]) > 150 ? '#111' : '#fff';
    return '<svg class="cr-escudo" viewBox="0 0 60 66" aria-label="' + esc(c[1]) + '"><defs><linearGradient id="' + id +
      '" x1="0" x2="1"><stop offset=".5" stop-color="' + esc(c[3]) + '"/><stop offset=".5" stop-color="' + esc(c[4]) + '"/></linearGradient></defs>' +
      '<path d="M3 3h54v33c0 14-12 22-27 27C15 58 3 50 3 36z" fill="url(#' + id + ')" stroke="rgba(0,0,0,.55)" stroke-width="2"/>' +
      '<text x="30" y="38" text-anchor="middle" font-size="15" font-weight="700" fill="' + txt + '" stroke="' + (txt === '#fff' ? '#000' : '#fff') +
      '" stroke-width=".6" paint-order="stroke">' + esc(c[5]) + '</text></svg>';
  }
  const flag = (c, t) => iso(c) ? '<img class="cr-bandeira" alt="' + esc(t) + '" loading="lazy" referrerpolicy="no-referrer" src="https://flagcdn.com/w80/' + iso(c) + '.png">' : '';

  window.criarCarta = function (p) {
    const gk = p.pos === 'GOL' || p.pos === 'GK';
    const rot = gk ? ['DIV', 'HAN', 'KIC', 'REF', 'SPE', 'POS'] : ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'];
    const s = p.stats || {}, v = k => esc(s[k] != null ? s[k] : 50);
    const c = (window.CLUBES || []).find(x => x[0] === p.clube);
    const foto = /^(data:image\/|assets\/|\.\/|\/)/.test(p.foto || '') ? p.foto : '';
    const tipo = esc(p.tipo || 'ouro');
    return '<div class="carta carta-' + tipo + '"><div class="cr-strip">' +
      '<div class="cr-ovr">' + esc(p.overall) + '</div><div class="cr-pos">' + esc(p.pos) + '</div>' +
      escudo(c) + flag(p.pais, 'Seleção') +
      (iso(p.nasceu) && p.nasceu !== p.pais ? flag(p.nasceu, 'País de nascimento') + '<div class="cr-nasc">NASC.</div>' : '') +
      '<div class="cr-skills">' + (p.skills ? esc(p.skills) + '★ SM<br>' : '') + (p.pernaFraca ? esc(p.pernaFraca) + '★ WF' : '') + '</div></div>' +
      '<div class="cr-foto' + (foto ? '' : ' sem') + '"' + (foto ? ' style="background-image:url(\'' + esc(foto) + '\')"' : '') + '>' + (foto ? '' : '?') + '</div>' +
      '<div class="cr-nome">' + esc(p.nome) + '</div><div class="cr-stats">' +
      [0, 3, 1, 4, 2, 5].map(i => '<span><b>' + v(rot[i]) + '</b>' + rot[i] + '</span>').join('') + '</div></div>';
  };
})();
