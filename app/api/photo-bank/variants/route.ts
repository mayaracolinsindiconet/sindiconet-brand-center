import { NextRequest, NextResponse } from 'next/server'
import { list, put } from '@vercel/blob'
import { readManifest } from '@/lib/blob-bank'
import { buildVariant, loadSource, type Tier, type VariantInfo } from '@/lib/image-optimizer'

// Versoes otimizadas de uma imagem aprovada do banco (superleve, equilibrada, alta).
// GET /api/photo-bank/variants?id=<id>&tier=<superleve|equilibrada|alta>&monogram=1
// A primeira chamada gera a versao a partir do ORIGINAL e guarda no Blob; as
// seguintes devolvem a copia guardada. O original nunca e alterado.

export const runtime = 'nodejs'
export const maxDuration = 60

const ALGO_VERSION = 'v1' // mude para regerar todas as versoes se o algoritmo mudar
const TIERS: Tier[] = ['superleve', 'equilibrada', 'alta']

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id') || ''
  const tier = req.nextUrl.searchParams.get('tier') as Tier
  const monogram = req.nextUrl.searchParams.get('monogram') === '1'
  if (!id || !TIERS.includes(tier)) {
    return NextResponse.json({ error: 'id e tier sao obrigatorios' }, { status: 400 })
  }

  // So imagens aprovadas do banco (evita usar a rota para processar qualquer arquivo).
  const entry = (await readManifest()).find((e) => e.id === id && e.status === 'aprovado')
  if (!entry) return NextResponse.json({ error: 'imagem nao encontrada' }, { status: 404 })

  const base = `banco-imagens/variantes/${ALGO_VERSION}/${id}/${monogram ? 'com-monograma' : 'sem-monograma'}/${tier}`
  try {
    const { blobs } = await list({ prefix: base })
    const infoBlob = blobs.find((b) => b.pathname === `${base}.json`)
    const fileBlob = blobs.find((b) => b.pathname === `${base}.jpg`)
    if (infoBlob && fileBlob) {
      const res = await fetch(`${infoBlob.url}?t=${Date.now()}`, { cache: 'no-store' })
      if (res.ok) {
        const info = (await res.json()) as VariantInfo
        return NextResponse.json({ ...info, url: fileBlob.url, cached: true })
      }
    }

    const origRes = await fetch(entry.imageUrl, { cache: 'no-store' })
    if (!origRes.ok) throw new Error('nao foi possivel ler o original')
    const original = Buffer.from(await origRes.arrayBuffer())

    let logoSvg: string | undefined
    if (monogram) {
      const logoRes = await fetch(new URL('/assets/logos/sindiconet-simbolo-branca.svg', req.nextUrl.origin))
      if (logoRes.ok) logoSvg = await logoRes.text()
    }

    const src = await loadSource(original, logoSvg)
    const { info, buf } = await buildVariant(src, tier)
    // Se a versao ficou maior que o original (acontece com JPGs ja bem comprimidos),
    // avisa: nesse caso o melhor e baixar o original.
    if (buf.length >= original.length && !monogram) {
      info.note = 'O original ja e mais leve que esta versao. Prefira baixar o original.'
    }

    const file = await put(`${base}.jpg`, buf, {
      access: 'public', contentType: 'image/jpeg', addRandomSuffix: false, allowOverwrite: true,
    })
    await put(`${base}.json`, JSON.stringify(info), {
      access: 'public', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true,
    })
    return NextResponse.json({ ...info, url: file.url, cached: false })
  } catch (error) {
    console.error('photo-bank variants error:', error)
    return NextResponse.json({ error: 'Nao foi possivel gerar esta versao' }, { status: 500 })
  }
}
