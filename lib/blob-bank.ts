import { BlobNotFoundError, BlobPreconditionFailedError, head, list, put } from '@vercel/blob'
import { createHash } from 'crypto'

// Manifesto do Banco de Imagens, persistido como um unico JSON no Vercel Blob.
// Volume esperado e baixo (revisao semanal), entao um arquivo-manifesto unico
// e suficiente - evita a necessidade de um banco de dados separado.

export interface BankEntry {
  id: string
  imageUrl: string
  prompt: string
  description: string
  styles: string[]
  subjects?: string[]
  pillar: string | null
  status: 'pendente' | 'aprovado' | 'reprovado'
  // SHA-256 do arquivo original: identifica imagens EXATAMENTE iguais (byte a byte)
  hash?: string
  createdAt: string
  reviewedAt?: string
  reviewNote?: string
}

const MANIFEST_PATH = 'banco-imagens/manifest.json'

const BACKUP_PREFIX = 'banco-imagens/backup/manifest-'
const MAX_ATTEMPTS = 6

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const cleanEtag = (etag: string | null) => (etag || '').replace(/^W\//, '').replace(/"/g, '')

interface ManifestState {
  entries: BankEntry[]
  raw: string
  // null apenas quando o manifesto comprovadamente ainda nao existe
  etag: string | null
}

// Le o manifesto. Se a leitura falhar, LANCA ERRO em vez de devolver lista vazia:
// devolver vazio faria a proxima gravacao apagar o banco inteiro.
async function loadManifest(): Promise<ManifestState> {
  let lastError: unknown
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await wait(300 * attempt)
    try {
      const info = await head(MANIFEST_PATH)
      // Cache-bust: evita receber do CDN uma copia antiga logo apos uma escrita.
      const res = await fetch(`${info.url}?t=${Date.now()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(`leitura do manifesto retornou ${res.status}`)
      const raw = await res.text()
      if (Buffer.byteLength(raw) !== info.size) throw new Error('manifesto incompleto ou desatualizado')
      const served = res.headers.get('etag')
      if (served && cleanEtag(served) !== cleanEtag(info.etag) && attempt < 2) {
        throw new Error('manifesto desatualizado')
      }
      const data = JSON.parse(raw)
      if (!Array.isArray(data)) throw new Error('manifesto em formato inesperado')
      return { entries: data, raw, etag: info.etag }
    } catch (err) {
      if (err instanceof BlobNotFoundError) {
        const { blobs } = await list({ prefix: BACKUP_PREFIX, limit: 1 })
        if (blobs.length > 0) throw new Error('manifesto ausente, mas ha copia de seguranca: restaure antes de gravar')
        return { entries: [], raw: '', etag: null }
      }
      lastError = err
    }
  }
  console.error('loadManifest error:', lastError)
  throw new Error('Nao foi possivel ler o banco de imagens. Nada foi alterado.')
}

export async function readManifest(): Promise<BankEntry[]> {
  return (await loadManifest()).entries
}

// Copia de seguranca: guarda a lista como estava antes da primeira alteracao de cada dia.
async function backupManifest(raw: string): Promise<void> {
  const path = `${BACKUP_PREFIX}${new Date().toISOString().slice(0, 10)}.json`
  const { blobs } = await list({ prefix: path, limit: 1 })
  if (blobs.length > 0) return
  try {
    await put(path, raw, {
      access: 'public',
      contentType: 'application/json',
      addRandomSuffix: false,
      allowOverwrite: false,
    })
  } catch (err) {
    // Outra gravacao pode ter criado a copia do dia neste mesmo instante.
    const again = await list({ prefix: path, limit: 1 })
    if (again.blobs.length === 0) throw err
  }
}

// Unico caminho de gravacao: le, altera e grava somente se ninguem mudou a lista
// nesse meio tempo (ifMatch). Se mudou, le de novo e refaz a alteracao.
async function mutateManifest(change: (entries: BankEntry[]) => BankEntry[]): Promise<void> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const { entries, raw, etag } = await loadManifest()
    const next = change(entries)
    if (next === entries) return
    // Nenhuma operacao do banco remove mais de uma imagem por vez.
    if (next.length < entries.length - 1) throw new Error('Gravacao recusada: a lista perderia varias imagens.')
    if (etag) await backupManifest(raw)
    try {
      await put(MANIFEST_PATH, JSON.stringify(next, null, 2), {
        access: 'public',
        contentType: 'application/json',
        addRandomSuffix: false,
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
      })
      return
    } catch (err) {
      if (!(err instanceof BlobPreconditionFailedError)) throw err
      await wait(150 * (attempt + 1) + Math.random() * 150)
    }
  }
  throw new Error('O banco de imagens esta sendo alterado por outra pessoa. Tente novamente.')
}

export async function addEntry(entry: BankEntry): Promise<void> {
  await mutateManifest((entries) => [entry, ...entries])
}

export async function updateEntry(
  id: string,
  patch: Partial<BankEntry>
): Promise<BankEntry | null> {
  let updated: BankEntry | null = null
  await mutateManifest((entries) => {
    const found = entries.find((e) => e.id === id)
    updated = found ? { ...found, ...patch } : null
    return updated ? entries.map((e) => (e.id === id ? (updated as BankEntry) : e)) : entries
  })
  return updated
}

export async function deleteEntry(id: string): Promise<void> {
  await mutateManifest((entries) =>
    entries.some((e) => e.id === id) ? entries.filter((e) => e.id !== id) : entries
  )
}

export function sha256(buffer: Buffer | ArrayBuffer | Uint8Array): string {
  return createHash('sha256').update(buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : buffer).digest('hex')
}

// Procura no banco (qualquer status) uma imagem com o mesmo hash.
export function findDuplicate(entries: BankEntry[], hash: string): BankEntry | undefined {
  return entries.find((e) => e.hash === hash)
}

// Calcula o hash das imagens antigas (enviadas antes da verificacao existir).
// Processa em lotes para nao estourar o tempo da funcao; devolve quantas faltam.
export async function backfillHashes(limit = 30): Promise<{ done: number; remaining: number; failed: number }> {
  const current = await readManifest()
  const pending = current.filter((e) => !e.hash && e.imageUrl)
  const batch = pending.slice(0, limit)
  let done = 0
  let failed = 0
  const hashes = new Map<string, string>()
  await Promise.all(
    batch.map(async (e) => {
      try {
        const res = await fetch(e.imageUrl, { cache: 'no-store' })
        if (!res.ok) throw new Error(String(res.status))
        hashes.set(e.id, sha256(await res.arrayBuffer()))
        done++
      } catch {
        failed++
      }
    })
  )
  if (hashes.size > 0) {
    await mutateManifest((entries) =>
      entries.map((e) => (hashes.has(e.id) && !e.hash ? { ...e, hash: hashes.get(e.id) } : e))
    )
  }
  return { done, remaining: Math.max(0, pending.length - done - failed), failed }
}
