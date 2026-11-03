/*
 * Página pública do creator (/creator/[link]): "Seus resultados".
 * Mostra só os meses publicados pela equipe da SíndicoNet (versão externa) e organiza a leitura em cinco perguntas:
 * como foi o período, o que significam os números, quais conteúdos se destacaram, como evoluiu e o que fazer a seguir.
 *
 * Cálculos usados no resumo (todos a partir dos números de cada rede guardados no mês publicado):
 *  - Visualizações = soma das visualizações das redes que informam visualizações (Instagram, Facebook, TikTok, YouTube).
 *    O LinkedIn informa impressões, por isso aparece só no detalhe da rede.
 *  - Interações = curtidas/reações + comentários + compartilhamentos + salvamentos (quando a rede informa), somados entre as redes.
 *  - Média por conteúdo = visualizações ÷ publicações das redes que informam visualizações.
 *  - Comparação com o mês anterior: só entre as redes que tiveram publicações nos dois meses (comparação justa).
 */
(function () {
  var R = window.__crRender, raiz = document.getElementById("crPortal"), el = document.getElementById("crDados");
  if (!R || !raiz || !el) return;
  var D; try { D = JSON.parse(el.textContent || "{}"); } catch (e) { D = {}; }
  var meses = (Array.isArray(D.meses) ? D.meses : []).filter(function (m) { return m && m.rel && m.rel.P; });
  var sel = meses.length ? meses[0].mes : "", maisDestaques = false;
  var esc = R.esc, RN = R.RN;

  /* ---------- números ---------- */
  var num = function (v) { return v == null || !isFinite(v) ? null : Number(v); };
  var int = function (v) { return v == null ? "—" : Math.round(v).toLocaleString("pt-BR"); };
  var curto = function (v) {
    if (v == null) return "—";
    if (v >= 1e6) return (v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mi";
    if (v >= 1e4) return (v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " mil";
    return int(v);
  };
  var pct = function (v) { return (v > 0 ? "+" : "") + v.toLocaleString("pt-BR", { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 }) + "%"; };
  var COM_VIEWS = ["instagram", "facebook", "tiktok", "youtube"];
  var interacoesDe = function (x) {
    var c = ["curtidas", "comentarios", "compartilhamentos", "salvos"].map(function (k) { return num(x[k]); }).filter(function (v) { return v != null; });
    return c.length ? c.reduce(function (a, b) { return a + b; }, 0) : null;
  };
  var corta = function (t, n) { if (t.length <= n) return t; var c = t.slice(0, n); var i = c.lastIndexOf(" "); return (i > 40 ? c.slice(0, i) : c).replace(/[\s,.;:!?-]+$/, "") + "…"; };
  var mesCurto = function (ym) { return R.MESES[+ym.slice(5, 7) - 1].slice(0, 3) + "/" + ym.slice(2, 4); };

  /* soma uma métrica nas redes indicadas e período (A ou B); null se nenhuma rede tiver o dado */
  function soma(rel, redes, per, f) {
    var t = null;
    redes.forEach(function (r) { var x = rel.porRede[r] && rel.porRede[r][per]; if (!x || !x.n) return; var v = f(x); if (v != null) t = (t || 0) + v; });
    return t;
  }
  function resumo(rel) {
    var redes = Object.keys(rel.porRede || {}).filter(function (r) { return rel.porRede[r].A && rel.porRede[r].A.n; });
    var rv = redes.filter(function (r) { return COM_VIEWS.indexOf(r) >= 0 && num(rel.porRede[r].A.views) != null; });
    var comuns = redes.filter(function (r) { var B = rel.porRede[r].B; return B && B.n; });
    var cv = comuns.filter(function (r) { return rv.indexOf(r) >= 0 && num(rel.porRede[r].B.views) != null; });
    var pubs = soma(rel, redes, "A", function (x) { return x.n; }) || 0;
    var views = soma(rel, rv, "A", function (x) { return num(x.views); });
    var inter = soma(rel, redes, "A", interacoesDe);
    var nView = soma(rel, rv, "A", function (x) { return x.nViews != null ? x.nViews : x.n; });
    var o = { redes: redes, rv: rv, comuns: comuns, cv: cv, pubs: pubs, views: views, inter: inter, media: views != null && nView ? views / nView : null };
    /* comparações justas: mesmas redes nos dois meses */
    var vA = soma(rel, cv, "A", function (x) { return num(x.views); }), vB = soma(rel, cv, "B", function (x) { return num(x.views); });
    var iA = soma(rel, comuns, "A", interacoesDe), iB = soma(rel, comuns, "B", interacoesDe);
    var nA = soma(rel, cv, "A", function (x) { return x.nViews != null ? x.nViews : x.n; }), nB = soma(rel, cv, "B", function (x) { return x.nViews != null ? x.nViews : x.n; });
    var d = function (a, b) { return a != null && b ? (a - b) / b * 100 : null; };
    o.dViews = d(vA, vB); o.dInter = d(iA, iB); o.dMedia = nA && nB ? d(vA / nA, vB / nB) : null;
    o.pubsB = soma(rel, comuns, "B", function (x) { return x.n; }); o.pubsA = soma(rel, comuns, "A", function (x) { return x.n; });
    return o;
  }

  /* ---------- pequenos componentes ---------- */
  var ajuda = function (id, texto) { return '<button type="button" class="cp-i" aria-expanded="false" aria-controls="aj-' + id + '" data-ajuda="' + id + '" title="O que é isso?" aria-label="O que é isso?">i</button><span class="cp-aj" id="aj-' + id + '" hidden>' + esc(texto) + "</span>"; };
  function variacao(v, base, nota) {
    if (v == null) return '<div class="cp-var cp-neutro">' + esc(nota || "Sem comparação com o mês anterior") + "</div>";
    var cls = v > 0.5 ? "cp-up" : v < -0.5 ? "cp-down" : "cp-neutro", seta = v > 0.5 ? "▲" : v < -0.5 ? "▼" : "•";
    return '<div class="cp-var ' + cls + '"><b>' + seta + " " + pct(v) + "</b> em relação a " + esc(base) + (nota ? '<span class="cp-nota">' + esc(nota) + "</span>" : "") + "</div>";
  }
  var listaRedes = function (rs) { var n = rs.map(function (r) { return RN[r]; }); return n.length <= 1 ? n.join("") : n.slice(0, -1).join(", ") + " e " + n[n.length - 1]; };

  function kpis(rel, s) {
    var base = rel.P.B.label;
    var semB = !s.comuns.length ? "Em " + base + " não houve publicações para comparar" : null;
    var notaViews = "", notaInter = "";
    var cards = [];
    if (s.views != null) cards.push('<div class="cp-kpi cp-kpi-main"><div class="cp-kl">Visualizações ' + ajuda("v", "Soma das visualizações em " + listaRedes(s.rv) + ". Cada rede conta do seu jeito (por exemplo, o Instagram conta cada reprodução de um Reels). O LinkedIn informa impressões e aparece no detalhe da rede.") + '</div><div class="cp-kv">' + curto(s.views) + '</div><div class="cp-kd">Quantas vezes seus conteúdos foram vistos.</div>' + variacao(s.dViews, base, semB || notaViews) + "</div>");
    if (s.inter != null) cards.push('<div class="cp-kpi"><div class="cp-kl">Interações ' + ajuda("in", "Curtidas ou reações + comentários + compartilhamentos + salvamentos (o salvamento só o Instagram informa), somados entre as redes.") + '</div><div class="cp-kv">' + curto(s.inter) + '</div><div class="cp-kd">Curtidas, comentários, compartilhamentos e salvamentos.</div>' + variacao(s.dInter, base, semB || notaInter) + "</div>");
    if (s.media != null) cards.push('<div class="cp-kpi"><div class="cp-kl">Média por conteúdo ' + ajuda("m", "Visualizações divididas pelo número de publicações que têm visualizações (fotos e carrosséis do Instagram não informam). É a forma mais justa de comparar meses com quantidades diferentes de conteúdos.") + '</div><div class="cp-kv">' + curto(s.media) + '</div><div class="cp-kd">Visualizações, em média, de cada publicação.</div>' + variacao(s.dMedia, base, semB || notaViews) + "</div>");
    cards.push('<div class="cp-kpi"><div class="cp-kl">Publicações</div><div class="cp-kv">' + s.pubs + '</div><div class="cp-kd">Conteúdos seus publicados no mês' + (s.redes.length ? ", em " + listaRedes(s.redes) : "") + '.</div><div class="cp-var cp-neutro">' + (s.comuns.length ? s.pubsB + " em " + esc(base) + (s.comuns.length < s.redes.length ? " (nas mesmas redes)" : "") : "Sem publicações em " + esc(base)) + "</div></div>");
    var fora = s.redes.filter(function (r) { return s.comuns.indexOf(r) < 0; });
    return '<div class="cp-kpis">' + cards.join("") + "</div>" + (s.comuns.length && fora.length ? '<p class="cp-nota2">As comparações consideram só ' + listaRedes(s.comuns) + ", as redes em que você publicou nos dois meses. " + listaRedes(fora) + (fora.length > 1 ? " entram" : " entra") + " nos totais, mas não na comparação.</p>" : "");
  }

  /* destaques do mês (até 3 por rede), ordenados por visualizações; LinkedIn (impressões) vem depois, com a métrica dele */
  function destaquesDe(rel) {
    var L = [];
    Object.keys(rel.porRede || {}).forEach(function (r) { (rel.porRede[r].top || []).forEach(function (p) { L.push({ r: r, p: p, v: num(p.views), imp: num(p.impressoes) }); }); });
    var comV = L.filter(function (x) { return x.v != null; }).sort(function (a, b) { return b.v - a.v; });
    var semV = L.filter(function (x) { return x.v == null; }).sort(function (a, b) { return (b.imp || 0) - (a.imp || 0); });
    return comV.concat(semV);
  }

  function interpretar(rel, s, dest) {
    var t = [];
    var d0 = dest.filter(function (x) { return x.v != null; })[0];
    if (d0) t.push("Seu conteúdo mais visto foi <b>“" + esc(corta(R.titulo(d0.p), 90)) + "”</b>, no " + RN[d0.r] + ", com " + int(d0.v) + " visualizações.");
    if (s.views && s.rv.length > 1) {
      var maior = s.rv.slice().sort(function (a, b) { return (num(rel.porRede[b].A.views) || 0) - (num(rel.porRede[a].A.views) || 0); })[0];
      t.push("O " + RN[maior] + " concentrou " + Math.round((num(rel.porRede[maior].A.views) || 0) / s.views * 100) + "% das suas visualizações no mês.");
    }
    if (s.dMedia != null) t.push("Em média, cada conteúdo teve " + Math.abs(s.dMedia).toLocaleString("pt-BR", { maximumFractionDigits: Math.abs(s.dMedia) < 10 ? 1 : 0 }) + "% " + (s.dMedia >= 0 ? "mais" : "menos") + " visualizações do que em " + esc(rel.P.B.label) + (s.cv.length < s.rv.length ? " (no " + listaRedes(s.cv) + ")" : "") + "." + (s.pubsB !== s.pubsA ? " Como a quantidade de publicações mudou, a média por conteúdo é a comparação mais justa." : ""));
    var ig = rel.porRede.instagram && rel.porRede.instagram.A;
    if (ig && ig.n && num(ig.salvos) != null && num(ig.compartilhamentos) != null && (ig.salvos || ig.compartilhamentos)) t.push("No Instagram, seus conteúdos foram salvos " + int(ig.salvos) + " vezes e compartilhados " + int(ig.compartilhamentos) + " vezes: as pessoas guardam e repassam o que você publica.");
    var lim = [];
    if (!s.comuns.length) lim.push("Em " + rel.P.B.label + " não houve publicações suas, então ainda não há comparação.");
    if (rel.P.A.fim >= new Date().toISOString().slice(0, 10)) lim.push("Este mês ainda não terminou: os números podem mudar.");
    return { t: t, lim: lim };
  }

  /* ---------- seções ---------- */
  function secResumo(rel, s, dest) {
    var it = interpretar(rel, s, dest);
    return '<section class="cp-sec" aria-labelledby="h-resumo"><h2 id="h-resumo">Como foi o seu mês</h2><p class="cp-lead">' + esc(rel.P.A.label.charAt(0).toUpperCase() + rel.P.A.label.slice(1)) + ", em comparação com " + esc(rel.P.B.label) + ".</p>" + kpis(rel, s) +
      (it.t.length || it.lim.length ? '<div class="cp-leitura"><h3>O que esses números mostram</h3>' + (it.t.length ? "<ul>" + it.t.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "") + (it.lim.length ? '<p class="cp-lim">' + it.lim.map(esc).join(" ") + "</p>" : "") + "</div>" : "") + "</section>";
  }

  function cardPost(x) {
    var p = x.p, met = x.v != null ? int(x.v) : int(x.imp), nomeMet = x.v != null ? "visualizações" : "impressões", inter = interacoesDe(p);
    return '<article class="cp-post"><div class="cp-thumb"><span class="cp-ph">' + esc(RN[x.r]) + "</span>" + (p.thumb ? '<img src="' + esc(p.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : "") + "</div>" +
      '<div class="cp-pc"><div class="cp-pm"><span class="cp-rede">' + esc(RN[x.r]) + "</span>" + R.dbr(p.dia) + '</div><h3 class="cp-pt">' + esc(R.titulo(p)) + '</h3><div class="cp-pv"><b>' + met + "</b> " + nomeMet + "</div>" +
      (inter != null ? '<div class="cp-ps">' + int(inter) + " interações</div>" : "") + (p.link ? '<a class="cp-link" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer">Ver publicação ↗</a>' : "") + "</div></article>";
  }
  function secDestaques(dest) {
    if (!dest.length) return '<section class="cp-sec"><h2>Seus conteúdos em destaque</h2><p class="cp-vazio">Não há publicações suas identificadas neste mês.</p></section>';
    var N = 6, lista = maisDestaques ? dest : dest.slice(0, N);
    return '<section class="cp-sec" aria-labelledby="h-dest"><h2 id="h-dest">Seus conteúdos em destaque</h2><p class="cp-lead">Veja seus conteúdos com mais visualizações no mês. Cada número é da rede onde o conteúdo foi publicado.</p><div class="cp-posts">' + lista.map(cardPost).join("") + "</div>" +
      (dest.length > N ? '<button type="button" class="cp-btn2" data-mais="1" aria-expanded="' + maisDestaques + '">' + (maisDestaques ? "Mostrar menos" : "Ver mais " + (dest.length - N) + " conteúdos") + "</button>" : "") + "</section>";
  }

  function secEvolucao() {
    if (meses.length < 2) return '<section class="cp-sec" aria-labelledby="h-evo"><h2 id="h-evo">Sua evolução</h2><p class="cp-vazio">A evolução mês a mês aparece aqui a partir do segundo mês publicado.</p></section>';
    var pts = meses.slice().sort(function (a, b) { return a.mes.localeCompare(b.mes); }).slice(-12).map(function (m) { var s = resumo(m.rel); return { mes: m.mes, media: s.media, n: s.pubs }; });
    var mx = Math.max.apply(null, pts.map(function (p) { return p.media || 0; })) || 1;
    return '<section class="cp-sec" aria-labelledby="h-evo"><h2 id="h-evo">Sua evolução</h2><p class="cp-lead">Média de visualizações por conteúdo em cada mês publicado. Usamos a média porque a quantidade de publicações muda de um mês para outro.</p>' +
      '<div class="cp-chart" role="img" aria-label="Média de visualizações por conteúdo, por mês: ' + pts.map(function (p) { return mesCurto(p.mes) + " " + (p.media != null ? int(p.media) : "sem dados"); }).join(", ") + '">' + pts.map(function (p) {
        var h = p.media != null ? Math.max(4, Math.round(p.media / mx * 150)) : 0;
        return '<div class="cp-col' + (p.mes === sel ? " on" : "") + '"><span class="cp-cv">' + (p.media != null ? curto(p.media) : "—") + '</span><span class="cp-bar" style="height:' + h + 'px"></span><span class="cp-cm">' + mesCurto(p.mes) + '</span><span class="cp-cn">' + p.n + (p.n === 1 ? " conteúdo" : " conteúdos") + "</span></div>";
      }).join("") + '</div><p class="cp-nota2">O mês selecionado aparece em azul mais forte. Soma as visualizações de Instagram, Facebook, TikTok e YouTube, quando houver.</p></section>';
  }

  var NOMES = {
    n: ["Publicações", "Conteúdos seus publicados."], alcance: ["Alcance", "Contas que viram cada conteúdo, somadas."],
    views: ["Visualizações", "Quantas vezes seus conteúdos foram vistos."], impressoes: ["Impressões", "Quantas vezes seus conteúdos apareceram para as pessoas."],
    curtidas: ["Curtidas / reações", ""], comentarios: ["Comentários", ""], compartilhamentos: ["Compartilhamentos", "Vezes em que enviaram seu conteúdo para alguém."],
    salvos: ["Salvamentos", "Vezes em que guardaram seu conteúdo para ver depois."], cliques: ["Cliques", "Cliques no conteúdo ou no link."],
    interacoes: ["Interações (total da rede)", "Como a própria rede soma as interações."], tempoMedio: ["Tempo médio assistido", "Por vídeo."], taxa: ["Taxa de engajamento", ""],
  };
  function secDetalhe(rel) {
    var redes = Object.keys(rel.porRede || {});
    if (!redes.length) return "";
    return '<section class="cp-sec" aria-labelledby="h-det"><h2 id="h-det">Detalhes por rede</h2><p class="cp-lead">Todos os números de cada rede, para quem quiser se aprofundar.</p>' + redes.map(function (r) {
      var x = rel.porRede[r], A = x.A || {}, B = x.B || {};
      var linhas = R.MET[r].map(function (m) {
        var k = m[0], a = num(A[k]), b = num(B[k]); if (a == null && b == null) return "";
        var nm = NOMES[k] || [m[1], ""], dec = k === "taxa" || k === "tempoMedio";
        var f = function (v) { return v == null ? "—" : dec ? v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + (k === "taxa" ? "%" : " s") : int(v); };
        var expl = k === "taxa" ? "Interações divididas " + (r === "linkedin" ? "pelas impressões" : "pelo alcance") + ", em %." : nm[1];
        return '<tr><th scope="row">' + esc(nm[0]) + (expl ? "<small>" + esc(expl) + "</small>" : "") + "</th><td>" + f(a) + "</td><td>" + (B.n ? f(b) : "—") + "</td></tr>";
      }).join("");
      return '<details class="cp-det"><summary><span>' + RN[r] + "</span><small>" + (A.n || 0) + (A.n === 1 ? " publicação" : " publicações") + "</small></summary>" +
        '<div class="cp-tw"><table><thead><tr><th></th><th scope="col">' + esc(rel.P.A.label) + '</th><th scope="col">' + esc(rel.P.B.label) + "</th></tr></thead><tbody>" + linhas + "</tbody></table></div>" +
        (B.n ? "" : '<p class="cp-nota2">Sem publicações suas no ' + RN[r] + " em " + esc(rel.P.B.label) + ".</p>") + "</details>";
    }).join("") + "</section>";
  }

  function secPassos(rel, dest) {
    /* sugestões vindas do relatório, sem as genéricas e sem repetir "partir do destaque" em cada rede */
    var ps = ((rel.analise && rel.analise.passos) || []).filter(function (t) { return !/^Manter a frequência/.test(t) && !/principal destaque/.test(t); });
    var d0 = dest.filter(function (x) { return x.v != null; })[0];
    if (d0) ps.unshift("O tema do seu conteúdo mais visto (“" + corta(R.titulo(d0.p), 70) + "”, no " + RN[d0.r] + ") teve boa resposta: vale explorar o assunto em um novo conteúdo ou em uma continuação.");
    var ig = rel.porRede.instagram && rel.porRede.instagram.A;
    ps = ps.map(function (t) {
      if (/checklist/.test(t) && ig && ig.alcance && num(ig.salvos) != null) return "Instagram: seus conteúdos foram salvos " + int(ig.salvos) + " vezes para " + curto(ig.alcance) + " de alcance (" + (ig.salvos / ig.alcance * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%). Um teste para o próximo mês: formatos de checklist ou passo a passo, que as pessoas tendem a guardar.";
      return t;
    });
    if (!ps.length) return "";
    return '<section class="cp-sec" aria-labelledby="h-prox"><h2 id="h-prox">Ideias para os próximos conteúdos</h2><p class="cp-lead">Sugestões a partir dos seus resultados deste mês.</p><ul class="cp-passos">' + ps.map(function (t) {
      var m = /^(Instagram|Facebook|TikTok|LinkedIn|YouTube): (.*)$/.exec(t), txt = m ? m[2] : t;
      return "<li>" + (m ? '<span class="cp-rede">' + esc(m[1]) + "</span>" : "") + esc(txt.charAt(0).toUpperCase() + txt.slice(1)) + "</li>";
    }).join("") + "</ul></section>";
  }

  function rodape(rel, m) {
    return '<details class="cp-det cp-met"><summary><span>Como os números são calculados</span></summary><div class="cp-metx">' +
      "<p>Os números vêm das páginas oficiais da SíndicoNet no Instagram, Facebook, TikTok, LinkedIn e YouTube. Entram os conteúdos em que você aparece, identificados pelo seu nome, @ ou quadro.</p>" +
      "<p><b>Visualizações</b> somam as redes que informam visualizações. <b>Interações</b> somam curtidas ou reações, comentários, compartilhamentos e salvamentos. <b>Média por conteúdo</b> é visualizações ÷ publicações. As comparações usam só as redes em que você publicou nos dois meses.</p>" +
      "<p>As redes continuam atualizando os números depois da publicação. Este relatório usa os dados de " + (rel.coleta ? new Date(rel.coleta).toLocaleDateString("pt-BR") : "quando foi gerado") + " e foi publicado em " + new Date(m.publicadoEm).toLocaleDateString("pt-BR") + ".</p></div></details>";
  }

  /* ---------- página ---------- */
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  function desenhar() {
    var m = meses.filter(function (x) { return x.mes === sel; })[0];
    var h = '<header class="cp-top"><div class="cp-marca"><img src="/marca/logo-azul.svg" alt="SíndicoNet" width="120" height="27"><span>Creators</span></div>' +
      '<div class="cp-tit"><div><p class="cp-nome">' + esc(D.creator || "") + '</p><h1>Seus resultados</h1><p class="cp-sub">Acompanhe o desempenho dos seus conteúdos na SíndicoNet.</p></div>' +
      (m ? '<div class="cp-ctrl"><label for="cpMes">Período</label><select id="cpMes">' + meses.map(function (x) { return '<option value="' + esc(x.mes) + '"' + (x.mes === sel ? " selected" : "") + ">" + esc(cap(x.rel.P.A.label)) + "</option>"; }).join("") + "</select>" +
        (m.rel.coleta ? "<small>Dados atualizados em " + new Date(m.rel.coleta).toLocaleDateString("pt-BR") + "</small>" : "") + '<button type="button" class="cp-btn2 cp-np" data-pdf="1">Baixar PDF</button></div>' : "") + "</div></header>";
    if (!m) { raiz.innerHTML = h + '<section class="cp-sec"><h2>Ainda não há resultados publicados</h2><p class="cp-vazio">Assim que a equipe da SíndicoNet publicar o primeiro mês, seus resultados aparecem aqui.</p></section>'; return; }
    var rel = m.rel, s = resumo(rel), dest = destaquesDe(rel);
    if (!s.redes.length) h += '<section class="cp-sec"><h2>Como foi o seu mês</h2><p class="cp-vazio">Não há dados disponíveis para este período: nenhuma publicação sua foi identificada em ' + esc(rel.P.A.label) + ".</p></section>";
    else h += secResumo(rel, s, dest) + secDestaques(dest) + secEvolucao() + secPassos(rel, dest) + secDetalhe(rel);
    h += rodape(rel, m) + '<p class="cp-fim">Este link é pessoal. Por favor, não compartilhe.</p>';
    raiz.innerHTML = h;
  }

  var CSS = "#crPortal{--ink:#1F3C6E;--ac:#3E77DB;--mut:#5B6B80;--line:#E2E8F0;--soft:#EEF3FB;max-width:1000px!important;color:#334155;font-size:15px;line-height:1.55}" +
    ".cp-top{padding:8px 0 22px}.cp-marca{display:flex;align-items:center;gap:10px;margin-bottom:26px}.cp-marca img{height:24px;width:auto}.cp-marca span{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ac);border-left:1px solid var(--line);padding-left:10px}" +
    ".cp-tit{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap}.cp-nome{margin:0;font-weight:700;color:var(--ac);font-size:14px}" +
    ".cp-top h1{margin:2px 0 4px;font:700 34px/1.1 'Stack Sans Headline','Open Sans',sans-serif;color:var(--ink)}.cp-sub{margin:0;color:var(--mut)}" +
    ".cp-ctrl{display:flex;flex-direction:column;gap:6px;min-width:220px}.cp-ctrl label{font-size:12px;font-weight:700;color:var(--ink)}.cp-ctrl select{font:600 14px 'Open Sans',sans-serif;color:var(--ink);border:1px solid #C9D6EE;border-radius:10px;padding:9px 10px;background:#fff}.cp-ctrl small{color:var(--mut);font-size:12px}" +
    ".cp-sec{background:#fff;border:1px solid var(--line);border-radius:16px;padding:26px;margin:0 0 18px}.cp-sec h2{margin:0 0 4px;font:700 21px/1.25 'Stack Sans Headline','Open Sans',sans-serif;color:var(--ink)}.cp-lead{margin:0 0 18px;color:var(--mut);font-size:14px}" +
    ".cp-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.cp-kpi{border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:4px}.cp-kpi-main{background:var(--ink);border-color:var(--ink);color:#fff}" +
    ".cp-kl{font-size:13px;font-weight:700;color:var(--ink);display:flex;align-items:center;gap:6px;flex-wrap:wrap}.cp-kpi-main .cp-kl{color:#fff}.cp-kv{font:700 30px/1.15 'Stack Sans Headline','Open Sans',sans-serif;color:var(--ink)}.cp-kpi-main .cp-kv{color:#fff}" +
    ".cp-kd{font-size:12.5px;color:var(--mut);line-height:1.4}.cp-kpi-main .cp-kd{color:#D5E0F3}.cp-var{margin-top:auto;padding-top:8px;font-size:12.5px;line-height:1.4}.cp-up{color:#17703F}.cp-down{color:#4B5563}.cp-neutro{color:var(--mut)}.cp-kpi-main .cp-var{color:#DCE7FA}.cp-kpi-main .cp-up{color:#A7EBC3}" +
    ".cp-nota{display:block;font-size:11.5px;opacity:.85}" +
    ".cp-i{width:18px;height:18px;border-radius:50%;border:1px solid currentColor;background:transparent;color:inherit;font:700 11px/1 'Open Sans',sans-serif;cursor:pointer;opacity:.75;padding:0}.cp-i:hover,.cp-i:focus-visible,.cp-i[aria-expanded=true]{opacity:1}" +
    ".cp-aj{flex-basis:100%;font-weight:400;font-size:12px;line-height:1.45;background:#F8FAFD;color:#334155;border:1px solid var(--line);border-radius:8px;padding:8px 10px;margin-top:4px}" +
    ".cp-leitura{margin-top:18px;background:var(--soft);border-radius:12px;padding:16px 18px}.cp-leitura h3{margin:0 0 6px;font-size:14px;color:var(--ink)}.cp-leitura ul{margin:0;padding-left:18px}.cp-leitura li{margin:4px 0}.cp-lim{margin:10px 0 0;font-size:12.5px;color:var(--mut)}" +
    ".cp-posts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.cp-post{border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}" +
    ".cp-thumb{aspect-ratio:4/5;background:linear-gradient(160deg,#E3ECFB,#C9D6EE);position:relative;overflow:hidden}.cp-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cp-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--ink);opacity:.5}" +
    ".cp-pc{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px;flex:1}.cp-pm{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--mut)}.cp-rede{display:inline-block;background:var(--soft);color:var(--ink);border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:700;margin-right:6px}" +
    ".cp-pt{margin:2px 0;font-size:13.5px;line-height:1.4;font-weight:600;color:#1E293B;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.cp-pv{font-size:13px;color:var(--mut)}.cp-pv b{font:700 20px 'Stack Sans Headline','Open Sans',sans-serif;color:var(--ink)}.cp-ps{font-size:12.5px;color:var(--mut)}" +
    ".cp-link{margin-top:auto;padding-top:6px;font-size:13px;font-weight:700;color:var(--ac);text-decoration:none}.cp-link:hover{text-decoration:underline}" +
    ".cp-btn2{margin-top:14px;border:1px solid #C9D6EE;background:#fff;color:var(--ink);border-radius:10px;padding:9px 14px;font:600 13.5px 'Open Sans',sans-serif;cursor:pointer}.cp-btn2:hover{border-color:var(--ac)}.cp-ctrl .cp-btn2{margin-top:2px}" +
    ".cp-chart{display:flex;align-items:flex-end;gap:10px;min-height:220px;padding-top:8px;border-bottom:1px solid var(--line);overflow-x:auto}.cp-col{flex:1;min-width:58px;display:flex;flex-direction:column;align-items:center;gap:4px}.cp-bar{width:60%;max-width:56px;background:#A9C4F0;border-radius:6px 6px 0 0}.cp-col.on .cp-bar{background:var(--ac)}" +
    ".cp-cv{font-size:12.5px;font-weight:700;color:var(--ink)}.cp-cm{font-size:12.5px;font-weight:600;color:var(--ink);padding-top:6px}.cp-cn{font-size:11px;color:var(--mut);padding-bottom:8px}.cp-nota2{margin:10px 0 0;font-size:12.5px;color:var(--mut)}" +
    ".cp-passos{margin:0;padding:0;list-style:none}.cp-passos li{padding:10px 0;border-top:1px solid var(--line)}.cp-passos li:first-child{border-top:0}" +
    ".cp-det{border-top:1px solid var(--line)}.cp-det summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;padding:13px 0;font-weight:700;color:var(--ink)}.cp-det summary::-webkit-details-marker{display:none}.cp-det summary:after{content:'+';font-size:18px;color:var(--ac)}.cp-det[open] summary:after{content:'−'}.cp-det summary small{margin-left:auto;font-weight:600;color:var(--mut)}" +
    ".cp-tw{overflow-x:auto}.cp-det table{width:100%;border-collapse:collapse;font-size:14px;margin-bottom:12px}.cp-det th,.cp-det td{text-align:right;padding:9px 8px;border-bottom:1px solid #F0F3F8;vertical-align:top}.cp-det thead th{font-size:12px;color:var(--mut);font-weight:700}" +
    ".cp-det tbody th{text-align:left;font-weight:600;color:#1E293B}.cp-det tbody th small{display:block;font-weight:400;color:var(--mut);font-size:12px}" +
    ".cp-met{background:#fff;border:1px solid var(--line);border-radius:16px;padding:0 26px;margin:0 0 18px}.cp-met summary:after{margin-left:auto}.cp-metx{font-size:13.5px;color:#475569;padding-bottom:12px}" +
    ".cp-vazio{margin:6px 0 0;color:var(--mut)}.cp-fim{text-align:center;color:var(--mut);font-size:12.5px;margin:18px 0 0}" +
    "@media (max-width:820px){.cp-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.cp-posts{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
    "@media (max-width:560px){#crPortal{padding:16px 16px 48px!important}.cp-top h1{font-size:28px}.cp-sec{padding:18px;border-radius:14px}.cp-met{padding:0 18px}.cp-kpis{gap:10px}.cp-kpi-main{grid-column:1/-1}.cp-kpi{padding:13px}.cp-kv{font-size:24px}.cp-posts{grid-template-columns:1fr}.cp-thumb{aspect-ratio:16/10}.cp-ctrl{width:100%}}" +
    "@media print{body{background:#fff!important}.cp-np,.cp-i,[data-mais]{display:none!important}.cp-sec,.cp-met{border:0;padding:0 0 10px}.cp-post,.cp-kpi,tr{break-inside:avoid}.cp-sec h2{break-after:avoid}}@page{size:A4;margin:14mm}";
  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  raiz.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ajuda],[data-mais],[data-pdf]");
    if (!b) return;
    if (b.dataset.ajuda) { var a = document.getElementById("aj-" + b.dataset.ajuda), ab = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", ab ? "false" : "true"); if (a) a.hidden = ab; return; }
    if (b.dataset.mais) { maisDestaques = !maisDestaques; desenhar(); return; }
    if (b.dataset.pdf) {
      /* no PDF entram todos os destaques e os detalhes abertos */
      var antes = maisDestaques, t = document.title; maisDestaques = true; desenhar();
      raiz.querySelectorAll("details").forEach(function (d) { d.open = true; });
      document.title = "SíndicoNet - Resultados - " + (D.creator || "") + " - " + sel; window.print(); document.title = t;
      maisDestaques = antes; desenhar();
    }
  });
  raiz.addEventListener("change", function (e) { if (e.target.id === "cpMes") { sel = e.target.value; maisDestaques = false; desenhar(); window.scrollTo({ top: 0, behavior: "smooth" }); } });
  desenhar();
})();
