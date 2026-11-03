/*
 * Centro de Inteligência Social — aba Creators.
 * Fonte 1 (real): ClickUp "Social dia a dia" — conteúdos com tag "creators" ou campo "Creator/ Autor do conteúdo".
 * Fonte 2 (real): API oficial do YouTube (via Hub) — métricas, link e miniatura dos vídeos.
 * Fonte 3 (real, quando conectada): Instagram e Facebook (via Hub, /api/meta) — link, prévia e métricas dos posts.
 */
(function () {
  var SNAP = "01/10/2026";
  var CR = [{"id": "86e1jd8n0", "t": "Apartamento com 400 gatos", "s": "impulsionado", "d": "2026-06-07", "h": "04:00", "nets": ["facebook", "instagram", "tiktok", "youtube"], "creator": null, "at": null, "interno": false}, {"id": "86e1t0p5t", "t": "Tentativa de estupro", "s": "impulsionar", "d": "2026-06-09", "h": "18:00", "nets": ["facebook", "instagram"], "creator": null, "at": null, "interno": false}, {"id": "86e1fz9nv", "t": "Dia do Porteiro", "s": "Closed", "d": "2026-06-09", "h": "09:00", "nets": ["facebook", "linkedin", "instagram"], "creator": null, "at": null, "interno": false}, {"id": "86e1k0nyx", "t": "[Podcast] Entre Muros #10", "s": "impulsionar", "d": "2026-06-14", "h": "20:00", "nets": ["instagram", "tiktok", "youtube", "facebook"], "creator": null, "at": null, "interno": false}, {"id": "86e1jbtf1", "t": "[Podcast] Condomínio na real", "s": "impulsionar", "d": "2026-06-17", "h": "09:00", "nets": ["youtube", "tiktok", "instagram", "facebook"], "creator": null, "at": null, "interno": false}, {"id": "86e1vgtxd", "t": "Aluguel por temporada", "s": "impulsionado", "d": "2026-06-21", "h": "18:00", "nets": ["tiktok", "instagram", "facebook", "youtube"], "creator": null, "at": null, "interno": false}, {"id": "86e1p7a2z", "t": "Reuniões com colaboradores", "s": "impulsionado", "d": "2026-06-23", "h": "18:00", "nets": ["facebook", "instagram", "linkedin"], "creator": null, "at": null, "interno": false}, {"id": "86e1uzy0y", "t": "Reciprocidade", "s": "impulsionado", "d": "2026-06-24", "h": "18:00", "nets": [], "creator": null, "at": null, "interno": false}, {"id": "86e1hwzc0", "t": "[Quadros] Márcio me ajuda #12", "s": "impulsionar", "d": "2026-06-25", "h": "18:00", "nets": [], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e21gzj9", "t": "Entre Muros", "s": "impulsionar", "d": "2026-06-26", "h": "04:00", "nets": [], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e22m6ru", "t": "SOS Assembleias #4", "s": "impulsionado", "d": "2026-07-01", "h": "18:00", "nets": [], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e23gyfx", "t": "El Nino", "s": "impulsionar", "d": "2026-07-06", "h": "18:00", "nets": ["instagram", "facebook", "tiktok"], "creator": "Beatriz Quintas", "at": null, "interno": true}, {"id": "86e24wx2m", "t": "Group Day 2026", "s": "Closed", "d": "2026-07-09", "h": "09:00", "nets": [], "creator": "Julio Paim", "at": "@juliopaim_sindiconet", "interno": true}, {"id": "86e28hd67", "t": "Entre Muros", "s": "impulsionar", "d": "2026-07-10", "h": "18:00", "nets": ["youtube", "tiktok", "instagram", "facebook"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e28gdey", "t": "Animais em condomínios", "s": "impulsionar", "d": "2026-07-13", "h": "18:00", "nets": ["instagram", "facebook", "tiktok"], "creator": "Catarina Anderáos", "at": "@vouchamarasindica", "interno": true}, {"id": "86e22m78j", "t": "SOS Assembleias #5", "s": "impulsionado", "d": "2026-07-15", "h": "18:00", "nets": ["youtube", "tiktok", "instagram", "facebook"], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e1qy53b", "t": "Leis de segurança", "s": "impulsionar", "d": "2026-07-15", "h": "12:00", "nets": ["facebook", "instagram"], "creator": "Laura Suárez", "at": null, "interno": false}, {"id": "86e24wzv4", "t": "Perfis comportamentais - Extrovertidos e introvertidos", "s": "impulsionar", "d": "2026-07-16", "h": "18:00", "nets": ["linkedin", "instagram", "facebook"], "creator": "Fabio Interaminense", "at": "@sindicocomproposito", "interno": false}, {"id": "86e1jbuvd", "t": "Infestação de ratos", "s": "impulsionar", "d": "2026-07-17", "h": "18:00", "nets": ["facebook", "instagram"], "creator": "Amanda Accioli", "at": "@acciolicondominial", "interno": false}, {"id": "86e224kqm", "t": "Vagas especiais", "s": "impulsionar", "d": "2026-07-21", "h": "04:00", "nets": ["instagram", "facebook"], "creator": null, "at": null, "interno": false}, {"id": "86e2ayvyc", "t": "Planejamento semestral", "s": "impulsionar", "d": "2026-07-22", "h": "18:00", "nets": ["instagram", "facebook", "linkedin"], "creator": "Catarina Anderáos", "at": "@vouchamarasindica", "interno": true}, {"id": "86e2ayw4h", "t": "Segurança com IA", "s": "agendado/ postado", "d": "2026-07-27", "h": "18:00", "nets": ["youtube", "instagram", "tiktok", "facebook"], "creator": "Beatriz Quintas", "at": null, "interno": true}, {"id": "86e2e069z", "t": "SOS Assembleias #6", "s": "agendado/ postado", "d": "2026-07-29", "h": "18:00", "nets": ["tiktok", "instagram", "facebook", "youtube"], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e22me7j", "t": "KPIs", "s": "agendado/ postado", "d": "2026-07-29", "h": "09:00", "nets": ["instagram", "facebook", "linkedin"], "creator": "Leo Mascarenhas", "at": "@leo_diniz_mascarenhas", "interno": false}, {"id": "86e1m4njm", "t": "Palestra Julio - Evento CondoConta", "s": "agendado/ postado", "d": "2026-07-30", "h": "09:00", "nets": ["youtube", "tiktok", "facebook", "instagram", "linkedin"], "creator": "Julio Paim", "at": "@juliopaim_sindiconet", "interno": true}, {"id": "86e28herk", "t": "Entre Muros", "s": "agendado/ postado", "d": "2026-07-31", "h": "18:00", "nets": ["youtube", "instagram", "facebook", "tiktok"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e3b1rd5", "t": "STJ VAI DECIDIR O FUTURO DO AIRBNB NOS CONDOMÍNIOS | SíndicoNet Creators", "s": "impulsionar", "d": "2026-08-03", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e1jbvae", "t": "Autoridade do síndico", "s": "agendado/ postado", "d": "2026-08-05", "h": "09:00", "nets": ["instagram", "linkedin", "facebook"], "creator": "Rose Brandão", "at": "@rosebrandaosindica", "interno": false}, {"id": "86e28hf5m", "t": "Gestão de encomendas com IA", "s": "agendado/ postado", "d": "2026-08-06", "h": "09:00", "nets": ["facebook", "instagram"], "creator": "Ana Rita", "at": null, "interno": false}, {"id": "86e2jbe36", "t": "Entre Muros", "s": "agendado/ postado", "d": "2026-08-07", "h": "18:00", "nets": ["instagram", "facebook", "tiktok", "youtube"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e2npp2v", "t": "Inteligência artificial", "s": "agendado/ postado", "d": "2026-08-09", "h": "09:00", "nets": [], "creator": "Vera Rogato", "at": "@asindica.verarogato", "interno": false}, {"id": "86e2jbavb", "t": "Reputação do síndico", "s": "agendado/ postado", "d": "2026-08-10", "h": "04:00", "nets": ["facebook", "instagram", "linkedin"], "creator": "Freela", "at": null, "interno": true}, {"id": "86e3b1v27", "t": "PERFIS COMPORTAMENTAIS NO CONDOMÍNIO: SENSORIAIS E INTUITIVOS | SíndicoNet Creators", "s": "impulsionar", "d": "2026-08-10", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2qxfzj", "t": "Marcio Me Ajuda #13", "s": "agendado/ postado", "d": "2026-08-13", "h": "18:00", "nets": ["instagram", "facebook", "tiktok", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2mnxrb", "t": "Em movimento #1", "s": "agendado/ postado", "d": "2026-08-14", "h": "12:30", "nets": ["facebook", "instagram"], "creator": "Rodrigo Della Rocca", "at": "@rodrigodellarocca", "interno": false}, {"id": "86e2jbdne", "t": "Imóvel sem registro", "s": "agendado/ postado", "d": "2026-08-14", "h": "18:00", "nets": ["facebook", "instagram", "linkedin"], "creator": "Fernando Zito", "at": "@fernandozito", "interno": false}, {"id": "86e3b1z4g", "t": "CRITÉRIOS DE RATEIO NO CONDOMÍNIO | SíndicoNet Creators", "s": "impulsionar", "d": "2026-08-17", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2rttdq", "t": "Engenheira sem filtro", "s": "agendado/ postado", "d": "2026-08-18", "h": "18:00", "nets": ["tiktok", "facebook", "youtube", "instagram"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e2hfg53", "t": "Quem aprova as novas regras para os condomínios", "s": "agendado/ postado", "d": "2026-08-18", "h": "09:00", "nets": ["instagram", "facebook", "linkedin"], "creator": "Laura Suárez", "at": null, "interno": false}, {"id": "86e2wqwvn", "t": "Marcio Me Ajuda #15", "s": "agendado/ postado", "d": "2026-08-20", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2tuqwh", "t": "Perfis comportamentais", "s": "agendado/ postado", "d": "2026-08-20", "h": "09:00", "nets": ["instagram", "facebook", "linkedin", "tiktok", "youtube"], "creator": "Fabio Interaminense", "at": "@sindicocomproposito", "interno": false}, {"id": "86e30u8ym", "t": "O QUE A AVIAÇÃO PODE ENSINAR AOS CONDOMÍNIOS? | SíndicoNet Creators", "s": "impulsionar", "d": "2026-08-24", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2w0yz9", "t": "Branded residences", "s": "agendado/ postado", "d": "2026-08-25", "h": "18:00", "nets": ["facebook", "linkedin", "instagram"], "creator": "Wendy Tavares", "at": "@clubewcondo", "interno": false}, {"id": "86e2rta77", "t": "SOS Assembleias #8", "s": "agendado/ postado", "d": "2026-08-26", "h": "18:00", "nets": [], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e2w0yhr", "t": "Voepass", "s": "agendado/ postado", "d": "2026-08-26", "h": "09:00", "nets": ["facebook", "linkedin", "instagram"], "creator": "Leo Mascarenhas", "at": "@leo_diniz_mascarenhas", "interno": false}, {"id": "86e2zakqp", "t": "Engenheira sem filtro #5", "s": "agendado/ postado", "d": "2026-08-27", "h": "18:00", "nets": ["youtube", "facebook", "instagram", "tiktok"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e2mq44h", "t": "Em movimento #2", "s": "agendado/ postado", "d": "2026-08-28", "h": "09:00", "nets": ["tiktok", "instagram", "facebook", "youtube"], "creator": "Rodrigo Della Rocca", "at": "@rodrigodellarocca", "interno": false}, {"id": "86e2rt8ut", "t": "Entre Muros", "s": "agendado/ postado", "d": "2026-08-28", "h": "18:00", "nets": ["facebook", "youtube", "instagram", "tiktok"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e2ygck5", "t": "Chico Felitti", "s": "agendado/ postado", "d": "2026-08-31", "h": "09:00", "nets": ["facebook", "instagram"], "creator": "Catarina Anderáos", "at": "@vouchamarasindica", "interno": true}, {"id": "86e3b22nb", "t": "PERFIS COMPORTAMENTAIS NO CONDOMÍNIO: RACIONAIS E EMOCIONAIS | SíndicoNet Creators", "s": "impulsionar", "d": "2026-08-31", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2zegmp", "t": "Engenheira sem filtro #6", "s": "agendado/ postado", "d": "2026-09-01", "h": "18:00", "nets": ["youtube", "facebook", "instagram", "tiktok"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e2jbczt", "t": "Síndica cerimonialista", "s": "agendado/ postado", "d": "2026-09-02", "h": "18:00", "nets": ["facebook", "instagram", "linkedin"], "creator": "Amanda Accioli", "at": "@acciolicondominial", "interno": false}, {"id": "86e30rpcr", "t": "Marcio Me Ajuda #16", "s": "agendado/ postado", "d": "2026-09-03", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zgfk2", "t": "Bate-papo de elevador | Pet no elevador", "s": "agendado/ postado", "d": "2026-09-03", "h": "14:00", "nets": ["youtube", "facebook", "instagram"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e3b23en", "t": "NOVO GOLPE NOS CONDOMÍNIOS PREJUDICA PORTEIROS E MORADORES | SíndicoNet Creators", "s": "impulsionar", "d": "2026-09-07", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2zehnq", "t": "Engenheira sem filtro #7", "s": "agendado/ postado", "d": "2026-09-08", "h": "18:00", "nets": ["youtube", "facebook", "instagram", "tiktok"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e30gp6y", "t": "Bola de cristal", "s": "agendado/ postado", "d": "2026-09-08", "h": "09:00", "nets": ["facebook", "instagram", "linkedin"], "creator": "Eytan Magal", "at": "@eytanmagal", "interno": false}, {"id": "86e311rj9", "t": "Fração ideal", "s": "agendado/ postado", "d": "2026-09-09", "h": "09:00", "nets": ["instagram", "facebook"], "creator": "Fernando Zito", "at": "@fernandozito", "interno": false}, {"id": "86e311tgq", "t": "SOS Assembleias #9", "s": "agendado/ postado", "d": "2026-09-09", "h": "18:00", "nets": ["facebook", "instagram", "youtube", "tiktok"], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e311t8t", "t": "Marcio Me Ajuda #17", "s": "agendado/ postado", "d": "2026-09-10", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e311rxm", "t": "Termografia", "s": "agendado/ postado", "d": "2026-09-10", "h": "09:00", "nets": ["linkedin", "facebook", "instagram"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e2zmdyg", "t": "Em movimento #3", "s": "agendado/ postado", "d": "2026-09-11", "h": "09:00", "nets": ["tiktok", "youtube", "instagram", "facebook"], "creator": "Rodrigo Della Rocca", "at": "@rodrigodellarocca", "interno": false}, {"id": "86e33jf7h", "t": "Entre Muros", "s": "agendado/ postado", "d": "2026-09-11", "h": "18:00", "nets": ["instagram", "tiktok", "facebook", "youtube"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e30q922", "t": "Crítica", "s": "agendado/ postado", "d": "2026-09-11", "h": "12:00", "nets": ["facebook", "linkedin", "instagram"], "creator": "Rose Brandão", "at": "@rosebrandaosindica", "interno": false}, {"id": "86e3356ev", "t": "Fato ou Fake #1", "s": "agendado/ postado", "d": "2026-09-12", "h": "12:00", "nets": ["facebook", "instagram", "youtube", "tiktok"], "creator": "Yuri Oliveira", "at": "@sindicalize", "interno": false}, {"id": "86e3b24fh", "t": "VOCÊ TEM PROVA DA CONVOCAÇÃO DE TODOS OS CONDÔMINOS PARA ASSEMBLEIA? | SíndicoNet Creators", "s": "impulsionar", "d": "2026-09-14", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2zf916", "t": "Engenheira sem filtro #8", "s": "agendado/ postado", "d": "2026-09-15", "h": "18:00", "nets": ["youtube", "facebook", "instagram", "tiktok"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e30j26j", "t": "Segurança inteligente", "s": "agendado/ postado", "d": "2026-09-15", "h": "09:00", "nets": ["instagram", "facebook", "linkedin"], "creator": "Ligia Ramos", "at": "@daccordsindicos", "interno": false}, {"id": "86e30gv4r", "t": "Refúgio", "s": "agendado/ postado", "d": "2026-09-16", "h": "09:00", "nets": ["facebook", "instagram"], "creator": "Amanda Accioli", "at": "@acciolicondominial", "interno": false}, {"id": "86e311t9d", "t": "Marcio Me Ajuda #18", "s": "agendado/ postado", "d": "2026-09-17", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zgf5k", "t": "Bate-papo de elevador | 3 tipos de contrato", "s": "agendado/ postado", "d": "2026-09-17", "h": "14:00", "nets": ["youtube", "instagram", "facebook", "tiktok"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e34qj53", "t": "Racionais e emocionais", "s": "agendado/ postado", "d": "2026-09-18", "h": "09:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Fabio Interaminense", "at": "@sindicocomproposito", "interno": false}, {"id": "86e3ahkvr", "t": "Direito de propriedade x fumaça", "s": "agendado/ postado", "d": "2026-09-21", "h": "09:00", "nets": ["facebook", "instagram", "linkedin"], "creator": "orlando segatti", "at": null, "interno": false}, {"id": "86e3euw6x", "t": "MORADORA EXIGE PODA DE ÁRVORE E CONDOMÍNIO NEGA | SíndicoNet Creators", "s": "impulsionar", "d": "2026-09-21", "h": "20:00", "nets": ["youtube"], "creator": null, "at": null, "interno": false, "serie": "SíndicoNet Creators · YouTube"}, {"id": "86e2zfjuh", "t": "Engenheira sem filtro #9", "s": "agendado/ postado", "d": "2026-09-22", "h": "18:00", "nets": ["youtube", "facebook", "instagram", "tiktok"], "creator": "Elaine Araújo", "at": "@eng.elainearaujo", "interno": false}, {"id": "86e311tm5", "t": "SOS Assembleias #10", "s": "agendado/ postado", "d": "2026-09-23", "h": "18:00", "nets": ["facebook", "instagram", "youtube", "tiktok"], "creator": "Bruno Tabet", "at": "@bruno__tabet", "interno": false}, {"id": "86e32jf9p", "t": "Integração e conexão", "s": "agendado/ postado", "d": "2026-09-23", "h": "09:00", "nets": ["linkedin", "instagram", "facebook"], "creator": "odirley rocha", "at": null, "interno": false}, {"id": "86e311tau", "t": "Marcio Me Ajuda #19", "s": "agendado/ postado", "d": "2026-09-24", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2r5kma", "t": "Fato ou Fake #2", "s": "agendado/ postado", "d": "2026-09-26", "h": "12:00", "nets": ["facebook", "instagram", "youtube", "tiktok"], "creator": "Yuri Oliveira", "at": "@sindicalize", "interno": false}, {"id": "86e3ev36f", "t": "Convenção de condomínio antiga", "s": "agendado/ postado", "d": "2026-09-29", "h": "18:00", "nets": ["facebook", "linkedin", "instagram"], "creator": "Dani e Fábio Barletta", "at": "@profissaosindico_oficial", "interno": false}, {"id": "86e311tc2", "t": "Marcio Me Ajuda #20", "s": "agendado/ postado", "d": "2026-10-01", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zgfhf", "t": "Bate-papo de elevador | Modalidade de contrato", "s": "agendado/ postado", "d": "2026-10-01", "h": "14:00", "nets": ["tiktok", "youtube", "instagram", "facebook"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e3evrj9", "t": "Como entender uma notícia sobre projeto de lei", "s": "agendado/ postado", "d": "2026-10-01", "h": "09:00", "nets": ["linkedin", "instagram", "facebook"], "creator": "Laura Suárez", "at": null, "interno": false}, {"id": "86e33jhe6", "t": "Entre Muros", "s": "criar conteúdo", "d": "2026-10-02", "h": "18:00", "nets": ["instagram", "tiktok", "facebook", "youtube"], "creator": "Marcelo Mahtuk", "at": "@manageradm", "interno": false}, {"id": "86e3gepvu", "t": "Marcio Me Ajuda #21", "s": "criar arte", "d": "2026-10-08", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zmvkx", "t": "Fato ou Fake #3", "s": "criar arte", "d": "2026-10-10", "h": "12:00", "nets": ["facebook", "youtube", "instagram", "tiktok"], "creator": "Yuri Oliveira", "at": "@sindicalize", "interno": false}, {"id": "86e3geqfa", "t": "Marcio Me Ajuda #22", "s": "criar arte", "d": "2026-10-15", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zgfek", "t": "Bate-papo de elevador | Contrato parcial", "s": "criar arte", "d": "2026-10-15", "h": "14:00", "nets": ["facebook", "instagram", "youtube"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e3geymd", "t": "Marcio Me Ajuda #23", "s": "criar arte", "d": "2026-10-22", "h": "18:00", "nets": ["facebook", "tiktok", "instagram", "youtube"], "creator": "Marcio Rachkorsky", "at": "@marciorachkorsky", "interno": false}, {"id": "86e2zmvq2", "t": "Fato ou Fake #4", "s": "criar arte", "d": "2026-10-24", "h": "12:00", "nets": ["facebook", "instagram", "youtube", "tiktok"], "creator": "Yuri Oliveira", "at": "@sindicalize", "interno": false}, {"id": "86e2zgfmh", "t": "Bate-papo de elevador | Peças não cobertas", "s": "criar arte", "d": "2026-10-29", "h": "14:00", "nets": ["facebook", "youtube", "instagram"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e2zgfga", "t": "Bate-papo de elevador | Entenda o contrato", "s": "criar arte", "d": "2026-11-12", "h": "14:00", "nets": ["facebook", "youtube", "instagram"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e2zgfj7", "t": "Bate-papo de elevador | Consultoria e modelos", "s": "criar arte", "d": "2026-11-26", "h": "14:00", "nets": ["instagram", "facebook", "youtube"], "creator": "Rafael Sampaio", "at": "@rafaelsampaiooficial", "interno": false}, {"id": "86e2edjd8", "t": "[2] Palestra Julio - Evento CondoConta", "s": "Open", "d": null, "h": null, "nets": ["facebook", "instagram", "linkedin"], "creator": "Julio Paim", "at": "@juliopaim_sindiconet", "interno": true}];
  var POSTADO = { "agendado/ postado": 1, "impulsionar": 1, "impulsionado": 1, "Closed": 1 };
  var NET = { instagram: "IG", facebook: "FB", linkedin: "IN", youtube: "YT", tiktok: "TT" };
  var NETN = { instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube", tiktok: "TikTok" };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var n = function (v) { v = Number(v || 0); return v >= 1e6 ? (v / 1e6).toFixed(1).replace(".", ",") + " mi" : v >= 1e4 ? Math.round(v / 1e3) + " mil" : v >= 1e3 ? (v / 1e3).toFixed(1).replace(".", ",") + " mil" : String(Math.round(v)); };
  var pct = function (v) { return Number(v || 0).toFixed(1).replace(".", ",") + "%"; };
  var dur = function (s) { s = Math.round(Number(s || 0)); return Math.floor(s / 60) + "min " + String(s % 60).padStart(2, "0") + "s"; };
  var isoDur = function (p) { var m = String(p || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
  var dbr = function (iso) { if (!iso) return "sem data"; var p = iso.slice(0, 10).split("-"); return p[2] + "/" + p[1] + "/" + p[0].slice(2); };
  var hj = new Date(), HOJE = hj.getFullYear() + "-" + String(hj.getMonth() + 1).padStart(2, "0") + "-" + String(hj.getDate()).padStart(2, "0");
  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\|\s*sindico ?net creators/g, "").replace(/[^a-z0-9# ]/g, " ").replace(/\s+/g, " ").trim(); };
  var STOP = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, o: 1, a: 1, os: 1, as: 1, no: 1, na: 1, em: 1, um: 1, uma: 1, para: 1, com: 1, que: 1, por: 1, ao: 1, aos: 1 };
  var toks = function (s) { return norm(s).split(" ").filter(function (w) { return w.length > 1 && !STOP[w]; }); };
  function sim(a, b) { var A = toks(a), B = toks(b); if (!A.length || !B.length) return 0; var s = {}, k = 0; B.forEach(function (w) { s[w] = 1; }); A.forEach(function (w) { if (s[w]) k++; }); return k / Math.min(A.length, B.length); }
  var dias = function (a, b) { return Math.abs((new Date(a.slice(0, 10)) - new Date(b.slice(0, 10))) / 864e5); };
  /* série = nome do quadro sem número e sem marcações ("[Podcast] Entre Muros #10" -> "entre muros") */
  var serieDe = function (t) { return norm(String(t).replace(/\[[^\]]*\]/g, "").replace(/#\s?\d+/g, "").split("|")[0]).replace(/\s+/g, " ").trim(); };
  var ehPodcast = function (t) { return /podcast/i.test(t.t) || (t.v && isoDur(t.v.duracao) >= 600); };

  var yt = null, ytErro = null, meta = null, tt = null, li = null, ml = null, carregando = 0, F = { c: "", net: "", ext: false, st: "post", per: "30d" }, aba = "geral";
  function carregar() {
    carregarOvr();
    if (carregando || yt || ytErro) return; carregando = 5;
    var j = function (u) { return fetch(u, { credentials: "same-origin" }).then(function (r) { if ((r.headers.get("content-type") || "").indexOf("json") < 0) throw (r.redirected && /\/login/.test(r.url) ? { sessao: 1 } : { falha: 1 }); return r.json(); }); };
    j("/api/youtube").then(function (x) { yt = x || {}; }).catch(function (e) { ytErro = e && e.sessao ? "Sua sessão no Hub expirou. Recarregue a página." : "Não foi possível consultar o YouTube agora."; }).then(fim);
    j("/api/meta").then(function (x) { meta = x || {}; }).catch(function () { meta = {}; }).then(fim);
    j("/api/tiktok").then(function (x) { tt = x || {}; }).catch(function () { tt = {}; }).then(fim);
    j("/api/linkedin").then(function (x) { li = x || {}; }).catch(function () { li = {}; }).then(fim);
    j("/api/mlabs").then(function (x) { ml = x || {}; }).catch(function () { ml = {}; }).then(fim);
    function fim() { if (--carregando === 0) atualizar(); }
  }

  /* cruza cada conteúdo do ClickUp com o vídeo do YouTube e com o post do Instagram/Facebook: título/legenda parecidos e data próxima */
  function casar() {
    var d = (yt && yt.dados) || {}, vids = Array.isArray(d.videos) ? d.videos : [], pv = {};
    (Array.isArray(d.porVideo) ? d.porVideo : []).forEach(function (x) { pv[x.video] = x; });
    var posts = ((meta && meta.dados && Array.isArray(meta.dados.posts)) ? meta.dados.posts : []).concat((tt && Array.isArray(tt.videos) ? tt.videos : []).map(function (v) { return { rede: "tiktok", id: v.id, link: v.link, thumb: v.thumb, data: new Date(v.criado * 1000).toISOString(), legenda: v.legenda, views: v.views, curtidas: v.curtidas, comentarios: v.comentarios, salvos: v.salvos, compartilhamentos: v.compartilhamentos }; })).concat((li && Array.isArray(li.posts) ? li.posts : []).map(function (v) { return { rede: "linkedin", id: v.id, link: v.link, thumb: null, data: v.data + "T15:00:00Z", legenda: v.titulo, views: v.impressoes, curtidas: v.reacoes, comentarios: v.comentarios, compartilhamentos: v.compartilhamentos }; }));
    var usados = {};
    CR.forEach(function (t) {
      t.v = null; t.a = null; t.p = [];
      if (!t.d) return;
      var num = (t.t.match(/#\s?(\d+)/) || [])[1];
      if (t.nets.indexOf("youtube") >= 0 && vids.length) {
        var best = null, bs = 0;
        vids.forEach(function (v) {
          if (usados[v.id] || !v.publicado) return;
          var dd = dias(v.publicado, t.d); if (dd > 6) return;
          var s = sim(t.t, v.titulo) - dd * 0.02;
          if (num && new RegExp("#\\s?" + num + "\\b").test(v.titulo)) s += 0.3;
          if (s > bs) { bs = s; best = v; }
        });
        if (best && bs >= 0.45) { usados[best.id] = 1; t.v = best; t.a = pv[best.id] || null; }
      }
      /* no máximo um post por rede, com pelo menos 2 palavras do título na legenda */
      var melhor = {};
      posts.forEach(function (p) {
        if (usados[p.rede + p.id] || t.nets.indexOf(p.rede) < 0 || !p.data) return;
        var dd = dias(p.data, t.d); if (dd > 2) return;
        var A = toks(t.t), B = {}; toks(p.legenda || "").forEach(function (w) { B[w] = 1; });
        var k = A.filter(function (w) { return B[w]; }).length, s = A.length ? k / A.length : 0;
        if (num && new RegExp("#\\s?" + num + "\\b").test(p.legenda || "")) s += 0.5;
        if (!((k >= 2 && s >= 0.6) || s >= 1)) return;
        if (!melhor[p.rede] || s > melhor[p.rede].s) melhor[p.rede] = { s: s, p: p };
      });
      Object.keys(melhor).forEach(function (r) { var p = melhor[r].p; usados[p.rede + p.id] = 1; t.p.push(p); });
    });
  }

  function filtrados() {
    return CR.filter(function (t) {
      if (F.c && (t.creator || "Sem creator no ClickUp") !== F.c) return false;
      if (F.net && t.nets.indexOf(F.net) < 0) return false;
      if (F.ext && t.interno) return false;
      var pub = POSTADO[t.s] && t.d && t.d <= HOJE;
      if (F.st === "post" && !pub) return false;
      if (F.st === "prox" && pub) return false;
      return true;
    });
  }

  function avisos() {
    var h = "";
    if (ytErro) h += '<div class="note warn"><b>YouTube:</b> ' + esc(ytErro) + "</div>";
    else if (!yt) h += '<div class="note">Consultando o YouTube…</div>';
    else if (!yt.conectado) h += '<div class="note warn"><b>YouTube não conectado.</b> Sem a conexão, os vídeos não têm métricas. Conecte na tela YouTube.</div>';
    else { var c = (yt.dados && yt.dados.canal) || yt.canal || {}; if (!/s[ií]ndico ?net/i.test(c.titulo || "")) h += '<div class="note warn"><b>Atenção:</b> o YouTube está conectado ao canal <b>' + esc(c.titulo || "?") + "</b>, não ao canal da SíndicoNet. Os vídeos dos creators só aparecem depois de reconectar escolhendo a conta de marca SíndicoNet (tela YouTube → trocar canal).</div>"; }
    if (meta && !meta.conectado) h += '<div class="note warn"><b>Instagram e Facebook ainda não conectados.</b> Por isso os cortes nessas redes aparecem sem prévia, link do post e métricas.</div>';
    return h;
  }

  var thumb = function (src, href, alt) { return src ? '<a href="' + esc(href) + '" target="_blank" rel="noopener" style="flex:0 0 auto"><img src="' + esc(src) + '" alt="' + esc(alt || "Prévia") + '" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block"></a>' : ""; };
  var perfil = function (at) { return at ? '<a class="lnk" href="https://www.instagram.com/' + encodeURIComponent(at.slice(1)) + '/" target="_blank" rel="noopener" title="Perfil do creator no Instagram">' + esc(at) + " ↗</a>" : ""; };
  var tags = function (nets) { return nets.map(function (z) { return '<span class="tag">' + NET[z] + "</span>"; }).join(" "); };

  function linhaConteudo(t) {
    var pub = POSTADO[t.s] && t.d && t.d <= HOJE;
    var links = ['<a class="lnk" href="https://app.clickup.com/t/' + encodeURIComponent(t.id) + '" target="_blank" rel="noopener">ClickUp ↗</a>'];
    if (t.v) links.push('<a class="lnk" href="https://www.youtube.com/watch?v=' + encodeURIComponent(t.v.id) + '" target="_blank" rel="noopener">YouTube ↗</a>');
    t.p.forEach(function (p) { links.push('<a class="lnk" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + NETN[p.rede] + " ↗</a>"); });
    var img = t.v ? thumb(t.v.thumb, "https://www.youtube.com/watch?v=" + t.v.id, t.v.titulo) : t.p[0] ? thumb(t.p[0].thumb, t.p[0].link, t.t) : '<span style="flex:0 0 72px;height:72px;border-radius:8px;border:1px dashed var(--line);display:grid;place-items:center;font-size:10px;color:var(--muted);text-align:center">sem<br>prévia</span>';
    var m = t.v ? { v: t.v.views, l: t.v.likes, c: t.v.comentarios, pa: t.a && t.a.averageViewPercentage, du: t.a && t.a.averageViewDuration } : null;
    if (!m && t.p.length) { var q = t.p[0]; m = { v: q.views || q.alcance, l: q.curtidas, c: q.comentarios, s: q.salvos }; }
    var integ = function (z) { return z === "youtube" ? !!(yt && yt.conectado) : (z === "instagram" || z === "facebook") ? !!(meta && meta.conectado) : z === "tiktok" ? !!(tt && tt.videos) : z === "linkedin" ? !!(li && li.posts) : false; };
    var semDado = t.nets.filter(function (z) { return !(z === "youtube" && t.v) && !t.p.some(function (p) { return p.rede === z; }); });
    var naoAchou = semDado.filter(integ).map(function (z) { return NET[z]; }), naoInteg = semDado.filter(function (z) { return !integ(z); }).map(function (z) { return NET[z]; });
    var falta = semDado.map(function (z) { return NET[z]; }).join(", ");
    var motivo = !pub ? "Ainda não publicado" : [naoAchou.length ? naoAchou.join(", ") + ": post não localizado" : "", naoInteg.length ? naoInteg.join(", ") + ": rede ainda não integrada" : ""].filter(Boolean).join(" · ");
    var met = m ? '<td class="r num">' + n(m.v) + '</td><td class="r num">' + (m.pa != null ? pct(m.pa) : "—") + '</td><td class="r num">' + (m.du != null ? dur(m.du) : "—") + '</td><td class="r num">' + n(m.l) + '</td><td class="r num">' + n(m.c) + "</td>" : '<td colspan="5" class="xs muted">' + motivo + "</td>";
    return '<tr><td class="num">' + dbr(t.d) + (t.h ? '<div class="xs muted">' + t.h + "</div>" : "") + '</td><td style="min-width:280px"><div style="display:flex;gap:10px;align-items:flex-start">' + img + "<div><b>" + esc(t.t) + "</b>" + (t.v && norm(t.v.titulo) !== norm(t.t) ? '<div class="xs muted">YouTube: ' + esc(t.v.titulo) + "</div>" : "") + '<div class="xs" style="margin-top:4px">' + links.join(" · ") + (pub && falta ? '<div class="xs muted">Sem link do post em: ' + falta + "</div>" : "") + "</div></div></div></td><td>" + esc(t.creator || t.serie || "—") + (t.interno ? ' <span class="tag">equipe</span>' : "") + "</td><td>" + tags(t.nets) + '</td><td><span class="st' + (pub ? " good" : "") + '">' + esc(t.s) + "</span></td>" + met + "</tr>";
  }

  /* ======================================================================================
   * ATRIBUIÇÃO DE POSTS A CREATORS (fonte única para Análise geral, Detalhe, Publicações e Relatórios)
   * Ordem das evidências, da mais forte para a mais fraca:
   *  1. @perfil, nome completo (ou junto, como #brunotabet) ou nome do quadro na legenda do post;
   *  2. o mesmo texto publicado em outra rede herda o creator (ex.: o @ só aparece no Instagram);
   *  3. ClickUp: conteúdo planejado do creator na mesma rede, até 1 dia antes ou 2 depois, com título parecido
   *     (no máximo um post por rede para cada conteúdo do ClickUp, e só para posts sem outra evidência);
   *  4. correções da equipe (incluir/remover), guardadas no Hub e aplicadas por último.
   * Métricas: LinkedIn mede impressões (não somam com visualizações). No Instagram, fotos e carrosséis não
   * trazem visualizações pela mLabs: ficam "sem dado" em vez de zero.
   * ====================================================================================== */
  var QUADROS = {
    "Marcio Rachkorsky": ["marcio me ajuda", "marciomeajuda"],
    "Marcelo Mahtuk": ["entre muros", "entremuros"],
    "Bruno Tabet": ["sos assembleias", "sos assembleia", "sosassembleias"],
    "Elaine Araújo": ["engenheira sem filtro", "engenheirasemfiltro"],
    "Rafael Sampaio": ["bate papo de elevador", "batepapodeelevador"],
    "Yuri Oliveira": ["fato ou fake", "fatooufake"],
    "Rodrigo Della Rocca": ["emmovimento"],
  };
  /* outros nomes e perfis com que o creator aparece nas legendas */
  var APELIDOS = {
    "Ligia Ramos": ["ligia_ramos_daccord"],
    "Dani e Fábio Barletta": ["fabio barletta", "dani barletta", "daniela barletta"],
  };
  var REDES_ML = ["instagram", "facebook", "tiktok", "linkedin"];
  var nx = function (s) {
    return " " + String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9@#_.\s]/g, " ").replace(/\.(?=\s|$)/g, " ").replace(/[#@]/g, " ").replace(/\s+/g, " ").trim() + " ";
  };
  var STOP2 = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, o: 1, a: 1, os: 1, as: 1, no: 1, na: 1, em: 1, um: 1, uma: 1, para: 1, com: 1, que: 1, por: 1, ao: 1, aos: 1, se: 1, ou: 1, mais: 1, como: 1 };
  var toks2 = function (s) { return nx(s).trim().split(" ").filter(function (w) { return w.length > 2 && !STOP2[w]; }); };
  var diaSP = function (iso) { var t = Date.parse(iso); return isNaN(t) ? "" : new Date(t - 3 * 3600e3).toISOString().slice(0, 10); };
  var difDias = function (a, b) { return Math.round((Date.parse(a) - Date.parse(b)) / 864e5); };
  var assinatura = function (leg) { var t = nx(String(leg || "").replace(/[#@][^\s]+/g, " ")).replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(); return t.length >= 30 ? t.slice(0, 60) : null; };
  var chavePost = function (rede, id) { return rede + ":" + id; };
  var idDoc = function (k) { return k.replace(/[^A-Za-z0-9_\-.~:@+]/g, "-").slice(0, 120); };

  var OVR = null, OVR_V = 0, ovrErro = false;
  function carregarOvr() {
    if (OVR) return;
    OVR = {};
    fetch("/api/dados/inteligencia-social/atribuicoes", { credentials: "same-origin" }).then(function (r) { return r.json(); })
      .then(function (x) { var d = (x && x.docs) || {}; Object.keys(d).forEach(function (id) { if (d[id] && d[id].chave) OVR[d[id].chave] = d[id]; }); OVR_V++; ATR = null; atualizar(); })
      .catch(function () { ovrErro = true; });
  }
  function salvarOvr(chave, nome, acao) {
    var o = OVR[chave] || { chave: chave, add: [], rem: [] };
    o.add = (o.add || []).filter(function (x) { return x !== nome; }); o.rem = (o.rem || []).filter(function (x) { return x !== nome; });
    if (acao === "add") o.add.push(nome); else if (acao === "rem") o.rem.push(nome);
    OVR[chave] = o; OVR_V++; ATR = null; atualizar();
    return fetch("/api/dados/inteligencia-social/atribuicoes/" + encodeURIComponent(idDoc(chave)), { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ chave: chave, add: o.add, rem: o.rem }) })
      .then(function (r) { if (!r.ok) throw new Error(); }).catch(function () { aviso = "Não foi possível salvar a correção agora. Recarregue a página e tente de novo."; atualizar(); });
  }
  var aviso = "";

  var REG = null;
  function registro() {
    if (REG) return REG;
    var g = {};
    CR.forEach(function (t) { if (!t.creator) return; var x = g[t.creator] || (g[t.creator] = { nome: t.creator, at: t.at, interno: t.interno }); if (t.at && !x.at) x.at = t.at; });
    Object.keys(g).forEach(function (k) {
      var x = g[k], T = [], n0 = nx(k).trim(), h = x.at ? nx(x.at).trim() : "";
      if (n0.split(" ").length >= 2) { T.push([n0, "nome na legenda"]); T.push([n0.replace(/ e /g, " ").replace(/ /g, ""), "nome na legenda"]); }
      if (h.length >= 5) { T.push([h, "@ na legenda"]); T.push([h.replace(/[._]/g, ""), "@ na legenda"]); }
      (APELIDOS[k] || []).forEach(function (e) { T.push([nx(e).trim(), /[._]/.test(e) ? "@ na legenda" : "nome na legenda"]); });
      (QUADROS[k] || []).forEach(function (e) { T.push([nx(e).trim(), "nome do quadro na legenda"]); });
      var u = {}; x.termos = T.filter(function (t) { if (!t[0] || t[0].length < 5 || u[t[0]]) return false; u[t[0]] = 1; return true; });
    });
    REG = g; return g;
  }

  /* visualizações comparáveis de um post (null quando a rede não mede) */
  var viewsDe = function (rede, p) {
    if (rede === "linkedin") return null;
    var v = p.views == null || p.views === "" ? null : Number(p.views);
    if (rede === "instagram" && p.formato !== "reels" && !v) return null;
    return v;
  };
  var interDe = function (p) {
    var c = [p.curtidas, p.comentarios, p.compartilhamentos, p.salvos].filter(function (v) { return v != null && v !== "" && isFinite(v); });
    return c.length ? c.reduce(function (a, b) { return a + Number(b); }, 0) : null;
  };

  var ATR = null, ATR_K = "";
  function atribuicao() {
    var k = (ml && ml.recebidoEm) + "|" + OVR_V + "|" + (yt ? 1 : 0);
    if (ATR && ATR_K === k) return ATR;
    var reg = registro(), posts = [], por = {};
    REDES_ML.forEach(function (rede) {
      ((ml && ml.redes && ml.redes[rede] && ml.redes[rede].posts) || []).forEach(function (p) {
        var ch = chavePost(rede, p.id); if (por[ch] || !p.data) return;
        var o = { k: ch, rede: rede, p: p, dia: diaSP(p.data), txt: nx(p.legenda), sig: assinatura(p.legenda), cr: {} };
        por[ch] = o; posts.push(o);
      });
    });
    /* 1) evidência na legenda */
    posts.forEach(function (o) {
      Object.keys(reg).forEach(function (nome) {
        var t = reg[nome].termos.filter(function (x) { return o.txt.indexOf(" " + x[0] + " ") >= 0; })[0];
        if (t) o.cr[nome] = t[1];
      });
    });
    /* 2) mesmo texto em outra rede */
    var sigs = {};
    posts.forEach(function (o) { if (o.sig) (sigs[o.sig] = sigs[o.sig] || []).push(o); });
    var propagar = function () {
      Object.keys(sigs).forEach(function (s) {
        var g = sigs[s], nomes = {};
        g.forEach(function (o) { Object.keys(o.cr).forEach(function (n) { nomes[n] = 1; }); });
        g.forEach(function (o) { Object.keys(nomes).forEach(function (n) { if (!o.cr[n]) o.cr[n] = "mesmo texto publicado em outra rede"; }); });
      });
    };
    propagar();
    /* 3) ClickUp */
    var usados = {};
    CR.forEach(function (t) {
      if (!t.creator || !t.d) return;
      var A = toks2(t.t.replace(/\|/g, " ")), num = (t.t.match(/#\s?(\d+)/) || [])[1];
      if (!A.length) return;
      t.nets.forEach(function (rede) {
        var best = null, bs = 0;
        posts.forEach(function (o) {
          if (o.rede !== rede || usados[o.k] || Object.keys(o.cr).length) return;
          var dd = difDias(o.dia, t.d); if (dd < -1 || dd > 2) return;
          var B = {}; toks2(o.p.legenda).forEach(function (w) { B[w] = 1; });
          var kk = A.filter(function (w) { return B[w]; }).length, s = kk / A.length;
          if (num && new RegExp("#\\s?" + num + "\\b").test(o.p.legenda || "")) s += 0.5;
          if (((kk >= 2 && s >= 0.6) || (A.length === 1 && kk === 1 && dd === 0) || s >= 1) && s > bs) { bs = s; best = o; }
        });
        if (best) { usados[best.k] = 1; best.cr[t.creator] = "ClickUp: " + t.t; }
      });
    });
    propagar();
    /* 4) correções da equipe */
    Object.keys(OVR || {}).forEach(function (ch) { var o = por[ch], v = OVR[ch]; if (!o) return; (v.rem || []).forEach(function (n) { delete o.cr[n]; }); (v.add || []).forEach(function (n) { o.cr[n] = "incluído pela equipe"; }); });
    /* grupos de "mesmo material" (mesmo texto) para comparar redes */
    posts.forEach(function (o) { o.mat = o.sig || o.k; });
    /* YouTube: só pelo cruzamento com o ClickUp (o canal precisa ser o da SíndicoNet) */
    casar();
    var yts = [];
    CR.forEach(function (t) {
      if (!t.creator || !t.v) return;
      var ch = chavePost("youtube", t.v.id); if (por[ch]) { por[ch].cr[t.creator] = "ClickUp + YouTube: " + t.t; return; }
      var p = { id: t.v.id, data: t.v.publicado, link: "https://www.youtube.com/watch?v=" + t.v.id, thumb: t.v.thumb, formato: "video", legenda: t.v.titulo, views: +t.v.views || 0, curtidas: +t.v.likes || 0, comentarios: +t.v.comentarios || 0, compartilhamentos: t.a ? +t.a.shares || 0 : null };
      var o = { k: ch, rede: "youtube", p: p, dia: diaSP(p.data), cr: {}, mat: ch };
      o.cr[t.creator] = "ClickUp + YouTube: " + t.t; por[ch] = o; yts.push(o);
    });
    posts = posts.concat(yts);
    posts.forEach(function (o) { o.views = viewsDe(o.rede, o.p); o.inter = interDe(o.p); });
    var porCreator = {};
    posts.forEach(function (o) { Object.keys(o.cr).forEach(function (n) { (porCreator[n] = porCreator[n] || []).push(o); }); });
    ATR = { posts: posts, por: por, porCreator: porCreator, reg: reg }; ATR_K = k;
    return ATR;
  }
  /* posts de um creator no formato usado pelos relatórios */
  function postsDo(nome) {
    return ((atribuicao().porCreator[nome]) || []).map(function (o) {
      return Object.assign({}, o.p, { rede: o.rede, dia: o.dia, views: o.views, motivo: o.cr[nome] });
    }).sort(function (a, b) { return String(b.data).localeCompare(String(a.data)); });
  }

  /* ---------- período ---------- */
  var MESES_N = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function opcoesPeriodo() {
    var ds = atribuicao().posts.map(function (o) { return o.dia; }).filter(Boolean).sort(), o = [["30d", "Últimos 30 dias"]];
    if (!ds.length) return o;
    var a = ds[0].slice(0, 7), b = HOJE.slice(0, 7), m = b, guard = 0;
    while (m >= a && guard++ < 24) { o.push([m, MESES_N[+m.slice(5, 7) - 1] + " de " + m.slice(0, 4) + (m === b ? " (em andamento)" : "")]); var y = +m.slice(0, 4), mm = +m.slice(5, 7) - 1; if (mm === 0) { y--; mm = 12; } m = y + "-" + String(mm).padStart(2, "0"); }
    o.push(["tudo", "Todo o histórico (desde " + dbr(ds[0]) + ")"]);
    return o;
  }
  function noPeriodo(dia) {
    if (!dia) return false;
    if (F.per === "tudo") return true;
    if (F.per === "30d") { var d = new Date(); d.setDate(d.getDate() - 30); var ini = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return dia >= ini && dia <= HOJE; }
    return dia.slice(0, 7) === F.per;
  }
  var nomePer = function () { var o = opcoesPeriodo().filter(function (x) { return x[0] === F.per; })[0]; return o ? o[1].replace(/ \(.*\)$/, "") : ""; };
  /* posts atribuídos dentro dos filtros */
  function selecionados(nome) {
    var A = atribuicao(), reg = A.reg;
    return A.posts.filter(function (o) {
      if (!noPeriodo(o.dia)) return false;
      if (F.net && o.rede !== F.net) return false;
      var ns = Object.keys(o.cr).filter(function (n) { return !F.ext || !(reg[n] && reg[n].interno); });
      if (nome) return ns.indexOf(nome) >= 0;
      return ns.length > 0;
    });
  }
  function totais(L) {
    var x = { n: L.length, mats: {}, views: 0, nV: 0, inter: 0, nI: 0, imp: 0, rede: {}, best: null };
    L.forEach(function (o) {
      x.mats[o.mat] = 1;
      if (o.views != null) { x.views += o.views; x.nV++; x.rede[o.rede] = (x.rede[o.rede] || 0) + o.views; if (!x.best || o.views > x.best.views) x.best = o; }
      if (o.inter != null) { x.inter += o.inter; x.nI++; }
      if (o.rede === "linkedin" && o.p.impressoes != null) x.imp += Number(o.p.impressoes);
    });
    x.nMat = Object.keys(x.mats).length;
    return x;
  }
  var ttl = function (o, max) { max = max || 90; var l = String(o.p.legenda || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean)[0] || "(sem legenda)"; return l.length > max ? l.slice(0, max - 3).replace(/\s+\S*$/, "") + "…" : l; };
  var linkPost = function (o, txt) { return o.p.link ? '<a class="lnk" href="' + esc(o.p.link) + '" target="_blank" rel="noopener noreferrer">' + esc(txt || ttl(o)) + " ↗</a>" : esc(txt || ttl(o)); };
  var porRede2 = function (o) { return ORD.filter(function (z) { return o[z]; }).map(function (z) { return '<span class="tag" title="' + NETN[z] + '">' + NET[z] + " " + n(o[z]) + "</span>"; }).join(" "); };
  var ORD = ["youtube", "instagram", "facebook", "tiktok", "linkedin"];

  function vGeral() {
    var A = atribuicao(), L = selecionados(), T = totais(L), g = {};
    L.forEach(function (o) { Object.keys(o.cr).forEach(function (nm) { if (F.ext && A.reg[nm] && A.reg[nm].interno) return; (g[nm] = g[nm] || []).push(o); }); });
    var rank = Object.keys(g).map(function (nm) { return { nome: nm, L: g[nm], s: totais(g[nm]), info: A.reg[nm] || {} }; }).sort(function (a, b) { return b.s.views - a.s.views || b.s.n - a.s.n; });
    var semCr = A.posts.filter(function (o) { return noPeriodo(o.dia) && (!F.net || o.rede === F.net) && !Object.keys(o.cr).length; }).length;
    var rows = rank.map(function (x) {
      var s = x.s, b = s.best, nets = {}, ult = "";
      x.L.forEach(function (o) { nets[o.rede] = 1; if (o.dia > ult) ult = o.dia; });
      return '<tr class="click" data-cr="' + esc(x.nome) + '" title="Ver detalhes de ' + esc(x.nome) + '"><td><b>' + esc(x.nome) + "</b>" + (x.info.interno ? ' <span class="tag">equipe</span>' : "") + '<div class="xs">' + perfil(x.info.at) + '</div></td><td class="r num">' + s.nMat + '</td><td class="r num">' + s.n + '</td><td style="white-space:nowrap">' + tags(ORD.filter(function (z) { return nets[z]; })) + '</td><td class="num">' + dbr(ult) + '</td><td class="r num"><b>' + (s.nV ? n(s.views) : "—") + '</b></td><td class="r num">' + (s.nV ? n(s.views / s.nV) : "—") + '</td><td class="r num">' + (s.nI ? n(s.inter) : "—") + '</td><td class="r num">' + (s.imp ? n(s.imp) : "—") + "</td><td style=\"white-space:nowrap\">" + (porRede2(s.rede) || '<span class="xs muted">—</span>') + '</td><td style="min-width:220px;max-width:300px">' + (b ? linkPost(b, ttl(b, 55)) + '<div class="xs muted">' + NETN[b.rede] + " · " + n(b.views) + " visualizações</div>" : '<span class="xs muted">—</span>') + "</td></tr>";
    }).join("");
    return '<div class="kpis"><div class="kpi"><span class="lbl">Creators com publicações</span><span class="v num">' + rank.length + '</span><span class="d flat">' + esc(nomePer()) + '</span></div><div class="kpi"><span class="lbl">Publicações de creators</span><span class="v num">' + T.n + '</span><span class="d flat">' + T.nMat + ' conteúdo(s) diferentes</span></div><div class="kpi"><span class="lbl">Visualizações</span><span class="v num">' + (T.nV ? n(T.views) : "—") + '</span><span class="d flat">' + (porRede2(T.rede) || "sem dados") + '</span></div><div class="kpi"><span class="lbl">Interações</span><span class="v num">' + (T.nI ? n(T.inter) : "—") + '</span><span class="d flat">curtidas + comentários + compartilhamentos + salvamentos</span></div></div>' +
      (semCr ? '<div class="note">' + semCr + ' publicação(ões) da SíndicoNet neste período não foram ligadas a nenhum creator. Se alguma for de creator, inclua na aba <b>Conferir atribuição</b>.</div>' : "") +
      '<section class="sec"><div class="sec-h"><div><span class="q">Análise geral</span><h2>Desempenho por creator, somando as redes</h2></div><span class="xs muted">Clique em um creator para ver o detalhe por rede e cada publicação</span></div><div class="tw"><table><thead><tr><th>Creator</th><th class="r" title="Conteúdos diferentes (o mesmo texto em várias redes conta uma vez)">Conteúdos</th><th class="r" title="Publicações somando todas as redes">Publicações</th><th>Redes</th><th>Última</th><th class="r" title="Instagram (Reels), Facebook, TikTok e YouTube">Visualizações</th><th class="r" title="Visualizações ÷ publicações que têm visualizações">Média/publicação</th><th class="r" title="Curtidas + comentários + compartilhamentos + salvamentos">Interações</th><th class="r" title="O LinkedIn mede impressões, que não entram nas visualizações">Impressões LinkedIn</th><th>Visualizações por rede</th><th>Publicação mais vista</th></tr></thead><tbody>' + (rows || '<tr><td colspan="11" class="muted">Nenhuma publicação de creator com esses filtros.</td></tr>') + "</tbody></table></div></section>";
  }

  function vCreator() {
    if (!F.c) return '<div class="empty"><h3>Escolha um creator</h3><p class="xs muted">Use o filtro de creator ou clique em uma linha da análise geral.</p></div>';
    var A = atribuicao(), info = A.reg[F.c] || {}, L = selecionados(F.c), S = totais(L);
    var R = {};
    L.forEach(function (o) { var r = R[o.rede] || (R[o.rede] = { L: [] }); r.L.push(o); });
    var soma = function (L2, k) { var v = L2.map(function (o) { return o.p[k]; }).filter(function (x) { return x != null && x !== "" && isFinite(x); }); return v.length ? v.reduce(function (a, b) { return a + Number(b); }, 0) : null; };
    var linhasRede = ORD.filter(function (z) { return R[z]; }).map(function (z) {
      var L2 = R[z].L, t = totais(L2), mz = z === "linkedin";
      var best = L2.slice().sort(function (a, b) { return (mz ? (b.p.impressoes || 0) - (a.p.impressoes || 0) : (b.views || 0) - (a.views || 0)); })[0];
      return "<tr><td><b>" + NETN[z] + '</b></td><td class="r num">' + L2.length + '</td><td class="r num"><b>' + (mz ? n(soma(L2, "impressoes")) + ' <span class="xs muted">impr.</span>' : t.nV ? n(t.views) : "—") + '</b></td><td class="r num">' + (mz ? "—" : t.nV ? n(t.views / t.nV) : "—") + '</td><td class="r num">' + n(soma(L2, "curtidas")) + '</td><td class="r num">' + n(soma(L2, "comentarios")) + '</td><td class="r num">' + n(soma(L2, "compartilhamentos")) + '</td><td class="r num">' + (soma(L2, "salvos") != null ? n(soma(L2, "salvos")) : "—") + '</td><td class="r num">' + (t.nI ? n(t.inter) : "—") + "</td><td style=\"min-width:200px;max-width:280px\">" + (best ? linkPost(best, ttl(best, 60)) : "—") + "</td></tr>";
    }).join("");
    /* mesmo material em várias redes */
    var mats = {};
    L.forEach(function (o) { (mats[o.mat] = mats[o.mat] || []).push(o); });
    var cartoes = Object.keys(mats).map(function (k) { return mats[k]; }).sort(function (a, b) { var da = a.map(function (o) { return o.dia; }).sort()[0], db = b.map(function (o) { return o.dia; }).sort()[0]; return db.localeCompare(da); }).map(function (G) {
      G.sort(function (a, b) { return ORD.indexOf(a.rede) - ORD.indexOf(b.rede) || a.dia.localeCompare(b.dia); });
      var tv = totais(G), comV = G.filter(function (o) { return o.views; }).sort(function (a, b) { return b.views - a.views; });
      var cmp = comV.length >= 2 && comV[0].rede !== comV[comV.length - 1].rede ? NETN[comV[0].rede] + " teve " + (comV[0].views / comV[comV.length - 1].views).toFixed(1).replace(".", ",") + "× as visualizações de " + NETN[comV[comV.length - 1].rede] + "." : "";
      return '<div class="panel pad" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><div style="min-width:0"><b>' + esc(ttl(G[0])) + '</b><div class="xs muted">' + G.map(function (o) { return o.dia; }).sort().filter(function (v, i, a) { return a.indexOf(v) === i; }).map(dbr).join(", ") + "</div></div><div class=\"xs\" style=\"text-align:right\">" + (tv.nV ? '<b class="num">' + n(tv.views) + "</b> visualizações somando " + Object.keys(tv.rede).length + " rede(s)" : '<span class="muted">sem visualizações medidas</span>') + "</div></div>" +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:10px">' + G.map(function (o) {
          var p = o.p, maior = comV.length > 1 && comV[0] === o;
          return '<div style="border:1px solid ' + (maior ? "var(--accent)" : "var(--line)") + ';border-radius:10px;padding:10px;display:flex;gap:10px;align-items:flex-start">' + (p.thumb ? thumb(p.thumb, p.link, ttl(o)) : "") + '<div style="min-width:0"><div class="xs"><b>' + NETN[o.rede] + "</b> · " + dbr(o.dia) + (maior ? ' <span class="tag" style="background:var(--accent);color:#fff">mais visto</span>' : "") + '</div><div class="num" style="font-size:18px;font-weight:700;margin-top:2px">' + (o.rede === "linkedin" ? n(p.impressoes) + ' <span class="xs muted" style="font-weight:400">impressões</span>' : o.views != null ? n(o.views) + ' <span class="xs muted" style="font-weight:400">visualizações</span>' : '<span class="xs muted" style="font-weight:400">sem visualizações (' + (o.rede === "instagram" ? "foto/carrossel" : "não informado") + ")</span>") + '</div><div class="xs muted">' + (p.alcance != null ? n(p.alcance) + " alcance · " : "") + n(p.curtidas) + " curt. · " + n(p.comentarios) + " coment." + (p.compartilhamentos != null ? " · " + n(p.compartilhamentos) + " compart." : "") + (p.salvos != null ? " · " + n(p.salvos) + " salv." : "") + '</div><div class="xs muted" title="Como este post foi ligado ao creator">Identificado por: ' + esc(o.cr[F.c]) + '</div><div class="xs" style="margin-top:2px">' + (p.link ? '<a class="lnk" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer">Abrir ↗</a> · ' : "") + '<button type="button" class="lnk" style="background:none;border:0;padding:0;cursor:pointer;color:var(--bad,#B4232A)" data-atr="rem" data-k="' + esc(o.k) + '" data-n="' + esc(F.c) + '">Não é deste creator</button></div></div></div>';
        }).join("") + "</div>" + (cmp ? '<div class="xs" style="margin-top:8px"><b>Comparação:</b> ' + esc(cmp) + "</div>" : "") + "</div>";
    }).join("");
    var removidos = Object.keys(OVR || {}).filter(function (k) { return (OVR[k].rem || []).indexOf(F.c) >= 0 && A.por[k] && noPeriodo(A.por[k].dia); });
    return '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:6px 0 10px"><button type="button" class="chip" data-crvolta="1">← Todos os creators</button><h2 style="margin:0">' + esc(F.c) + "</h2>" + '<button type="button" class="btn sm" data-crrel="' + esc(F.c) + '">Gerar relatório</button>' + (info.interno ? '<span class="tag">equipe</span>' : "") + '<span class="xs">' + perfil(info.at) + "</span></div>" +
      '<div class="kpis"><div class="kpi"><span class="lbl">Publicações</span><span class="v num">' + S.n + '</span><span class="d flat">' + S.nMat + " conteúdo(s) diferentes · " + esc(nomePer()) + '</span></div><div class="kpi"><span class="lbl">Visualizações</span><span class="v num">' + (S.nV ? n(S.views) : "—") + '</span><span class="d flat">' + (porRede2(S.rede) || "sem dados") + '</span></div><div class="kpi"><span class="lbl">Média por publicação</span><span class="v num">' + (S.nV ? n(S.views / S.nV) : "—") + '</span><span class="d flat">' + S.nV + ' publicação(ões) com visualizações</span></div><div class="kpi"><span class="lbl">Interações</span><span class="v num">' + (S.nI ? n(S.inter) : "—") + '</span><span class="d flat">curtidas + comentários + compartilhamentos + salvamentos</span></div></div>' +
      '<section class="sec"><div class="sec-h"><div><span class="q">Por rede</span><h2>Desempenho separado por plataforma</h2></div></div><div class="tw"><table><thead><tr><th>Rede</th><th class="r">Publicações</th><th class="r">Visualizações</th><th class="r">Média/publicação</th><th class="r">Curtidas</th><th class="r">Coment.</th><th class="r">Compart.</th><th class="r">Salvam.</th><th class="r">Interações</th><th>Mais vista</th></tr></thead><tbody>' + (linhasRede || '<tr><td colspan="10" class="muted">Nenhuma publicação deste creator com esses filtros.</td></tr>') + "</tbody></table></div></section>" +
      '<section class="sec"><div class="sec-h"><div><span class="q">Cada publicação</span><h2>O mesmo conteúdo em cada rede</h2></div><span class="xs muted">Confira se cada publicação é mesmo deste creator. "Não é deste creator" corrige para toda a equipe e para os relatórios.</span></div>' + (cartoes || '<div class="empty"><h3>Nenhuma publicação deste creator no período</h3><p class="xs muted">Se houver publicação que não foi identificada, inclua na aba Conferir atribuição.</p></div>') +
      (removidos.length ? '<div class="note" style="margin-top:12px"><b>Removidos pela equipe neste período:</b> ' + removidos.map(function (k) { var o = A.por[k]; return NETN[o.rede] + " " + dbr(o.dia) + ' (<button type="button" class="lnk" style="background:none;border:0;padding:0;cursor:pointer" data-atr="limpar" data-k="' + esc(k) + '" data-n="' + esc(F.c) + '">desfazer</button>)'; }).join(" · ") + "</div>" : "") + "</section>";
  }

  /* conferência: posts sem creator e correções feitas pela equipe */
  function vConferir() {
    var A = atribuicao(), nomes = Object.keys(A.reg).sort(function (a, b) { return a.localeCompare(b); });
    var L = A.posts.filter(function (o) { return o.rede !== "youtube" && noPeriodo(o.dia) && (!F.net || o.rede === F.net) && !Object.keys(o.cr).length; }).sort(function (a, b) { return b.dia.localeCompare(a.dia); });
    var opts = '<option value="">Ligar a um creator…</option>' + nomes.map(function (nm) { return '<option value="' + esc(nm) + '">' + esc(nm) + "</option>"; }).join("");
    var linhas = L.map(function (o) { var p = o.p; return '<tr><td class="num">' + dbr(o.dia) + "</td><td>" + NETN[o.rede] + '</td><td style="min-width:300px"><div style="display:flex;gap:10px;align-items:flex-start">' + (p.thumb ? thumb(p.thumb, p.link, ttl(o)) : "") + "<div>" + linkPost(o) + '<div class="xs muted" style="max-width:520px">' + esc(String(p.legenda || "").replace(/\s+/g, " ").slice(0, 220)) + '</div></div></div></td><td class="r num">' + (o.rede === "linkedin" ? n(p.impressoes) + " impr." : o.views != null ? n(o.views) : "—") + '</td><td><select class="sel" data-atr-add="' + esc(o.k) + '" aria-label="Ligar a um creator">' + opts + "</select></td></tr>"; }).join("");
    var corr = Object.keys(OVR || {}).filter(function (k) { return ((OVR[k].add || []).length || (OVR[k].rem || []).length) && A.por[k]; }).map(function (k) {
      var o = A.por[k], v = OVR[k];
      return "<tr><td class=\"num\">" + dbr(o.dia) + "</td><td>" + NETN[o.rede] + "</td><td>" + linkPost(o) + "</td><td>" + (v.add || []).map(function (nm) { return '<span class="tag">+ ' + esc(nm) + ' <button type="button" class="lnk" style="background:none;border:0;padding:0;cursor:pointer" data-atr="limpar" data-k="' + esc(k) + '" data-n="' + esc(nm) + '" title="Desfazer">×</button></span>'; }).join(" ") + " " + (v.rem || []).map(function (nm) { return '<span class="tag">− ' + esc(nm) + ' <button type="button" class="lnk" style="background:none;border:0;padding:0;cursor:pointer" data-atr="limpar" data-k="' + esc(k) + '" data-n="' + esc(nm) + '" title="Desfazer">×</button></span>'; }).join(" ") + "</td></tr>";
    }).join("");
    return '<section class="sec"><div class="sec-h"><div><span class="q">Conferir atribuição</span><h2>Publicações sem creator (' + L.length + ")</h2></div><span class=\"xs muted\">" + esc(nomePer()) + " · ligue ao creator certo quando for conteúdo de creator. A correção vale para toda a equipe e entra nos relatórios.</span></div>" +
      '<div class="tw"><table><thead><tr><th>Data</th><th>Rede</th><th>Publicação</th><th class="r">Visualizações</th><th>Creator</th></tr></thead><tbody>' + (linhas || '<tr><td colspan="5" class="muted">Todas as publicações do período estão ligadas a um creator ou são da própria SíndicoNet.</td></tr>') + "</tbody></table></div></section>" +
      '<section class="sec"><div class="sec-h"><div><span class="q">Histórico</span><h2>Correções feitas pela equipe</h2></div></div><div class="tw"><table><thead><tr><th>Data</th><th>Rede</th><th>Publicação</th><th>Correção</th></tr></thead><tbody>' + (corr || '<tr><td colspan="4" class="muted">Nenhuma correção feita ainda.</td></tr>') + "</tbody></table></div></section>";
  }

  /* podcasts no YouTube e cortes do mesmo quadro nas outras redes */
  function vPodcasts(L) {
    var s = {};
    L.forEach(function (t) { var k = serieDe(t.t); if (!k) return; (s[k] = s[k] || { nome: t.t.replace(/\[[^\]]*\]/g, "").replace(/#\s?\d+/g, "").split("|")[0].trim(), creator: t.creator, itens: [] }).itens.push(t); });
    var grupos = Object.keys(s).map(function (k) { return s[k]; }).filter(function (g) { return g.itens.length >= 2 || g.itens.some(ehPodcast); })
      .sort(function (a, b) { return b.itens.length - a.itens.length; });
    if (!grupos.length) return '<div class="empty"><h3>Nenhum quadro recorrente com esses filtros</h3></div>';
    return grupos.map(function (g) {
      var ep = g.itens.filter(ehPodcast), cortes = g.itens.filter(function (t) { return !ehPodcast(t); });
      var yv = g.itens.filter(function (t) { return t.v; }), views = yv.reduce(function (a, t) { return a + Number(t.v.views || 0); }, 0);
      var longos = yv.filter(function (t) { return isoDur(t.v.duracao) >= 180; }), curtos = yv.filter(function (t) { return isoDur(t.v.duracao) < 180; });
      var media = function (arr) { return arr.length ? n(arr.reduce(function (a, t) { return a + Number(t.v.views || 0); }, 0) / arr.length) : "—"; };
      var redes = {}; cortes.forEach(function (t) { t.nets.forEach(function (z) { redes[z] = (redes[z] || 0) + 1; }); });
      return '<section class="panel pad sec"><div class="sec-h"><div><span class="q">Quadro · ' + esc(g.creator || "creator não informado") + "</span><h2>" + esc(g.nome) + '</h2></div><span class="xs muted">' + g.itens.length + " conteúdos · " + ep.length + " episódio(s) longo(s) · " + cortes.length + " corte(s)</span></div>" +
        '<div class="kpis"><div class="kpi"><span class="lbl">Views no YouTube</span><span class="v num">' + (yv.length ? n(views) : "—") + '</span></div><div class="kpi"><span class="lbl">Média por vídeo longo</span><span class="v num">' + media(longos) + '</span><span class="d flat">' + longos.length + ' vídeo(s)</span></div><div class="kpi"><span class="lbl">Média por corte/short</span><span class="v num">' + media(curtos) + '</span><span class="d flat">' + curtos.length + ' vídeo(s)</span></div><div class="kpi"><span class="lbl">Cortes por rede</span><span class="v" style="font-size:14px">' + (Object.keys(redes).map(function (z) { return NET[z] + " " + redes[z]; }).join(" · ") || "—") + "</span></div></div>" +
        '<div class="tw" style="margin-top:12px"><table><thead><tr><th>Data</th><th>Post, prévia e links</th><th>Creator</th><th>Redes</th><th>Status</th><th class="r">Views</th><th class="r">% assistida</th><th class="r">Duração média</th><th class="r">Curtidas</th><th class="r">Coment.</th></tr></thead><tbody>' + g.itens.slice().sort(function (a, b) { return (b.d || "").localeCompare(a.d || ""); }).map(linhaConteudo).join("") + "</tbody></table></div></section>";
    }).join("");
  }

  function corpo() {
    casar();
    if (!ml) return '<div class="panel pad"><div class="skel" style="width:40%"></div><div class="skel" style="margin-top:10px"></div></div>';
    var opts = function (arr, cur, lbl) { return (lbl ? '<option value="">' + lbl + "</option>" : "") + arr.map(function (v) { return '<option value="' + esc(v[0]) + '"' + (cur === v[0] ? " selected" : "") + ">" + esc(v[1]) + "</option>"; }).join(""); };
    var nomes = Object.keys(registro()).sort(function (a, b) { return a.localeCompare(b); });
    var abas = [["geral", "Análise geral"]].concat(F.c ? [["creator", "Detalhe: " + F.c]] : []).concat([["conferir", "Conferir atribuição"], ["podcasts", "Podcasts e cortes"], ["relatorios", "Relatórios"]]).map(function (a) { return '<button type="button" class="chip' + (aba === a[0] ? " on" : "") + '" data-craba="' + a[0] + '"' + (aba === a[0] ? ' aria-pressed="true" style="background:var(--accent);color:#fff;border-color:var(--accent)"' : "") + ">" + a[1] + "</button>"; }).join("");
    var filtros = '<div class="chips" style="align-items:center">' + abas + '<span style="width:12px"></span>' +
      '<select class="sel" id="crC" aria-label="Creator">' + opts(nomes.map(function (k) { return [k, k]; }), F.c, "Todos os creators") + "</select>" +
      '<select class="sel" id="crN" aria-label="Rede">' + opts(Object.keys(NET).map(function (k) { return [k, NETN[k]]; }), F.net, "Todas as redes") + "</select>" +
      '<select class="sel" id="crP" aria-label="Período">' + opts(opcoesPeriodo(), F.per, "") + "</select>" +
      '<label class="xs" style="display:inline-flex;gap:6px;align-items:center;font-weight:600"><input type="checkbox" id="crE"' + (F.ext ? " checked" : "") + "> Só creators externos</label></div>";
    if (aba === "creator" && !F.c) aba = "geral";
    var topo = avisos() + (aviso ? '<div class="note warn">' + esc(aviso) + "</div>" : "") + (ovrErro ? '<div class="note warn">Não foi possível ler as correções de atribuição da equipe agora; os números podem incluir posts que a equipe já removeu.</div>' : "");
    if (aba === "relatorios") return topo + filtros.replace(/<select class="sel" id="crN"[\s\S]*?<\/label>/, "") + (window.__cisCrRel ? window.__cisCrRel.view(F.c) : '<div class="note">Carregando relatórios…</div>');
    var v = aba === "creator" ? vCreator() : aba === "conferir" ? vConferir() : aba === "podcasts" ? vPodcasts(filtrados()) : vGeral();
    var cob = REDES_ML.map(function (r) { var L2 = (ml.redes && ml.redes[r] && ml.redes[r].posts) || []; if (!L2.length) return ""; var ds = L2.map(function (p) { return diaSP(p.data); }).sort(); return NETN[r] + " desde " + dbr(ds[0]); }).filter(Boolean).join(", ");
    return topo + filtros + v +
      '<div class="note"><b>De onde vêm os dados:</b> publicações e métricas de Instagram, Facebook, TikTok e LinkedIn: coleta diária da mLabs' + (ml.recebidoEm ? " (última em " + new Date(ml.recebidoEm).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) + ")" : "") + (cob ? "; histórico: " + esc(cob) : "") + ". YouTube: API oficial, ligado pelo ClickUp. Cada publicação é ligada ao creator pelo @, pelo nome ou pelo quadro na legenda; pelo mesmo texto em outra rede; ou pelo ClickUp (foto de " + SNAP + "). A equipe pode corrigir em Conferir atribuição. Visualizações somam Instagram (Reels), Facebook, TikTok e YouTube; fotos e carrosséis do Instagram não informam visualizações; o LinkedIn mede impressões, mostradas à parte.</div>";
  }

  function pagina() {
    carregar();
    return '<div class="phead"><div class="crumbrow"><div class="crumb"><b>Redes</b><span>›</span><span>Creators</span></div></div><div class="ph"><div><h1>Creators</h1><p class="lead">Publicações de creators e colunistas nas redes da SíndicoNet: análise geral, detalhe por creator e por rede, conferência de atribuição, podcasts e relatórios.</p></div></div></div><style>#crBody td.num{white-space:nowrap}</style><div id="crBody" class="sec">' + corpo() + "</div>";
  }
  function ligar() {
    var b = document.getElementById("crBody"); if (!b || b.dataset.on) return; b.dataset.on = "1";
    b.addEventListener("change", function (e) {
      var id = e.target.id; if (id === "crC") { F.c = e.target.value; if (F.c && aba === "geral") aba = "creator"; } else if (id === "crN") F.net = e.target.value; else if (id === "crP") F.per = e.target.value; else if (id === "crE") F.ext = e.target.checked; else return;
      atualizar();
    });
    b.addEventListener("change", function (e) {
      var s = e.target.closest && e.target.closest("[data-atr-add]"); if (!s || !s.value) return;
      salvarOvr(s.dataset.atrAdd, s.value, "add");
    });
    b.addEventListener("click", function (e) {
      var t = e.target.closest("[data-atr]");
      if (t) {
        var k = t.dataset.k, nm = t.dataset.n;
        if (t.dataset.atr === "rem" && !window.confirm("Remover esta publicação de " + nm + "? Ela deixa de contar nos números e relatórios de " + nm + ".")) return;
        salvarOvr(k, nm, t.dataset.atr === "rem" ? "rem" : "limpar"); return;
      }
      var a = e.target.closest("[data-craba]"); if (a) { aba = a.dataset.craba; atualizar(); return; }
      if (e.target.closest("[data-crvolta]")) { F.c = ""; aba = "geral"; atualizar(); return; }
      var r = e.target.closest("[data-cr]"); if (r && !e.target.closest("a")) { F.c = r.dataset.cr; aba = "creator"; atualizar(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
  }
  function atualizar() { var b = document.getElementById("crBody"); if (b) b.innerHTML = corpo(); }

  window.__cisCreators = pagina;
  /* dados e utilitários compartilhados com o módulo de relatórios (cis-creators-rel.js) */
  window.__crData = { CR: CR, registro: registro, postsDo: postsDo, atribuicao: atribuicao, viewsDe: viewsDe, norm: norm, NET: NET, NETN: NETN, esc: esc, n: n, pct: pct, perfil: perfil, POSTADO: POSTADO, casar: casar, ml: function () { return ml; }, carregar: carregar, atualizar: function () { atualizar(); }, irPara: function (c) { F.c = c || F.c; aba = "relatorios"; atualizar(); } };
  function ready(f) { if (window.__cis && window.__cis.V) f(); else setTimeout(function () { ready(f); }, 200); }
  ready(function () {
    var cis = window.__cis, page = document.getElementById("page");
    new MutationObserver(function () { if (cis.S.route === "creators-perf") ligar(); }).observe(page, { childList: true });
    if (cis.S.route === "creators-perf") { page.innerHTML = pagina(); ligar(); }
  });
})();
