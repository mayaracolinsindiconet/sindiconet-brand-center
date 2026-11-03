import { randomBytes } from "crypto";
import { readJson, writeJson } from "@/lib/store";

/**
 * Página pública de cada creator (/creator/[link]).
 * - O link é secreto (32 caracteres aleatórios), um ativo por creator, e pode ser trocado ou desativado no Hub.
 * - O creator só vê os meses que a equipe publicou. Cada mês publicado é uma "foto" guardada para sempre,
 *   na versão externa (sem referência da página, hipóteses ou observações internas).
 */
const INDICE = "dados/_creators/portal.json";
const arqMeses = (slug: string) => `dados/_creators/meses/${slug}.json`;

export type Link = { token: string; creator: string; slug: string; criadoEm: number; criadoPor: string; ativo: boolean; revogadoEm?: number; ultimoAcesso?: number };
export type Indice = { links: Record<string, Link>; publicados: Record<string, { creator: string; meses: Record<string, { publicadoEm: number; publicadoPor: string; versao: number }> }> };
export type Meses = { creator: string; meses: Record<string, { publicadoEm: number; publicadoPor: string; versao: number; rel: any }> };

export const slugDe = (s: string) =>
  String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export const TOKEN_OK = /^[A-Za-z0-9_-]{32}$/;
export const MES_OK = /^20\d\d-(0[1-9]|1[0-2])$/;

const ler = async <T,>(p: string) => { try { return await readJson<T>(p); } catch { return null; } };
export async function lerIndice(): Promise<Indice> {
  const i = await ler<Indice>(INDICE);
  return { links: i?.links || {}, publicados: i?.publicados || {} };
}
export const salvarIndice = (i: Indice) => writeJson(INDICE, i);
export async function lerMeses(slug: string): Promise<Meses | null> { return ler<Meses>(arqMeses(slug)); }
export const salvarMeses = (slug: string, m: Meses) => writeJson(arqMeses(slug), m);

export const linkAtivo = (i: Indice, slug: string) => Object.values(i.links).find((l) => l.slug === slug && l.ativo) || null;
export function novoLink(i: Indice, creator: string, por: string): Link {
  const slug = slugDe(creator);
  for (const l of Object.values(i.links)) if (l.slug === slug && l.ativo) { l.ativo = false; l.revogadoEm = Date.now(); }
  const token = randomBytes(24).toString("base64url"); // 32 caracteres
  const l: Link = { token, creator: creator.slice(0, 80), slug, criadoEm: Date.now(), criadoPor: por, ativo: true };
  i.links[token] = l;
  return l;
}

/* ---------- limpeza do relatório antes de publicar: só o que a versão externa usa ---------- */
const NUM = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);
const TXT = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);
const URL_OK = (v: unknown) => (typeof v === "string" && /^https:\/\/[^\s"'<>]{1,600}$/.test(v) ? v : null);
const lista = (v: unknown, n: number, len = 400) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, n).map((x) => (x as string).slice(0, len)) : []);
const METRICAS = ["n", "nViews", "alcance", "views", "curtidas", "comentarios", "compartilhamentos", "salvos", "interacoes", "impressoes", "cliques", "tempoMedio", "taxa"];
const REDES = ["instagram", "facebook", "tiktok", "linkedin", "youtube"];
const nums = (o: any) => Object.fromEntries(METRICAS.map((k) => [k, NUM(o?.[k])]));
const periodo = (p: any) => ({ ini: TXT(p?.ini, 10), fim: TXT(p?.fim, 10), label: TXT(p?.label, 60) });
const post = (p: any) => ({
  rede: TXT(p?.rede, 20), link: URL_OK(p?.link), thumb: URL_OK(p?.thumb), data: TXT(p?.data, 30), dia: TXT(p?.dia, 10),
  formato: TXT(p?.formato, 20), legenda: TXT(p?.legenda, 300), duracao: NUM(p?.duracao), ...nums(p),
});

export function relExterno(rel: any, creator: string, mes: string) {
  const porRede: Record<string, any> = {};
  for (const r of REDES) {
    const x = rel?.porRede?.[r];
    if (!x) continue;
    porRede[r] = {
      A: nums(x.A), B: nums(x.B), top: (Array.isArray(x.top) ? x.top : []).slice(0, 3).map(post), baixo: [],
      formatos: (Array.isArray(x.formatos) ? x.formatos : []).slice(0, 8).map((f: any) => ({ f: TXT(f?.f, 20), n: NUM(f?.n), media: NUM(f?.media) })),
      medianaA: null, medianaCanal: null, nCanal: 0, postsA: [], postsB: [],
    };
  }
  return {
    creator, at: TXT(rel?.at, 60), interno: false, cfg: { tipo: "mensal", mes, rede: "todas" },
    P: { A: periodo(rel?.P?.A), B: periodo(rel?.P?.B) }, porRede,
    avisos: lista(rel?.avisos, 12), geradoEm: NUM(rel?.geradoEm) || Date.now(), coleta: NUM(rel?.coleta),
    analise: { fatos: lista(rel?.analise?.fatos, 14), interp: lista(rel?.analise?.interp, 10), passos: lista(rel?.analise?.passos, 6), hipoteses: [], fortes: [], atencao: [] },
  };
}
