import sharp from 'sharp'
import { SSIMULACRA2_WASM_BASE64 } from './ssimulacra2-wasm'

// Versoes otimizadas das imagens do Banco de Imagens.
//
// Regras (ver brand-center/compressao-imagens.md no projeto):
// - toda versao e gerada direto do ORIGINAL, uma unica compressao, nunca de outra versao;
// - o original nunca e alterado;
// - a qualidade e medida com SSIMULACRA2 (metrica perceptual) comparando o arquivo
//   final com a imagem antes da compressao, nas mesmas dimensoes;
// - a qualidade prevalece sobre o limite de 50 KB: se nao der para chegar la com
//   qualidade aceitavel, a versao superleve sai marcada como "nao atingiu".
//
// Escala SSIMULACRA2: 90+ diferenca imperceptivel; 80 muito alta; 70 alta
// (dificil notar em tamanho normal); 50 media; abaixo de 30, ruim.

export type Tier = 'superleve' | 'equilibrada' | 'alta'

export interface VariantInfo {
  tier: Tier
  format: 'jpeg'
  width: number
  height: number
  bytes: number
  quality: number // parametro do codificador (mozjpeg), so para registro
  score: number // SSIMULACRA2
  ok: boolean // atingiu os criterios da versao
  note?: string
}

// Criterios definidos com testes em imagens reais do banco (dez/2026).
export const TIER_RULES = {
  superleve: { maxBytes: 50 * 1024, minScore: 70, minLongSide: 640 },
  equilibrada: { minScore: 80, maxLongSide: 2048 },
  alta: { minScore: 88, maxLongSide: 4096 },
} as const

// ---------------------------------------------------------------------------
// SSIMULACRA2 em WebAssembly
// ---------------------------------------------------------------------------
type S2Exports = {
  memory: WebAssembly.Memory
  alloc: (n: number) => number
  dealloc: (p: number, n: number) => void
  score: (a: number, b: number, w: number, h: number) => number
}
let s2Promise: Promise<S2Exports> | null = null

function getS2(): Promise<S2Exports> {
  if (!s2Promise) {
    const bytes = Buffer.from(SSIMULACRA2_WASM_BASE64, 'base64')
    // As importacoes abaixo nunca sao chamadas; existem so porque uma dependencia
    // do crate as declara ao compilar para wasm.
    const noop = () => 0
    s2Promise = WebAssembly.instantiate(bytes, {
      __wbindgen_externref_xform__: {
        __wbindgen_externref_statics_end: noop,
        __wbindgen_externref_table_set_null: noop,
        __wbindgen_externref_table_grow: noop,
      },
      __wbindgen_placeholder__: { __wbindgen_describe: noop },
    }).then((r) => r.instance.exports as unknown as S2Exports)
  }
  return s2Promise
}

async function ssimulacra2(ref: Buffer, dist: Buffer, w: number, h: number): Promise<number> {
  const ex = await getS2()
  const n = w * h * 3
  const pa = ex.alloc(n)
  const pb = ex.alloc(n)
  try {
    new Uint8Array(ex.memory.buffer, pa, n).set(ref.subarray(0, n))
    new Uint8Array(ex.memory.buffer, pb, n).set(dist.subarray(0, n))
    return ex.score(pa, pb, w, h)
  } finally {
    ex.dealloc(pa, n)
    ex.dealloc(pb, n)
  }
}

// ---------------------------------------------------------------------------
// Preparacao: original -> RGB (sRGB) nas dimensoes pedidas, com monograma opcional
// ---------------------------------------------------------------------------
export interface Source {
  input: Buffer
  width: number // ja com a orientacao EXIF aplicada
  height: number
  logoSvg?: string
}

export async function loadSource(input: Buffer, logoSvg?: string): Promise<Source> {
  const meta = await sharp(input).metadata()
  const rotated = (meta.orientation || 1) >= 5
  const width = rotated ? meta.height! : meta.width!
  const height = rotated ? meta.width! : meta.height!
  return { input, width, height, logoSvg }
}

function dimsFor(src: Source, longSide: number) {
  const long = Math.max(src.width, src.height)
  const scale = Math.min(1, longSide / long)
  return { w: Math.max(1, Math.round(src.width * scale)), h: Math.max(1, Math.round(src.height * scale)) }
}

// Monograma branco, 80% de opacidade, canto inferior direito, altura de 10% da
// imagem e margem de 5% do menor lado (mesma regra do download anterior).
async function logoOverlay(svg: string, w: number, h: number) {
  const ratio = 88 / 99
  const logoH = Math.max(1, Math.round(Math.min(h * 0.1, (w * 0.1) / ratio)))
  const logoW = Math.max(1, Math.round(logoH * ratio))
  const margin = Math.round(Math.min(w, h) * 0.05)
  const png = await sharp(Buffer.from(svg), { density: 300 })
    .resize(logoW, logoH)
    .composite([{ input: Buffer.from([255, 255, 255, Math.round(255 * 0.8)]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in' }])
    .png()
    .toBuffer()
  return { input: png, left: w - logoW - margin, top: h - logoH - margin }
}

async function renderRGB(src: Source, w: number, h: number): Promise<Buffer> {
  let img = sharp(src.input, { failOn: 'none' })
    .rotate() // aplica a orientacao EXIF antes de qualquer coisa
    .toColourspace('srgb') // converte perfis de cor (ex.: Display P3) para sRGB
    .flatten({ background: '#ffffff' }) // transparencia vira branco (JPEG nao tem alfa)
  if (w !== src.width || h !== src.height) {
    img = img.resize(w, h, { kernel: 'lanczos3', fit: 'fill' })
  }
  let raw = await img.removeAlpha().raw().toBuffer()
  if (src.logoSvg) {
    const logo = await logoOverlay(src.logoSvg, w, h)
    raw = await sharp(raw, { raw: { width: w, height: h, channels: 3 } })
      .composite([logo])
      .removeAlpha()
      .raw()
      .toBuffer()
  }
  return raw
}

// ---------------------------------------------------------------------------
// Codificacao e avaliacao
// ---------------------------------------------------------------------------
type Chroma = '4:2:0' | '4:4:4'

async function encodeJpeg(raw: Buffer, w: number, h: number, q: number, chroma: Chroma): Promise<Buffer> {
  return sharp(raw, { raw: { width: w, height: h, channels: 3 } })
    .jpeg({ quality: q, mozjpeg: true, progressive: true, chromaSubsampling: chroma })
    .toBuffer()
}

async function decodeRGB(buf: Buffer): Promise<Buffer> {
  return sharp(buf).removeAlpha().raw().toBuffer()
}

interface Candidate { buf: Buffer; q: number; score: number }

async function evaluate(raw: Buffer, w: number, h: number, q: number, chroma: Chroma): Promise<Candidate> {
  const buf = await encodeJpeg(raw, w, h, q, chroma)
  const score = await ssimulacra2(raw, await decodeRGB(buf), w, h)
  return { buf, q, score }
}

// Menor qualidade (=> menor arquivo) que ainda atinge minScore. Comeca no ponto
// esperado pelos testes e anda em passos, avaliando poucas vezes.
async function smallestAboveScore(raw: Buffer, w: number, h: number, minScore: number, start: number, chroma: Chroma) {
  const tried = new Map<number, Candidate>()
  const at = async (q: number) => {
    q = Math.max(40, Math.min(98, Math.round(q)))
    if (!tried.has(q)) tried.set(q, await evaluate(raw, w, h, q, chroma))
    return tried.get(q)!
  }
  let c = await at(start)
  if (c.score >= minScore) {
    // tenta descer enquanto continua acima do minimo
    for (const step of [6, 3, 1]) {
      while (c.q - step >= 40) {
        const d = await at(c.q - step)
        if (d.score >= minScore) c = d
        else break
      }
    }
    return { best: c, ok: true }
  }
  // sobe ate atingir; se nem 98 atingir, devolve o melhor possivel
  for (const q of [c.q + 4, c.q + 8, c.q + 12, 98]) {
    const d = await at(q)
    if (d.score >= minScore) {
      // refina para baixo entre a ultima reprovada e esta
      let best = d
      for (let k = best.q - 1; k > c.q; k--) {
        const e = await at(k)
        if (e.score >= minScore) best = e
        else break
      }
      return { best, ok: true }
    }
    c = d
  }
  return { best: c, ok: false }
}

// Maior qualidade que cabe no limite de bytes (so tamanho, sem metrica: rapido).
async function largestUnderBytes(raw: Buffer, w: number, h: number, maxBytes: number, chroma: Chroma) {
  let lo = 30
  let hi = 95
  let best: { buf: Buffer; q: number } | null = null
  const first = await encodeJpeg(raw, w, h, lo, chroma)
  if (first.length > maxBytes) return null
  best = { buf: first, q: lo }
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    const b = await encodeJpeg(raw, w, h, mid, chroma)
    if (b.length <= maxBytes) { best = { buf: b, q: mid }; lo = mid } else hi = mid
  }
  const top = await encodeJpeg(raw, w, h, hi, chroma)
  if (top.length <= maxBytes) best = { buf: top, q: hi }
  return best
}

// ---------------------------------------------------------------------------
// As tres versoes
// ---------------------------------------------------------------------------
export interface VariantResult { info: VariantInfo; buf: Buffer }

export async function buildAlta(src: Source): Promise<VariantResult> {
  const r = TIER_RULES.alta
  const { w, h } = dimsFor(src, r.maxLongSide)
  const raw = await renderRGB(src, w, h)
  const { best, ok } = await smallestAboveScore(raw, w, h, r.minScore, 90, '4:4:4')
  return {
    buf: best.buf,
    info: { tier: 'alta', format: 'jpeg', width: w, height: h, bytes: best.buf.length, quality: best.q, score: round1(best.score), ok },
  }
}

export async function buildEquilibrada(src: Source): Promise<VariantResult> {
  const r = TIER_RULES.equilibrada
  const { w, h } = dimsFor(src, r.maxLongSide)
  const raw = await renderRGB(src, w, h)
  const { best, ok } = await smallestAboveScore(raw, w, h, r.minScore, 82, '4:2:0')
  return {
    buf: best.buf,
    info: { tier: 'equilibrada', format: 'jpeg', width: w, height: h, bytes: best.buf.length, quality: best.q, score: round1(best.score), ok },
  }
}

// Superleve: procura a MAIOR dimensao em que a imagem cabe em 50 KB com nota >= 70.
// Se for preciso descer abaixo de 640 px no lado maior, o limite nao e atingido
// com qualidade satisfatoria: a versao sai com ok=false e o aviso correspondente.
export async function buildSuperleve(src: Source): Promise<VariantResult> {
  const r = TIER_RULES.superleve
  const long = Math.max(src.width, src.height)
  const sides = [1, 0.9, 0.8, 0.72, 0.65, 0.58, 0.52, 0.47, 0.42]
    .map((f) => Math.round(long * f))
    .filter((s, i, a) => s >= 320 && a.indexOf(s) === i)

  // 1) para cada dimensao, o maior arquivo de qualidade que cabe em 50 KB (barato)
  type Fit = { side: number; w: number; h: number; raw: Buffer; buf: Buffer; q: number; score?: number }
  const fits: Fit[] = []
  for (const side of sides) {
    const { w, h } = dimsFor(src, side)
    const raw = await renderRGB(src, w, h)
    const f = await largestUnderBytes(raw, w, h, r.maxBytes, '4:2:0')
    if (f) fits.push({ side, w, h, raw, buf: f.buf, q: f.q })
  }
  if (fits.length === 0) {
    // nem na menor dimensao coube: devolve a menor possivel, marcada
    const { w, h } = dimsFor(src, sides[sides.length - 1])
    const raw = await renderRGB(src, w, h)
    const buf = await encodeJpeg(raw, w, h, 30, '4:2:0')
    const score = await ssimulacra2(raw, await decodeRGB(buf), w, h)
    return {
      buf,
      info: { tier: 'superleve', format: 'jpeg', width: w, height: h, bytes: buf.length, quality: 30, score: round1(score), ok: false, note: 'Nao foi possivel chegar a 50 KB com qualidade satisfatoria.' },
    }
  }

  // 2) avalia a nota so onde faz sentido: comeca na primeira dimensao com q >= 65
  //    (ponto esperado pelos testes) e anda para cima ou para baixo.
  const scoreOf = async (f: Fit) => {
    if (f.score === undefined) f.score = await ssimulacra2(f.raw, await decodeRGB(f.buf), f.w, f.h)
    return f.score
  }
  let i = fits.findIndex((f) => f.q >= 65)
  if (i < 0) i = fits.length - 1
  let chosen: Fit | null = null
  if ((await scoreOf(fits[i])) >= r.minScore) {
    chosen = fits[i]
    while (i > 0 && (await scoreOf(fits[i - 1])) >= r.minScore) { i--; chosen = fits[i] }
  } else {
    for (let k = i + 1; k < fits.length; k++) {
      if ((await scoreOf(fits[k])) >= r.minScore) { chosen = fits[k]; break }
    }
  }

  if (chosen && Math.max(chosen.w, chosen.h) >= r.minLongSide) {
    return {
      buf: chosen.buf,
      info: { tier: 'superleve', format: 'jpeg', width: chosen.w, height: chosen.h, bytes: chosen.buf.length, quality: chosen.q, score: round1(chosen.score!), ok: true },
    }
  }
  // nao atingiu: entrega a melhor tentativa acima do tamanho minimo, sinalizada
  const fallback = chosen ?? fits.filter((f) => Math.max(f.w, f.h) >= r.minLongSide).pop() ?? fits[fits.length - 1]
  await scoreOf(fallback)
  return {
    buf: fallback.buf,
    info: {
      tier: 'superleve', format: 'jpeg', width: fallback.w, height: fallback.h, bytes: fallback.buf.length,
      quality: fallback.q, score: round1(fallback.score!), ok: false,
      note: 'Esta imagem tem muitos detalhes: em 50 KB ela perde qualidade visivel. Prefira a versao equilibrada.',
    },
  }
}

export async function buildVariant(src: Source, tier: Tier): Promise<VariantResult> {
  if (tier === 'alta') return buildAlta(src)
  if (tier === 'equilibrada') return buildEquilibrada(src)
  return buildSuperleve(src)
}

function round1(n: number) {
  return Math.round(n * 10) / 10
}

