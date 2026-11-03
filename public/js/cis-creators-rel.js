/*
 * Centro de Inteligência Social › Creators › Relatórios.
 * Relatório mensal e comparativo por creator, em duas versões (interna e para o creator), com prévia,
 * exportação em PDF (impressão do navegador) e CSV, e histórico salvo no Hub.
 *
 * De onde vêm os números: coleta diária da mLabs (/api/mlabs), que guarda o histórico de posts das páginas
 * da SíndicoNet. O conteúdo é atribuído a um creator pelo nome do quadro, pelo nome do creator ou pelo @ na legenda,
 * e pelos cruzamentos já feitos com o ClickUp. Métricas de redes diferentes nunca são somadas como se fossem iguais.
 */
(function () {
  var D = function () { return window.__crData; };
  var R_ = window.__crRender; var esc = R_.esc, fmt = R_.fmt, fmtP = R_.fmtP, MESES = R_.MESES, pad = R_.pad, isoD = R_.isoD, dbr = R_.dbr, addDias = R_.addDias, fimMes = R_.fimMes, nomeMes = R_.nomeMes, mesAnt = R_.mesAnt, hojeIso = R_.hojeIso, spDia = R_.spDia, slug = R_.slug, REDES = R_.REDES, RN = R_.RN, FMT = R_.FMT, MET = R_.MET, TAXA_DEF = R_.TAXA_DEF, PRINC = R_.PRINC, PRINC_N = R_.PRINC_N, ALC = R_.ALC, ALC_N = R_.ALC_N, mediana = R_.mediana, valor = R_.valor, titulo = R_.titulo, varia = R_.varia, CSS = R_.CSS, barras = R_.barras, postBox = R_.postBox, render = R_.render;

  /* a atribuição de posts a creators é a mesma da aba Creators (cis-creators.js): uma fonte única para todas as telas */
  var registro = function () { return D().registro(); };
  var nomesCreators = function () { return Object.keys(registro()).sort(function (a, b) { return a.localeCompare(b); }); };
  var postsDo = function (nome) { return D().postsDo(nome); };

  function cobertura(rede) {
    var ml = D().ml(), L = (ml && ml.redes && ml.redes[rede] && ml.redes[rede].posts) || [];
    if (!L.length) return null;
    var ds = L.map(function (p) { return spDia(p.data); }).sort();
    return { ini: ds[0], fim: ml.recebidoEm ? addDias(isoD(new Date(ml.recebidoEm)), -1) : ds[ds.length - 1] };
  }

  /* soma métricas; se nenhum post tiver o dado, o resultado é "sem dado" (null), nunca zero */
  function calc(L, rede) {
    var o = { n: L.length };
    ["alcance", "views", "curtidas", "comentarios", "compartilhamentos", "salvos", "interacoes", "impressoes", "cliques"].forEach(function (k) {
      var vals = L.map(function (p) { return p[k]; }).filter(function (v) { return v != null && isFinite(v); });
      o[k] = vals.length ? vals.reduce(function (s, v) { return s + Number(v); }, 0) : null;
    });
    o.nViews = L.filter(function (p) { return p.views != null && isFinite(p.views); }).length;
    var tm = L.map(function (p) { return p.tempoMedio; }).filter(function (v) { return v != null && isFinite(v); });
    o.tempoMedio = tm.length ? tm.reduce(function (s, v) { return s + v; }, 0) / tm.length : null;
    if (rede === "instagram" && o.alcance) o.taxa = o.interacoes != null ? o.interacoes / o.alcance * 100 : null;
    else if (rede === "tiktok" && o.alcance) o.taxa = ((o.curtidas || 0) + (o.comentarios || 0) + (o.compartilhamentos || 0)) / o.alcance * 100;
    else if (rede === "linkedin" && o.impressoes) o.taxa = ((o.cliques || 0) + (o.curtidas || 0) + (o.comentarios || 0) + (o.compartilhamentos || 0)) / o.impressoes * 100;
    else o.taxa = null;
    if (!L.length) Object.keys(o).forEach(function (k) { if (k !== "n") o[k] = null; });
    return o;
  }

  /* ---------- montagem do relatório ---------- */
  function periodos(cfg) {
    if (cfg.tipo === "mensal") { var ym = cfg.mes; var ant = mesAnt(ym); return { A: { ini: ym + "-01", fim: fimMes(ym), label: nomeMes(ym) }, B: { ini: ant + "-01", fim: fimMes(ant), label: nomeMes(ant) } }; }
    var p = cfg.preset;
    if (p === "mes_ano") { var a = cfg.mes, b = mesAnt(cfg.mes, 12); return { A: { ini: a + "-01", fim: fimMes(a), label: nomeMes(a) }, B: { ini: b + "-01", fim: fimMes(b), label: nomeMes(b) } }; }
    if (p === "30d") { var f = addDias(hojeIso(), -1), i = addDias(f, -29), fb = addDias(i, -1), ib = addDias(fb, -29); return { A: { ini: i, fim: f, label: "últimos 30 dias" }, B: { ini: ib, fim: fb, label: "30 dias anteriores" } }; }
    if (p === "pers") return { A: { ini: cfg.a1, fim: cfg.a2, label: dbr(cfg.a1) + " a " + dbr(cfg.a2) }, B: { ini: cfg.b1, fim: cfg.b2, label: dbr(cfg.b1) + " a " + dbr(cfg.b2) } };
    var m = cfg.mes, mb = mesAnt(cfg.mes); return { A: { ini: m + "-01", fim: fimMes(m), label: nomeMes(m) }, B: { ini: mb + "-01", fim: fimMes(mb), label: nomeMes(mb) } };
  }

  function montar(cfg) {
    var reg = registro()[cfg.creator] || { nome: cfg.creator };
    var P = periodos(cfg), todos = postsDo(cfg.creator);
    var dentro = function (L, per) { return L.filter(function (p) { return p.dia >= per.ini && p.dia <= per.fim; }); };
    var redes = cfg.rede && cfg.rede !== "todas" ? [cfg.rede] : REDES;
    var avisos = [], porRede = {};
    var hoje = hojeIso();
    redes.forEach(function (rede) {
      var L = todos.filter(function (p) { return p.rede === rede; });
      var A = dentro(L, P.A), B = dentro(L, P.B);
      var cob = rede === "youtube" ? null : cobertura(rede);
      if (!A.length && !B.length) { if (cfg.rede === rede) avisos.push("Nenhuma publicação de " + reg.nome + " no " + RN[rede] + " foi identificada nos períodos escolhidos."); return; }
      var parcial = function (per) { return (cob && per.ini < cob.ini) || per.fim > (cob ? cob.fim : hoje) || per.fim >= hoje; };
      var ord = A.slice().sort(function (x, y) { return (valor(y, rede) || 0) - (valor(x, rede) || 0); });
      var med = mediana(A.map(function (p) { return valor(p, rede); }));
      /* referência interna: mediana de todos os posts da página no mesmo período e rede */
      var ml = D().ml(), doCanal = rede === "youtube" ? [] : ((ml && ml.redes && ml.redes[rede] && ml.redes[rede].posts) || []).filter(function (p) { var d = spDia(p.data); return d >= P.A.ini && d <= P.A.fim; });
      var medCanal = mediana(doCanal.map(function (p) { return valor(p, rede); }));
      var fmts = {};
      A.forEach(function (p) { var f = p.formato || "post"; (fmts[f] = fmts[f] || []).push(p); });
      porRede[rede] = {
        A: calc(A, rede), B: calc(B, rede), postsA: A, postsB: B,
        top: ord.slice(0, 3), baixo: ord.length >= 4 ? ord.slice(-1) : [],
        medianaA: med, medianaCanal: medCanal, nCanal: doCanal.length,
        formatos: Object.keys(fmts).map(function (f) { var c = calc(fmts[f], rede); return { f: f, n: fmts[f].length, media: mediana(fmts[f].map(function (p) { return valor(p, rede); })), c: c }; }).sort(function (x, y) { return y.n - x.n; }),
        parcialA: parcial(P.A), parcialB: parcial(P.B), cob: cob,
      };
      if (porRede[rede].parcialA) avisos.push(RN[rede] + ": o período " + P.A.label + " está incompleto ou começa antes do histórico coletado" + (cob ? " (dados de " + dbr(cob.ini) + " a " + dbr(cob.fim) + ")" : "") + ".");
      if (porRede[rede].parcialB && B.length) avisos.push(RN[rede] + ": o período de comparação (" + P.B.label + ") tem dados parciais; a variação deve ser lida com cautela.");
      if (!B.length) avisos.push(cob && P.B.fim < cob.ini ? RN[rede] + ": não há histórico coletado para " + P.B.label + " (os dados desta rede começam em " + dbr(cob.ini) + "), por isso a comparação não está disponível." : RN[rede] + ": sem publicações no período de comparação (" + P.B.label + "), por isso não há variação calculada.");
    });
    var rel = { cfg: cfg, creator: reg.nome, at: reg.at || null, interno: !!reg.interno, P: P, porRede: porRede, avisos: avisos, geradoEm: Date.now(), coleta: (D().ml() || {}).recebidoEm || null };
    rel.analise = analisar(rel);
    return rel;
  }

  /* textos de análise: fatos (observado), interpretações e hipóteses (estas só no interno) */
  function analisar(rel) {
    var F = [], I = [], H = [], Ps = [], fortes = [], atencao = [];
    Object.keys(rel.porRede).forEach(function (rede) {
      var r = rel.porRede[rede], A = r.A, B = r.B, pk = PRINC[rede], nome = RN[rede];
      if (A.n) F.push(nome + ": " + A.n + (A.n === 1 ? " publicação em " : " publicações em ") + rel.P.A.label + ", com " + fmt(A[pk]) + " " + PRINC_N[rede] + " no total" + (A[ALC[rede]] != null && ALC[rede] !== pk ? " e " + fmt(A[ALC[rede]]) + " de " + ALC_N[rede] : "") + ".");
      else F.push(nome + ": nenhuma publicação identificada em " + rel.P.A.label + ".");
      if (A.n && B.n) {
        var mA = A[pk] != null ? A[pk] / A.n : null, mB = B[pk] != null ? B[pk] / B.n : null, v = varia(mA, mB);
        if (v.pct != null) {
          F.push(nome + ": média de " + fmt(mA) + " " + PRINC_N[rede] + " por publicação, contra " + fmt(mB) + " em " + rel.P.B.label + " (" + (v.pct >= 0 ? "+" : "") + fmt(v.pct, 1) + "%).");
          if (A.n !== B.n) I.push(nome + ": o volume mudou de " + B.n + " para " + A.n + (A.n === 1 ? " publicação" : " publicações") + "; por isso a comparação mais justa é a média por publicação, não o total.");
          if (v.pct >= 20) fortes.push(nome + ": desempenho médio por publicação acima do período anterior.");
          if (v.pct <= -20) atencao.push(nome + ": média por publicação abaixo do período anterior (" + fmt(v.pct, 1) + "%).");
        }
      }
      if (r.top[0] && r.medianaA && A.n >= 3) {
        var t = valor(r.top[0], rede);
        if (t > r.medianaA * 2) I.push(nome + ": o principal destaque (" + fmt(t) + " " + PRINC_N[rede] + ") ficou bem acima da mediana do creator no período (" + fmt(r.medianaA) + "); o resultado do mês depende bastante desse conteúdo.");
      }
      if (r.formatos.length >= 2) {
        var fs = r.formatos.filter(function (f) { return f.n >= 2 && f.media != null; }).sort(function (a, b) { return b.media - a.media; });
        if (fs.length >= 2) H.push(nome + ": " + (FMT[fs[0].f] || fs[0].f) + " teve mediana de " + fmt(fs[0].media) + " " + PRINC_N[rede] + " contra " + fmt(fs[fs.length - 1].media) + " em " + (FMT[fs[fs.length - 1].f] || fs[fs.length - 1].f) + ". Amostra pequena: vale testar mais antes de concluir.");
      }
      if (r.medianaCanal && r.medianaA != null && r.nCanal >= 5) {
        var idx = r.medianaA / r.medianaCanal * 100;
        H.push(nome + " (referência interna): a mediana do creator equivale a " + (idx >= 200 ? fmt(idx / 100, 1) + " vezes a" : fmt(idx) + "% da") + " mediana de todos os posts da página no mesmo período (" + fmt(r.medianaA) + " × " + fmt(r.medianaCanal) + " " + PRINC_N[rede] + ").");
        if (idx >= 120) fortes.push(nome + ": conteúdo do creator acima da mediana da página.");
        if (idx <= 70) atencao.push(nome + ": conteúdo do creator abaixo da mediana da página no período.");
      }
      if (rede === "instagram" && A.n && A.salvos != null && A.compartilhamentos != null && A.alcance) {
        var sv = (A.salvos + A.compartilhamentos) / A.alcance * 100;
        I.push("Instagram: salvamentos e compartilhamentos somam " + fmtP(sv) + " do alcance, sinal de conteúdo útil para guardar e repassar.");
      }
      if (rede === "tiktok" && A.tempoMedio != null) I.push("TikTok: o tempo médio assistido foi de " + fmt(A.tempoMedio, 1) + " s por vídeo.");
      if (rede === "linkedin" && A.n && A.cliques != null && A.impressoes) I.push("LinkedIn: " + fmt(A.cliques) + " cliques em " + fmt(A.impressoes) + " impressões (" + fmtP(A.cliques / A.impressoes * 100) + ").");
    });
    /* próximos passos: concretos e sustentados pelos dados */
    Object.keys(rel.porRede).forEach(function (rede) {
      var r = rel.porRede[rede], nome = RN[rede];
      if (r.top[0]) Ps.push(nome + ": partir do tema do principal destaque (\"" + titulo(r.top[0]).slice(0, 70) + "\") para um novo conteúdo ou uma continuação.");
      var fs = r.formatos.filter(function (f) { return f.n >= 2 && f.media != null; }).sort(function (a, b) { return b.media - a.media; });
      if (fs.length >= 2) Ps.push(nome + ": repetir o formato " + (FMT[fs[0].f] || fs[0].f).toLowerCase() + ", que teve o melhor resultado médio, e comparar no próximo mês.");
      if (rede === "linkedin" && r.A.n && r.A.cliques != null && r.A.impressoes && r.A.cliques / r.A.impressoes < 0.01) Ps.push("LinkedIn: incluir uma chamada clara para o link (matéria ou material completo) para estimular cliques.");
      if (rede === "instagram" && r.A.n && r.A.alcance && r.A.salvos != null && r.A.salvos / r.A.alcance < 0.01) Ps.push("Instagram: testar conteúdos em formato de checklist ou passo a passo, que costumam ser salvos.");
    });
    if (!Ps.length) Ps.push("Manter a frequência de publicação e acompanhar o próximo mês para formar uma base de comparação.");
    return { fatos: F, interp: I, hipoteses: H, passos: Ps.slice(0, 6), fortes: fortes, atencao: atencao };
  }


  /* ---------- estado da tela, histórico e exportação ---------- */
  var S = { creator: "", rede: "todas", tipo: "mensal", mes: "", preset: "mes_anterior", a1: "", a2: "", b1: "", b2: "", versao: "externa", lote: {}, prevs: [], hist: null, notas: {}, msg: "" };
  var apiCol = function (col, id) { return "/api/dados/inteligencia-social/" + col + (id ? "/" + encodeURIComponent(id) : ""); };
  function carregarHist() {
    if (S.hist) return; S.hist = { carregando: true, docs: {} };
    Promise.all([fetch(apiCol("relatorios-creators"), { credentials: "same-origin" }).then(function (r) { return r.json(); }), fetch(apiCol("notas-creators"), { credentials: "same-origin" }).then(function (r) { return r.json(); })])
      .then(function (a) { S.hist = { docs: (a[0] && a[0].docs) || {} }; var n = (a[1] && a[1].docs) || {}; Object.keys(n).forEach(function (k) { S.notas[k] = n[k].texto || ""; }); })
      .catch(function () { S.hist = { erro: true, docs: {} }; }).then(redesenhar);
  }
  var idRel = function (rel, versao) { return (slug(rel.creator) + "_" + rel.cfg.tipo + "_" + rel.P.A.ini + "_" + rel.P.B.ini + "_" + (rel.cfg.rede || "todas") + "_" + (versao === "externa" ? "ext" : "int")).slice(0, 120); };
  function resumo(rel) { var o = {}; Object.keys(rel.porRede).forEach(function (r) { var x = rel.porRede[r]; o[r] = { n: x.A.n, principal: x.A[PRINC[r]], nB: x.B.n, principalB: x.B[PRINC[r]] }; }); return o; }
  function salvar(rel, versao) {
    var id = idRel(rel, versao), ant = S.hist && S.hist.docs[id];
    var doc = { creator: rel.creator, tipo: rel.cfg.tipo, versao: versao, rede: rel.cfg.rede || "todas", periodoA: rel.P.A, periodoB: rel.P.B, cfg: rel.cfg, geradoEm: rel.geradoEm, coleta: rel.coleta, fonte: "mLabs (coleta diária)", resumo: resumo(rel), versaoDoc: ((ant && ant.versaoDoc) || 0) + 1 };
    return fetch(apiCol("relatorios-creators", id), { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(doc) })
      .then(function (r) { if (!r.ok) throw new Error(); if (S.hist) S.hist.docs[id] = Object.assign({}, doc, { atualizadoEm: Date.now() }); return doc.versaoDoc; });
  }
  function salvarNota(nome, texto) {
    S.notas[slug(nome)] = texto;
    return fetch(apiCol("notas-creators", slug(nome)), { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ creator: nome, texto: texto.slice(0, 20000) }) });
  }
  function pdf(rel, versao) {
    var w = window.open("", "_blank");
    if (!w) { alertaMsg("O navegador bloqueou a janela do PDF. Permita pop-ups para o Hub e tente de novo."); return; }
    var titulo = (versao === "externa" ? "" : "INTERNO - ") + "Relatorio " + rel.creator + " - " + rel.P.A.label;
    w.document.open();
    w.document.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc(titulo) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@600;700&family=Open+Sans:wght@400;600;700&display=swap"><style>@page{size:A4;margin:14mm}body{margin:0;padding:18px;background:#fff}' + CSS + "@media print{body{padding:0}a{color:#3E77DB}}</style></head><body>" + render(rel, versao, versao === "interna" ? S.notas[slug(rel.creator)] : "") + "</body></html>");
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* o usuário pode imprimir pelo menu */ } }, 700);
  }
  function csv(rel) {
    var linhas = [["Creator", "Rede", "Período", "Data", "Formato", "Publicação", "Link", "Alcance", "Impressões", "Visualizações", "Curtidas/reações", "Comentários", "Compartilhamentos", "Salvamentos", "Cliques", "Interações", "Tempo médio (s)"]];
    Object.keys(rel.porRede).forEach(function (r) { var x = rel.porRede[r]; [["A", x.postsA], ["B", x.postsB]].forEach(function (pp) { pp[1].forEach(function (p) { linhas.push([rel.creator, RN[r], pp[0] === "A" ? rel.P.A.label : rel.P.B.label, p.dia, FMT[p.formato] || p.formato || "", titulo(p), p.link || "", p.alcance, p.impressoes, p.views, p.curtidas, p.comentarios, p.compartilhamentos, p.salvos, p.cliques, p.interacoes, p.tempoMedio]); }); }); });
    var txt = "﻿" + linhas.map(function (l) { return l.map(function (v) { v = v == null ? "" : String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(";"); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/csv;charset=utf-8" })); a.download = "creator-" + slug(rel.creator) + "-" + rel.P.A.ini + "-interno.csv"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function alertaMsg(t) { S.msg = t; redesenhar(); }
  function redesenhar() { var d = D(); if (d) d.atualizar(); }

  /* ---------- página pública do creator (link secreto, meses publicados pela equipe) ---------- */
  var PT = { carregando: false, links: null, publicados: {}, erro: false, msg: "" };
  function carregarPortal(forcar) {
    if (PT.carregando || (PT.links && !forcar)) return; PT.carregando = true;
    fetch("/api/creators-portal", { credentials: "same-origin" }).then(function (r) { return r.json(); })
      .then(function (x) { PT.links = (x && x.links) || []; PT.publicados = (x && x.publicados) || {}; PT.erro = !x || !!x.erro; })
      .catch(function () { PT.links = PT.links || []; PT.erro = true; }).then(function () { PT.carregando = false; redesenhar(); });
  }
  function portal(corpo) {
    return fetch("/api/creators-portal", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().then(function (x) { if (!r.ok) throw new Error((x && x.erro) || "Falha"); return x; }); });
  }
  var urlLink = function (l) { return location.origin + "/creator/" + l.token; };
  var linkDe = function (nome) { return (PT.links || []).filter(function (l) { return l.slug === slug(nome); })[0] || null; };
  function secPortal() {
    var nome = S.creator, l = linkDe(nome), pub = (PT.publicados[slug(nome)] || {}).meses || {}, ms = Object.keys(pub).sort().reverse();
    var h = '<section class="sec panel pad"><div class="sec-h"><div><span class="q">Link para o creator</span><h2>Página de ' + esc(nome) + "</h2></div></div>";
    if (PT.links === null) return h + '<div class="xs muted">Carregando…</div></section>';
    if (PT.erro) h += '<div class="note warn">Não foi possível consultar as páginas dos creators agora.</div>';
    h += '<p class="xs muted" style="margin:0 0 8px">O creator vê só os meses que vocês publicarem aqui, na versão externa, com a evolução mês a mês. Cada mês publicado fica guardado como foi publicado. O Hub não envia nada: copie o link e envie você.</p>';
    h += l ? '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><input class="sel" readonly id="rlLink" value="' + esc(urlLink(l)) + '" style="flex:1;min-width:260px"><button type="button" class="btn sm pri" data-rlportal="copiar">Copiar link</button><a class="btn sm" href="' + esc(urlLink(l)) + '" target="_blank" rel="noopener noreferrer">Ver como o creator</a><button type="button" class="btn sm" data-rlportal="trocar">Trocar link</button><button type="button" class="btn sm" data-rlportal="desativar">Desativar</button></div>' +
      '<div class="xs muted" style="margin-top:6px">Criado em ' + new Date(l.criadoEm).toLocaleDateString("pt-BR") + " por " + esc(l.criadoPor) + " · " + (l.ultimoAcesso ? "último acesso do link em " + new Date(l.ultimoAcesso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "ainda não foi aberto") + "</div>"
      : '<button type="button" class="btn sm pri" data-rlportal="link">Criar link do creator</button>';
    h += '<h3 style="margin:14px 0 6px;font-size:14px">Meses publicados</h3>' + (ms.length ? '<div class="tw"><table><thead><tr><th>Mês</th><th>Publicado em</th><th>Por</th><th>Versão</th><th></th></tr></thead><tbody>' + ms.map(function (m) { var x = pub[m]; return "<tr><td><b>" + esc(nomeMes(m)) + "</b></td><td>" + new Date(x.publicadoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + "</td><td>" + esc(x.publicadoPor) + "</td><td>v" + x.versao + '</td><td><button type="button" class="btn sm" data-rlunpub="' + esc(m) + '">Despublicar</button></td></tr>'; }).join("") + "</tbody></table></div>" : '<div class="xs muted">Nenhum mês publicado. Gere o relatório mensal com todas as redes, confira a prévia e use "Publicar na página do creator".</div>');
    if (PT.msg) h += '<div class="note" style="margin-top:8px">' + esc(PT.msg) + "</div>";
    return h + "</section>";
  }
  var podePublicar = function (rel) { return rel.cfg.tipo === "mensal" && (rel.cfg.rede || "todas") === "todas" && rel.P.A.fim < hojeIso(); };
  function publicar(pv) {
    var rel = pv.rel, mes = rel.P.A.ini.slice(0, 7), ja = ((PT.publicados[slug(rel.creator)] || {}).meses || {})[mes];
    if (!podePublicar(rel)) { S.msg = "Só é possível publicar o relatório mensal de um mês já encerrado, com todas as redes."; return redesenhar(); }
    if (!window.confirm((ja ? "Substituir a versão publicada de " : "Publicar ") + rel.P.A.label + " na página de " + rel.creator + "?\n\nO creator passa a ver este relatório (versão externa) pelo link dele.")) return;
    var enviar = JSON.parse(JSON.stringify(rel));
    Object.keys(enviar.porRede).forEach(function (r) { var x = enviar.porRede[r]; x.postsA = []; x.postsB = []; x.baixo = []; x.medianaCanal = null; });
    enviar.analise.hipoteses = []; enviar.analise.fortes = []; enviar.analise.atencao = [];
    portal({ acao: "publicar", creator: rel.creator, mes: mes, rel: enviar })
      .then(function (x) { pv.publicado = x.versao; PT.msg = rel.P.A.label + " publicado na página de " + rel.creator + "." + (linkDe(rel.creator) ? "" : " Crie o link para enviar ao creator."); carregarPortal(true); })
      .catch(function (e) { S.msg = "Não foi possível publicar: " + e.message; redesenhar(); });
  }

  function view(creatorFiltro) {
    var d = D(); if (!d) return "";
    var ml = d.ml();
    carregarHist(); carregarPortal();
    if (!ml) return '<div class="panel pad"><div class="skel" style="width:40%"></div><div class="skel" style="margin-top:10px"></div></div>';
    if (!ml.disponivel) return '<div class="note warn">Ainda não chegou nenhuma coleta da mLabs ao Hub. Os relatórios usam essa coleta diária.</div>';
    var nomes = nomesCreators();
    if (creatorFiltro && registro()[creatorFiltro] && !S.creator) S.creator = creatorFiltro;
    if (!S.mes) S.mes = mesAnt(hojeIso().slice(0, 7), 1);
    var cnt = {}; nomes.forEach(function (n) { cnt[n] = postsDo(n).length; });
    var sel = function (id, arr, cur) { return '<select class="sel" id="' + id + '">' + arr.map(function (a) { return '<option value="' + esc(a[0]) + '"' + (a[0] === cur ? " selected" : "") + ">" + esc(a[1]) + "</option>"; }).join("") + "</select>"; };
    var meses = []; for (var k = 0; k < 14; k++) { var m = mesAnt(hojeIso().slice(0, 7), k); meses.push([m, nomeMes(m) + (k === 0 ? " (em andamento)" : "")]); }
    var passo = 0, st = function () { return ++passo; };
    var h = '<section class="sec panel pad"><div class="sec-h"><div><span class="q">Relatórios de creators</span><h2>Gerar relatório</h2><p class="xs muted" style="margin-top:4px">Dados da mLabs (coleta de ' + new Date(ml.recebidoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + "). Cada relatório é individual: o arquivo para o creator nunca inclui outros creators.</p></div></div>" +
      '<style>.rlform{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px;margin-top:6px}.rlform .campo{display:flex;flex-direction:column;gap:5px;min-width:0}.rlform .campo>b{font-size:12.5px;color:var(--ink)}.rlform .campo>b i{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:var(--ink);color:#fff;font-style:normal;font-size:11px;margin-right:6px}.rlform .campo small{font-size:11.5px;color:var(--muted);line-height:1.4}.rlform .sel{width:100%;min-width:0;max-width:100%;box-sizing:border-box}.rlform .datas{display:flex;gap:6px;align-items:center}.rlform .datas .sel{flex:1}.rlresumo{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:16px;padding:12px 14px;border-radius:10px;background:var(--surface-2,#F4F6F8);border:1px solid var(--line)}.rlresumo span{font-size:13px;color:var(--ink)}@media(max-width:760px){.rlform{grid-template-columns:1fr}}</style>' +
      '<div class="rlform">' +
      '<label class="campo"><b><i>' + st() + '</i>Creator</b>' + sel("rlC", [["", "Escolha um creator…"]].concat(nomes.map(function (n) { return [n, n + " · " + cnt[n] + " posts"]; })), S.creator) + "<small>Só aparecem posts identificados pelo nome, @ ou quadro do creator.</small></label>" +
      '<label class="campo"><b><i>' + st() + '</i>Redes</b>' + sel("rlR", [["todas", "Todas as redes"]].concat(REDES.map(function (r) { return [r, "Só " + RN[r]]; })), S.rede) + "<small>Cada rede aparece separada; os números nunca são somados entre redes.</small></label>" +
      '<label class="campo"><b><i>' + st() + '</i>Tipo de relatório</b>' + sel("rlT", [["mensal", "Mensal (mês × mês anterior)"], ["comparativo", "Comparativo (escolher períodos)"]], S.tipo) + "<small>" + (S.tipo === "mensal" ? "O mensal é o que pode ser publicado na página do creator." : "Compare meses, 30 dias ou datas personalizadas.") + "</small></label>" +
      (S.tipo === "comparativo" ? '<label class="campo"><b><i>' + st() + '</i>Comparar</b>' + sel("rlP", [["mes_anterior", "Mês × mês anterior"], ["mes_ano", "Mês × mesmo mês do ano anterior"], ["30d", "Últimos 30 dias × 30 anteriores"], ["pers", "Datas personalizadas"]], S.preset) + "</label>" : "") +
      (S.tipo === "mensal" || S.preset === "mes_anterior" || S.preset === "mes_ano" ? '<label class="campo"><b><i>' + st() + '</i>Mês</b>' + sel("rlM", meses, S.mes) + "<small>Meses em andamento ficam marcados como parciais.</small></label>" : "") +
      (S.tipo === "comparativo" && S.preset === "pers" ? '<label class="campo"><b><i>' + st() + '</i>Período principal</b><span class="datas"><input type="date" class="sel" id="rlA1" value="' + esc(S.a1) + '">até<input type="date" class="sel" id="rlA2" value="' + esc(S.a2) + '"></span></label><label class="campo"><b><i>' + st() + '</i>Comparar com</b><span class="datas"><input type="date" class="sel" id="rlB1" value="' + esc(S.b1) + '">até<input type="date" class="sel" id="rlB2" value="' + esc(S.b2) + '"></span></label>' : "") +
      '<div class="campo"><b><i>' + st() + '</i>Versão</b><div class="segsrc" style="align-self:flex-start"><button type="button" class="' + (S.versao === "externa" ? "on" : "") + '" data-rlv="externa">Para o creator</button><button type="button" class="' + (S.versao === "interna" ? "on" : "") + '" data-rlv="interna">Interna (equipe)</button></div><small>' + (S.versao === "externa" ? "Sem referências internas, hipóteses ou dados de outros creators." : "Inclui comparação com a página, hipóteses e observações. Não enviar ao creator.") + "</small></div>" +
      "</div>" +
      '<div class="rlresumo"><span>' + (S.creator ? "<b>" + esc(S.creator) + "</b> · " + (S.tipo === "mensal" ? "mensal de " + esc(nomeMes(S.mes)) : "comparativo") + " · " + (S.rede === "todas" ? "todas as redes" : esc(RN[S.rede])) + " · " + (S.versao === "externa" ? "para o creator" : "interna") : "Escolha um creator para começar.") + '</span><button type="button" class="btn pri" data-rl="gerar"' + (S.creator ? "" : " disabled") + ">Gerar prévia</button></div>" +
      '<details style="margin-top:10px"><summary class="xs" style="cursor:pointer;font-weight:700">Gerar para vários creators de uma vez</summary><div class="chips" style="margin-top:8px">' + nomes.filter(function (n) { return cnt[n]; }).map(function (n) { return '<label class="tag" style="cursor:pointer"><input type="checkbox" data-rllote="' + esc(n) + '"' + (S.lote[n] ? " checked" : "") + "> " + esc(n) + "</label>"; }).join("") + '</div><button type="button" class="btn sm" style="margin-top:8px" data-rl="lote">Gerar prévias individuais dos selecionados</button></details>' +
      (S.msg ? '<div class="note warn" style="margin-top:10px">' + esc(S.msg) + "</div>" : "") + "</section>";
    if (S.creator) h += secPortal();
    /* observações internas do creator */
    if (S.creator) h += '<section class="sec panel pad"><div class="sec-h"><div><span class="q">Somente na versão interna</span><h2>Observações da equipe sobre ' + esc(S.creator) + '</h2></div><button type="button" class="btn sm" data-rl="nota">Salvar observações</button></div><textarea id="rlNota" class="sel" style="width:100%;min-height:70px" placeholder="Combinados da parceria, contexto do mês, pontos para conversar…">' + esc(S.notas[slug(S.creator)] || "") + "</textarea></section>";
    /* prévias */
    S.prevs.forEach(function (pv, i) {
      h += '<section class="sec panel pad" style="border:2px solid ' + (pv.versao === "interna" ? "#F5B5AE" : "#C9DBF7") + '"><div class="sec-h"><div><span class="q">Prévia ' + (pv.versao === "interna" ? "· versão interna" : "· versão para o creator") + "</span><h2>" + esc(pv.rel.creator) + '</h2></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn pri" data-rlpdf="' + i + '">Exportar PDF</button>' + (pv.versao === "interna" ? '<button type="button" class="btn" data-rlcsv="' + i + '">Baixar CSV (interno)</button>' : "") + '<button type="button" class="btn" data-rlsalvar="' + i + '">Salvar no histórico</button>' + (pv.versao === "externa" && podePublicar(pv.rel) ? '<button type="button" class="btn" data-rlpub="' + i + '">' + (pv.publicado ? "Publicado (v" + pv.publicado + ")" : "Publicar na página do creator") + "</button>" : "") + '<button type="button" class="btn" data-rlfechar="' + i + '">Fechar</button></div></div>' +
        (pv.salvo ? '<div class="note">Salvo no histórico (versão ' + pv.salvo + ").</div>" : "") +
        (pv.versao === "externa" ? '<div class="note xs">O PDF abre em uma nova janela: escolha "Salvar como PDF". O Hub não envia e-mails; o arquivo fica pronto para você enviar individualmente ao creator.</div>' : "") +
        "<style>" + CSS + '</style><div style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:18px;max-width:900px">' + render(pv.rel, pv.versao, pv.versao === "interna" ? S.notas[slug(pv.rel.creator)] : "") + "</div></section>";
    });
    /* histórico */
    var docs = (S.hist && S.hist.docs) || {}, ids = Object.keys(docs).filter(function (k) { return !S.creator || docs[k].creator === S.creator; }).sort(function (a, b) { return (docs[b].atualizadoEm || docs[b].geradoEm || 0) - (docs[a].atualizadoEm || docs[a].geradoEm || 0); });
    h += '<section class="sec panel pad"><div class="sec-h"><div><span class="q">Histórico</span><h2>Relatórios gerados' + (S.creator ? " · " + esc(S.creator) : "") + "</h2></div></div>" +
      (S.hist && S.hist.carregando ? '<div class="xs muted">Carregando…</div>' : S.hist && S.hist.erro ? '<div class="note warn">Não foi possível ler o histórico agora.</div>' : !ids.length ? '<div class="xs muted">Nenhum relatório salvo ainda.</div>' :
        '<div class="tw"><table><thead><tr><th>Creator</th><th>Tipo</th><th>Período</th><th>Rede</th><th>Versão</th><th>Gerado em</th><th>Por</th><th></th></tr></thead><tbody>' + ids.slice(0, 80).map(function (k) { var x = docs[k]; return "<tr><td><b>" + esc(x.creator) + "</b></td><td>" + (x.tipo === "mensal" ? "Mensal" : "Comparativo") + "</td><td>" + esc(x.periodoA && x.periodoA.label) + (x.tipo === "comparativo" ? " × " + esc(x.periodoB && x.periodoB.label) : "") + "</td><td>" + esc(x.rede === "todas" ? "Todas" : RN[x.rede] || x.rede) + "</td><td>" + (x.versao === "interna" ? '<span class="st">Interna</span>' : '<span class="st good">Creator</span>') + " v" + (x.versaoDoc || 1) + "</td><td>" + new Date(x.geradoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + '</td><td class="xs">' + esc(x.editadoPor || x.criadoPor || "") + '</td><td><button type="button" class="lnk" data-rlhist="' + esc(k) + '">Gerar novamente</button></td></tr>'; }).join("") + "</tbody></table></div>") +
      '<p class="xs muted" style="margin-top:6px">Ao gerar novamente, os números podem ser diferentes do original: as redes continuam atualizando as métricas dos posts.</p></section>';
    return h;
  }

  function cfgAtual(nome) { return { creator: nome || S.creator, rede: S.rede, tipo: S.tipo, mes: S.mes, preset: S.tipo === "mensal" ? "mes_anterior" : S.preset, a1: S.a1, a2: S.a2, b1: S.b1, b2: S.b2 }; }
  function gerar(nomes) {
    S.msg = "";
    if (S.tipo === "comparativo" && S.preset === "pers" && !(S.a1 && S.a2 && S.b1 && S.b2)) { S.msg = "Preencha as datas dos dois períodos."; return redesenhar(); }
    S.prevs = nomes.map(function (n) { return { rel: montar(cfgAtual(n)), versao: S.versao }; });
    redesenhar();
  }

  document.addEventListener("change", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#crBody")) return;
    var map = { rlC: "creator", rlR: "rede", rlT: "tipo", rlP: "preset", rlM: "mes", rlA1: "a1", rlA2: "a2", rlB1: "b1", rlB2: "b2" };
    if (map[t.id]) { S[map[t.id]] = t.value; if (t.id === "rlC") S.prevs = []; redesenhar(); }
    if (t.dataset && t.dataset.rllote != null) S.lote[t.dataset.rllote] = t.checked;
  });
  document.addEventListener("click", function (e) {
    var t = e.target; if (!t.closest || !t.closest("#crBody")) return;
    var b;
    if ((b = t.closest("[data-rlv]"))) { S.versao = b.dataset.rlv; S.prevs = S.prevs.map(function (p) { return { rel: p.rel, versao: S.versao }; }); return redesenhar(); }
    if ((b = t.closest("[data-rl]"))) {
      var a = b.dataset.rl;
      if (a === "gerar") { if (!S.creator) { S.msg = "Escolha um creator."; return redesenhar(); } return gerar([S.creator]); }
      if (a === "lote") { var ns = Object.keys(S.lote).filter(function (k) { return S.lote[k]; }); if (!ns.length) { S.msg = "Marque pelo menos um creator."; return redesenhar(); } return gerar(ns); }
      if (a === "nota") { var ta = document.getElementById("rlNota"); salvarNota(S.creator, ta ? ta.value : "").then(function (r) { S.msg = r.ok ? "" : "Não foi possível salvar as observações."; redesenhar(); }); return; }
    }
    if ((b = t.closest("[data-rlpdf]"))) { var pv = S.prevs[+b.dataset.rlpdf]; if (!pv) return; pdf(pv.rel, pv.versao); salvar(pv.rel, pv.versao).then(function (v) { pv.salvo = v; redesenhar(); }).catch(function () {}); return; }
    if ((b = t.closest("[data-rlcsv]"))) { var pc = S.prevs[+b.dataset.rlcsv]; if (pc && pc.versao === "interna") csv(pc.rel); return; }
    if ((b = t.closest("[data-rlsalvar]"))) { var ps = S.prevs[+b.dataset.rlsalvar]; if (!ps) return; salvar(ps.rel, ps.versao).then(function (v) { ps.salvo = v; redesenhar(); }).catch(function () { S.msg = "Não foi possível salvar no histórico."; redesenhar(); }); return; }
    if ((b = t.closest("[data-rlfechar]"))) { S.prevs.splice(+b.dataset.rlfechar, 1); return redesenhar(); }
    if ((b = t.closest("[data-rlhist]"))) { var x = S.hist.docs[b.dataset.rlhist]; if (!x || !x.cfg) return; Object.assign(S, { creator: x.cfg.creator, rede: x.cfg.rede || "todas", tipo: x.cfg.tipo, mes: x.cfg.mes, preset: x.cfg.preset, a1: x.cfg.a1 || "", a2: x.cfg.a2 || "", b1: x.cfg.b1 || "", b2: x.cfg.b2 || "", versao: x.versao }); gerar([x.cfg.creator]); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((b = t.closest("[data-rlpub]"))) { var pp = S.prevs[+b.dataset.rlpub]; if (pp) publicar(pp); return; }
    if ((b = t.closest("[data-rlunpub]"))) { var mu = b.dataset.rlunpub; if (!window.confirm("Despublicar " + nomeMes(mu) + " da página de " + S.creator + "? O creator deixa de ver este mês.")) return; portal({ acao: "despublicar", creator: S.creator, mes: mu }).then(function () { PT.msg = nomeMes(mu) + " despublicado."; carregarPortal(true); }).catch(function (e) { PT.msg = "Não foi possível despublicar: " + e.message; redesenhar(); }); return; }
    if ((b = t.closest("[data-rlportal]"))) {
      var ac = b.dataset.rlportal;
      if (ac === "copiar") { var inp = document.getElementById("rlLink"); if (inp) { (navigator.clipboard ? navigator.clipboard.writeText(inp.value) : Promise.reject()).then(function () { PT.msg = "Link copiado."; redesenhar(); }).catch(function () { inp.select(); PT.msg = "Selecione e copie o link (Ctrl/Cmd + C)."; redesenhar(); }); } return; }
      if (ac === "trocar" && !window.confirm("Trocar o link de " + S.creator + "? O link atual para de funcionar e será preciso enviar o novo.")) return;
      if (ac === "desativar" && !window.confirm("Desativar o link de " + S.creator + "? A página deixa de abrir até vocês criarem um novo link. Os meses publicados continuam guardados.")) return;
      portal({ acao: ac, creator: S.creator }).then(function () { PT.msg = ac === "link" ? "Link criado." : ac === "trocar" ? "Link trocado. O anterior não funciona mais." : "Link desativado."; carregarPortal(true); }).catch(function (e) { PT.msg = "Não foi possível concluir: " + e.message; redesenhar(); });
      return;
    }
    if ((b = t.closest("[data-crrel]"))) { S.creator = b.dataset.crrel; S.prevs = []; D().irPara(S.creator); }
  });

  window.__cisCrRel = { view: view, montar: montar, render: render, postsDo: postsDo };
})();
