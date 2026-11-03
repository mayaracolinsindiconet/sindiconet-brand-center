/*
 * Relatórios de creators: apresentação compartilhada.
 * Usada pela aba Creators › Relatórios do Hub (versões interna e externa) e pela página pública do creator
 * (/creator/[link]), que mostra só a versão externa. Não contém dados, apenas formatação.
 */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var fmt = function (v, dec) { if (v == null || !isFinite(v)) return "—"; return Number(v).toLocaleString("pt-BR", { maximumFractionDigits: dec == null ? 0 : dec, minimumFractionDigits: dec || 0 }); };
  var fmtP = function (v) { return v == null || !isFinite(v) ? "—" : fmt(v, 1) + "%"; };
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var pad = function (x) { return String(x).padStart(2, "0"); };
  var isoD = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var dbr = function (s) { if (!s) return "—"; var p = s.slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0]; };
  var addDias = function (s, n) { var p = s.split("-"); var d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return isoD(d); };
  var fimMes = function (ym) { var p = ym.split("-"); return isoD(new Date(+p[0], +p[1], 0)); };
  var nomeMes = function (ym) { var p = ym.split("-"); return MESES[+p[1] - 1] + " de " + p[0]; };
  var mesAnt = function (ym, k) { var p = ym.split("-"); var d = new Date(+p[0], +p[1] - 1 - (k == null ? 1 : k), 1); return d.getFullYear() + "-" + pad(d.getMonth() + 1); };
  var hojeIso = function () { return isoD(new Date()); };
  var spDia = function (iso) { var f = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }); return f.format(new Date(iso)); };
  var slug = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };

  var REDES = ["instagram", "facebook", "tiktok", "linkedin", "youtube"];
  var RN = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", youtube: "YouTube" };
  var FMT = { reels: "Reels/vídeo", video: "Vídeo", carrossel: "Carrossel", imagem: "Imagem", post: "Post", artigo: "Artigo" };
  /* métricas por rede, com o nome e a definição de cada uma; "taxa" é calculada pelo Hub */
  var MET = {
    instagram: [["n", "Publicações"], ["alcance", "Alcance (soma por post)"], ["views", "Visualizações"], ["curtidas", "Curtidas"], ["comentarios", "Comentários"], ["compartilhamentos", "Compartilhamentos"], ["salvos", "Salvamentos"], ["interacoes", "Interações"], ["taxa", "Taxa de engajamento*"]],
    facebook: [["n", "Publicações"], ["views", "Visualizações de mídia"], ["curtidas", "Reações"], ["comentarios", "Comentários"], ["compartilhamentos", "Compartilhamentos"], ["interacoes", "Interações (reações, comentários, compart. e cliques)"]],
    tiktok: [["n", "Publicações"], ["alcance", "Alcance (soma por vídeo)"], ["views", "Visualizações"], ["curtidas", "Curtidas"], ["comentarios", "Comentários"], ["compartilhamentos", "Compartilhamentos"], ["tempoMedio", "Tempo médio assistido (s)"], ["taxa", "Taxa de engajamento*"]],
    linkedin: [["n", "Publicações"], ["impressoes", "Impressões"], ["alcance", "Alcance (impressões únicas)"], ["cliques", "Cliques"], ["curtidas", "Reações"], ["comentarios", "Comentários"], ["compartilhamentos", "Compartilhamentos"], ["taxa", "Taxa de engajamento*"]],
    youtube: [["n", "Publicações"], ["views", "Visualizações"], ["curtidas", "Curtidas"], ["comentarios", "Comentários"]],
  };
  var TAXA_DEF = { instagram: "interações ÷ alcance", tiktok: "(curtidas + comentários + compartilhamentos) ÷ alcance", linkedin: "(cliques + reações + comentários + compartilhamentos) ÷ impressões" };
  var PRINC = { instagram: "interacoes", facebook: "interacoes", tiktok: "views", linkedin: "impressoes", youtube: "views" };
  var PRINC_N = { instagram: "interações", facebook: "interações", tiktok: "visualizações", linkedin: "impressões", youtube: "visualizações" };
  var ALC = { instagram: "alcance", facebook: "views", tiktok: "views", linkedin: "impressoes", youtube: "views" };
  var ALC_N = { instagram: "alcance", facebook: "visualizações", tiktok: "visualizações", linkedin: "impressões", youtube: "visualizações" };

  var mediana = function (a) { a = a.filter(function (v) { return v != null && isFinite(v); }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  var valor = function (p, rede) { var k = PRINC[rede]; return p[k] != null ? p[k] : p.views != null ? p.views : null; };
  var titulo = function (p) { var l = String(p.legenda || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean)[0] || "(sem legenda)"; return l.length > 110 ? l.slice(0, 107) + "…" : l; };
  var varia = function (a, b) { if (a == null || b == null) return { abs: null, pct: null }; return { abs: a - b, pct: b > 0 ? (a - b) / b * 100 : null }; };

  /* ---------- apresentação (mesmo HTML na prévia e no PDF) ---------- */
  var CSS = '.crrel{font-family:"Open Sans",system-ui,sans-serif;color:#1e293b;font-size:13px;line-height:1.5}.crrel h1,.crrel h2,.crrel h3{font-family:"Stack Sans Headline","Open Sans",sans-serif;color:#1F3C6E;margin:0}.crrel .cap{border-bottom:3px solid #3E77DB;padding-bottom:12px;margin-bottom:14px;display:flex;justify-content:space-between;gap:16px;align-items:flex-end;flex-wrap:wrap}.crrel .marca{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#3E77DB;font-weight:700}.crrel h1{font-size:24px;margin-top:4px}.crrel .sub{color:#64748b;font-size:12px}.crrel .faixa{padding:8px 12px;border-radius:8px;font-weight:700;font-size:12px;margin:0 0 12px}.crrel .fx-int{background:#FDECEA;color:#9B1C1C;border:1px solid #F5B5AE}.crrel .fx-ext{background:#EAF2FF;color:#1F3C6E;border:1px solid #C9DBF7}.crrel h2{font-size:16px;margin:18px 0 8px}.crrel h3{font-size:13.5px;margin:12px 0 6px}.crrel .kp{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}.crrel .k{border:1px solid #E2E8F0;border-radius:10px;padding:9px 11px}.crrel .k .l{font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:#64748b;font-weight:700}.crrel .k .v{font-size:19px;font-weight:700;color:#1F3C6E}.crrel .k .d{font-size:11px;color:#64748b}.crrel .up{color:#137333}.crrel .dn{color:#B42318}.crrel table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}.crrel th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:#64748b;border-bottom:1px solid #CBD5E1;padding:5px 6px}.crrel td{border-bottom:1px solid #EEF2F7;padding:5px 6px;vertical-align:top}.crrel td.r,.crrel th.r{text-align:right;font-variant-numeric:tabular-nums}.crrel .rede{display:inline-block;font-size:10.5px;font-weight:700;color:#3E77DB;background:#EAF2FF;border-radius:999px;padding:1px 8px;margin-right:6px}.crrel .post{display:flex;gap:10px;border:1px solid #E2E8F0;border-radius:10px;padding:9px;margin:6px 0;break-inside:avoid}.crrel .post img{width:64px;height:64px;object-fit:cover;border-radius:6px;flex:0 0 auto}.crrel .post a{color:#3E77DB}.crrel ul{margin:4px 0 4px 18px;padding:0}.crrel li{margin:2px 0}.crrel .tag{font-size:10px;font-weight:700;border-radius:4px;padding:1px 6px;margin-right:6px}.crrel .t-f{background:#E6F4EA;color:#137333}.crrel .t-i{background:#EAF2FF;color:#1F3C6E}.crrel .t-h{background:#FEF3C7;color:#92400E}.crrel .nota{font-size:11px;color:#64748b;border-top:1px solid #E2E8F0;margin-top:16px;padding-top:8px}.crrel .aviso{background:#FFF8E1;border:1px solid #F3D27A;border-radius:8px;padding:8px 10px;font-size:12px;margin:6px 0}.crrel .barra{display:flex;align-items:center;gap:6px;font-size:11px;margin:3px 0}.crrel .barra i{display:block;height:10px;border-radius:3px}.crrel h2,.crrel h3,.crrel .rede{break-after:avoid}.crrel tr,.crrel .kp,.crrel .barra,.crrel .aviso{break-inside:avoid}';

  function barras(rede, r, P) {
    var pk = ALC[rede] !== PRINC[rede] ? [PRINC[rede], ALC[rede]] : [PRINC[rede]];
    return pk.map(function (k) {
      var nA = k === "views" && r.A.nViews != null ? r.A.nViews : r.A.n, nB = k === "views" && r.B.nViews != null ? r.B.nViews : r.B.n; var a = r.A[k] != null && nA ? r.A[k] / nA : null, b = r.B[k] != null && nB ? r.B[k] / nB : null, mx = Math.max(a || 0, b || 0) || 1;
      var nomeK = (MET[rede].filter(function (x) { return x[0] === k; })[0] || [k, k])[1];
      return '<div style="margin:6px 0"><div style="font-size:11px;color:#64748b;font-weight:700">' + esc(nomeK) + " por publicação</div>" +
        '<div class="barra"><span style="width:110px">' + esc(P.A.label) + '</span><i style="width:' + Math.round((a || 0) / mx * 260) + 'px;background:#3E77DB"></i><b>' + fmt(a) + "</b></div>" +
        '<div class="barra"><span style="width:110px">' + esc(P.B.label) + '</span><i style="width:' + Math.round((b || 0) / mx * 260) + 'px;background:#A9C4F0"></i><b>' + fmt(b) + "</b></div></div>";
    }).join("");
  }
  function postBox(p, rede, ext, ruim) {
    var pk = PRINC[rede], linhas = MET[rede].filter(function (m) { return m[0] !== "n" && m[0] !== "taxa" && p[m[0]] != null; }).slice(0, 5).map(function (m) { return esc(m[1].replace(/ \(.*\)/, "")) + ": <b>" + fmt(p[m[0]], m[0] === "tempoMedio" ? 1 : 0) + "</b>"; }).join(" · ");
    var porque = ruim ? (ext ? "Ponto de partida para testar outro enquadramento ou formato." : "Abaixo do resultado habitual do creator no período; vale observar tema, gancho e horário antes de concluir.") : "Um dos melhores resultados do período em " + PRINC_N[rede] + ".";
    return '<div class="post">' + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + '<div><span class="rede">' + RN[rede] + "</span><b>" + esc(titulo(p)) + '</b><div style="font-size:11.5px;color:#64748b">' + dbr(p.dia) + " · " + esc(FMT[p.formato] || p.formato || "") + (p.link ? ' · <a href="' + esc(p.link) + '" target="_blank" rel="noopener">abrir publicação</a>' : "") + '</div><div style="font-size:12px;margin-top:3px">' + linhas + '</div><div style="font-size:12px;margin-top:3px"><i>' + esc(porque) + "</i></div></div></div>";
  }

  function render(rel, versao, notas) {
    var ext = versao === "externa", P = rel.P, cmp = rel.cfg.tipo === "comparativo";
    var redes = Object.keys(rel.porRede);
    var h = '<div class="crrel">';
    h += '<div class="cap"><div><div class="marca">SíndicoNet · ' + (cmp ? "Relatório comparativo" : "Relatório mensal") + " de creator</div><h1>" + esc(rel.creator) + '</h1><div class="sub">' + (rel.at ? esc(rel.at) + " · " : "") + (cmp ? esc(P.A.label) + " × " + esc(P.B.label) : esc(P.A.label)) + " · redes: " + (redes.map(function (r) { return RN[r]; }).join(", ") || "—") + '</div></div><div class="sub" style="text-align:right">Gerado em ' + new Date(rel.geradoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + "<br>Período: " + dbr(P.A.ini) + " a " + dbr(P.A.fim) + (cmp || true ? "<br>Comparação: " + dbr(P.B.ini) + " a " + dbr(P.B.fim) : "") + "</div></div>";
    h += ext ? '<div class="faixa fx-ext">Relatório preparado para ' + esc(rel.creator) + ". Contém apenas os resultados dos conteúdos deste creator nos canais da SíndicoNet.</div>" : '<div class="faixa fx-int">USO INTERNO · NÃO ENVIAR AO CREATOR. Contém referências da página, hipóteses e observações da equipe.</div>';
    if (!redes.length) return h + '<div class="aviso">Nenhuma publicação deste creator foi identificada nos períodos escolhidos. Confira se o quadro ou o nome do creator aparece nas legendas.</div></div>';
    /* resumo executivo */
    var tot = redes.reduce(function (s, r) { return s + rel.porRede[r].A.n; }, 0), totB = redes.reduce(function (s, r) { return s + rel.porRede[r].B.n; }, 0);
    h += '<div class="sec"><h2>Resumo</h2><div class="kp"><div class="k"><div class="l">Publicações</div><div class="v">' + tot + '</div><div class="d">' + totB + " em " + esc(P.B.label) + "</div></div>" + redes.map(function (r) { var x = rel.porRede[r], pk = PRINC[r], v = varia(x.A.n ? x.A[pk] / x.A.n : null, x.B.n ? x.B[pk] / x.B.n : null); return '<div class="k"><div class="l">' + RN[r] + " · " + PRINC_N[r] + '</div><div class="v">' + fmt(x.A[pk]) + '</div><div class="d">' + x.A.n + " publ." + (v.pct != null ? ' · média <span class="' + (v.pct >= 0 ? "up" : "dn") + '">' + (v.pct >= 0 ? "+" : "") + fmt(v.pct, 1) + "%</span>" : "") + "</div></div>"; }).join("") + "</div>";
    var dest = rel.analise.fortes.slice(0, 3), at = rel.analise.atencao.slice(0, 3);
    h += "<ul>" + rel.analise.fatos.slice(0, 4).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if (!ext && (dest.length || at.length)) h += '<table><tr><th>Pontos fortes</th><th>Pontos de atenção</th></tr><tr><td><ul>' + (dest.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") || "<li>—</li>") + "</ul></td><td><ul>" + (at.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") || "<li>—</li>") + "</ul></td></tr></table>";
    h += "</div>";
    if (rel.avisos.length) h += rel.avisos.map(function (a) { return '<div class="aviso">' + esc(a) + "</div>"; }).join("");
    /* indicadores por rede */
    h += "<h2>Indicadores por rede</h2>";
    redes.forEach(function (r) {
      var x = rel.porRede[r];
      h += '<div class="sec"><h3><span class="rede">' + RN[r] + "</span></h3><table><tr><th>Indicador</th><th class=\"r\">" + esc(P.A.label) + '</th><th class="r">' + esc(P.B.label) + '</th><th class="r">Variação</th><th class="r">Var. %</th></tr>' +
        MET[r].map(function (m) { var a = x.A[m[0]], b = x.B[m[0]]; if (a == null && b == null) return ""; var v = varia(a, b), d = m[0] === "taxa" ? 1 : m[0] === "tempoMedio" ? 1 : 0; return "<tr><td>" + esc(m[1]) + '</td><td class="r"><b>' + (m[0] === "taxa" ? fmtP(a) : fmt(a, d)) + '</b></td><td class="r">' + (m[0] === "taxa" ? fmtP(b) : fmt(b, d)) + '</td><td class="r">' + (v.abs == null ? "—" : (v.abs >= 0 ? "+" : "") + (m[0] === "taxa" ? fmt(v.abs, 1) + " p.p." : fmt(v.abs, d))) + '</td><td class="r">' + (m[0] === "taxa" || v.pct == null ? "—" : '<span class="' + (v.pct >= 0 ? "up" : "dn") + '">' + (v.pct >= 0 ? "+" : "") + fmt(v.pct, 1) + "%</span>") + "</td></tr>"; }).join("") + "</table>";
      if (x.A.n && x.B.n) h += barras(r, x, P);
      if (x.formatos.length) h += '<table><tr><th>Formato</th><th class="r">Publicações</th><th class="r">Mediana de ' + PRINC_N[r] + "</th></tr>" + x.formatos.map(function (f) { return "<tr><td>" + esc(FMT[f.f] || f.f) + '</td><td class="r">' + f.n + '</td><td class="r">' + fmt(f.media) + "</td></tr>"; }).join("") + "</table>";
      if (!ext && x.medianaCanal != null && x.nCanal >= 5) h += '<div style="font-size:12px;color:#475569">Referência interna: mediana da página no ' + RN[r] + " no período = " + fmt(x.medianaCanal) + " " + PRINC_N[r] + " (" + x.nCanal + " posts); mediana do creator = " + fmt(x.medianaA) + ".</div>";
      h += "</div>";
    });
    /* destaques */
    h += "<h2>Destaques do período</h2>";
    redes.forEach(function (r) { var x = rel.porRede[r]; x.top.forEach(function (p) { h += postBox(p, r, ext, false); }); if (!ext) x.baixo.forEach(function (p) { h += postBox(p, r, ext, true); }); });
    /* análise */
    h += '<div class="sec"><h2>' + (ext ? "Aprendizados" : "Análise estratégica") + "</h2><ul>" +
      rel.analise.fatos.map(function (t) { return '<li><span class="tag t-f">FATO</span>' + esc(t) + "</li>"; }).join("") +
      rel.analise.interp.map(function (t) { return '<li><span class="tag t-i">LEITURA</span>' + esc(t) + "</li>"; }).join("") +
      (ext ? "" : rel.analise.hipoteses.map(function (t) { return '<li><span class="tag t-h">HIPÓTESE</span>' + esc(t) + "</li>"; }).join("")) + "</ul></div>";
    h += '<div class="sec"><h2>' + (ext ? "Sugestões para o próximo mês" : "Próximos passos e recomendações para a equipe") + "</h2><ul>" + rel.analise.passos.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + (ext ? "" : "<li>Revisar com o creator os temas dos destaques e combinar os testes acima para o próximo mês.</li>") + "</ul></div>";
    if (!ext && notas) h += '<div class="sec"><h2>Observações internas da equipe</h2><div style="white-space:pre-wrap;border:1px solid #E2E8F0;border-radius:8px;padding:9px">' + esc(notas) + "</div></div>";
    h += '<div class="nota"><b>Notas metodológicas.</b> Dados das páginas oficiais da SíndicoNet, coletados pela mLabs' + (rel.coleta ? " (coleta de " + new Date(rel.coleta).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + ")" : "") + '. Os conteúdos do creator são identificados pelo nome do quadro, pelo nome ou pelo perfil do creator na legenda. Cada rede tem métricas próprias e elas não são somadas entre si. *Taxa de engajamento calculada pelo Hub: ' + Object.keys(TAXA_DEF).filter(function (r) { return rel.porRede[r]; }).map(function (r) { return RN[r] + " = " + TAXA_DEF[r]; }).join("; ") + '. Variações percentuais só aparecem quando o período de comparação tem base maior que zero. Métricas sem dado aparecem como "—". O crescimento de seguidores do perfil pessoal do creator não está disponível, porque a coleta cobre apenas as páginas da SíndicoNet. Números podem mudar se o relatório for gerado novamente, porque as redes atualizam as métricas dos posts.</div>';
    return h + "</div>";
  }
  window.__crRender = { esc: esc, fmt: fmt, fmtP: fmtP, MESES: MESES, pad: pad, isoD: isoD, dbr: dbr, addDias: addDias, fimMes: fimMes, nomeMes: nomeMes, mesAnt: mesAnt, hojeIso: hojeIso, spDia: spDia, slug: slug, REDES: REDES, RN: RN, FMT: FMT, MET: MET, TAXA_DEF: TAXA_DEF, PRINC: PRINC, PRINC_N: PRINC_N, ALC: ALC, ALC_N: ALC_N, mediana: mediana, valor: valor, titulo: titulo, varia: varia, CSS: CSS, barras: barras, postBox: postBox, render: render };
})();
