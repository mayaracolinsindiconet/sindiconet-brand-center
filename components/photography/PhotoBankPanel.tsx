'use client'

import { useState, useEffect, useCallback } from 'react'
import { upload } from '@vercel/blob/client'
import {
  DEFAULT_PROFILE,
  PROFILE_OPTIONS,
  SUBJECT_CHIPS,
  getStyleChips,
  getAllEntryTagChips,
  profileTag,
  TAG_SINDICONET,
  TAG_PRO,
  type PhotoProfile,
} from '@/lib/photo-profiles'

const BANK_PIN_KEY = 'banco-imagens-pin'

// Foto escolhida para envio. As tags sao sugeridas por IA logo apos a escolha
// (uma chamada por foto) e podem ser corrigidas antes de enviar.
type PendingUpload = {
  key: string
  file: File
  preview: string
  status: 'analisando' | 'pronto' | 'erro'
  styles: string[]
  subjects: string[]
  open: boolean
}

// O pilar fotografico nao e mais escolhido pelo usuario: a IA analisa a cena
// descrita e decide internamente qual pilar (ou o especial de obra/reforma)
// melhor se adequa. Ver PILLAR_AUTO usado no envio do formulario.
const PILLAR_AUTO = 'auto'

// As tags de estilo dependem do perfil escolhido (SíndicoNet ou PRO): ver lib/photo-profiles.ts

const FORMATS = [
  { id: 'quadrado', label: 'Quadrado', hint: '1:1' },
  { id: 'retrato', label: 'Retrato', hint: '2:3' },
  { id: 'paisagem', label: 'Paisagem', hint: '3:2' },
]

const LOGO_URL = '/assets/logos/sindiconet-simbolo-branca.svg'
const LOGO_RATIO = 88 / 99 // largura / altura do simbolo
const MAX_SMALL_BYTES = 50 * 1024

const PROFILE_FILTER_CHIPS = [
  { id: 'sindiconet', label: 'SíndicoNet' },
  { id: 'pro', label: 'SíndicoNet PRO' },
]

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem')) }
    img.src = url
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('canvas'))), type, quality)
  })
}

function drawScene(img: HTMLImageElement, logo: HTMLImageElement | null, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)
  if (logo) {
    // Monograma branco, 80% de opacidade, no canto inferior direito, com margem de seguranca.
    const logoH = Math.min(height * 0.1, width * 0.1 / LOGO_RATIO)
    const logoW = logoH * LOGO_RATIO
    const margin = Math.min(width, height) * 0.05
    ctx.globalAlpha = 0.8
    ctx.drawImage(logo, width - logoW - margin, height - logoH - margin, logoW, logoH)
    ctx.globalAlpha = 1
  }
  return canvas
}

const APPROVED_PAGE_SIZE = 12

// Lista de paginas clicaveis; 0 representa "..." quando ha muitas paginas.
function getPageList(current: number, total: number): number[] {
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set<number>([1, total, current - 1, current, current + 1])
  const sorted = Array.from(pages).filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out: number[] = []
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(0)
    out.push(n)
  })
  return out
}

type BankEntry = {
  id: string
  imageUrl: string
  prompt: string
  description: string
  styles: string[]
  subjects?: string[]
  pillar: string
  status: 'pendente' | 'aprovado' | 'reprovado'
  createdAt: string
  reviewedAt?: string
  reviewNote?: string
}

type Stage = 'form' | 'preview'

// Versoes otimizadas geradas no servidor (ver lib/image-optimizer.ts).
type VariantTier = 'superleve' | 'equilibrada' | 'alta'
type VariantState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; url: string; width: number; height: number; bytes: number; score: number; ok: boolean; note?: string }

const VARIANT_TIERS: { tier: VariantTier; label: string; hint: string }[] = [
  { tier: 'equilibrada', label: 'Equilibrada', hint: 'Menor peso mantendo qualidade muito alta. Indicada para a maioria dos usos.' },
  { tier: 'superleve', label: 'Superleve (até 50 KB)', hint: 'Para quando o limite de 50 KB é obrigatório, como e-mail marketing.' },
  { tier: 'alta', label: 'Alta qualidade', hint: 'Detalhes praticamente iguais ao original, com peso menor. Para uso profissional.' },
]

function formatBytes(n: number) {
  if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1).replace('.', ',') + ' MB'
  return Math.round(n / 1024) + ' KB'
}

export function PhotoBankPanel() {
  const [stage, setStage] = useState<Stage>('form')
  const [description, setDescription] = useState('')
  const [selectedStyles, setSelectedStyles] = useState<string[]>([])
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const pillar = PILLAR_AUTO
  const [profile, setProfile] = useState<PhotoProfile>(DEFAULT_PROFILE)
  const styleChips = getStyleChips(profile)
  const styleFilterChips = getAllEntryTagChips().filter((c) => c.id !== TAG_SINDICONET && c.id !== TAG_PRO)
  const [format, setFormat] = useState(FORMATS[2].id)

  const [promptEn, setPromptEn] = useState('')
  const [promptPt, setPromptPt] = useState('')
  const [generatingPrompt, setGeneratingPrompt] = useState(false)
  const [formError, setFormError] = useState('')
  const [promptCopied, setPromptCopied] = useState(false)

  const [approvedEntries, setApprovedEntries] = useState<BankEntry[]>([])
  const [loadingApproved, setLoadingApproved] = useState(true)

  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewPin, setReviewPin] = useState('')
  const [reviewPinInput, setReviewPinInput] = useState('')
  const [reviewPinError, setReviewPinError] = useState(false)
  const [pendingEntries, setPendingEntries] = useState<BankEntry[]>([])
  const [loadingPending, setLoadingPending] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadProgress, setUploadProgress] = useState('')
  // Tags pre-selecionadas para todas as imagens do proximo envio (o perfil ja entra marcado).
  const [pendingFiles, setPendingFiles] = useState<PendingUpload[]>([])
  const analyzingCount = pendingFiles.filter((p) => p.status === 'analisando').length

  const [lightboxEntry, setLightboxEntry] = useState<BankEntry | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [taggingSubjects, setTaggingSubjects] = useState<string[]>([])
  const [taggingStyles, setTaggingStyles] = useState<string[]>([])
  const [savingTags, setSavingTags] = useState(false)

  const [referenceImage, setReferenceImage] = useState<string | null>(null)
  const [referenceImageName, setReferenceImageName] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStyles, setFilterStyles] = useState<string[]>([])
  const [filterSubjects, setFilterSubjects] = useState<string[]>([])
  const [filterMatch, setFilterMatch] = useState<'all' | 'any'>('all')
  const [withMonogram, setWithMonogram] = useState(true)
  const [lightweight, setLightweight] = useState(false)
  const [downloadMode, setDownloadMode] = useState<'original' | 'small' | VariantTier | null>(null)
  // chave: id + monograma; valor: estado de cada versao otimizada
  const [variants, setVariants] = useState<Record<string, Partial<Record<VariantTier, VariantState>>>>({})
  const [originalInfo, setOriginalInfo] = useState<Record<string, { bytes?: number; width?: number; height?: number }>>({})
  // Filtro do banco e INDEPENDENTE do botao SíndicoNet / PRO usado na geracao de prompt.
  const [filterProfiles, setFilterProfiles] = useState<string[]>([])
  const activeProfileFilter = filterProfiles.join(',')
  const filterStylesKey = filterStyles.join(',')
  const filterSubjectsKey = filterSubjects.join(',')
  const [approvedPage, setApprovedPage] = useState(1)
  const [approvedTotal, setApprovedTotal] = useState(0)
  const [approvedTotalPages, setApprovedTotalPages] = useState(1)

  const fetchApproved = useCallback(async (opts?: { page?: number; search?: string; style?: string; subject?: string; profile?: string }) => {
    const page = opts?.page ?? approvedPage
    const search = opts?.search ?? searchQuery
    const styleFilter = opts?.style ?? filterStylesKey
    const subjectFilter = opts?.subject ?? filterSubjectsKey
    const profileFilter = opts?.profile ?? activeProfileFilter
    setLoadingApproved(true)
    try {
      const params = new URLSearchParams()
      params.set('status', 'aprovado')
      params.set('page', String(page))
      params.set('limit', String(APPROVED_PAGE_SIZE))
      if (search) params.set('search', search)
      if (styleFilter) params.set('style', styleFilter)
      if (subjectFilter) params.set('subject', subjectFilter)
      if (profileFilter) params.set('profile', profileFilter)
      params.set('match', filterMatch)
      const res = await fetch('/api/photo-bank?' + params.toString())
      if (res.ok) {
        const data = await res.json()
        const sorted = [...(data.entries || [])].sort(
          (a: BankEntry, b: BankEntry) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        setApprovedEntries(sorted)
        setApprovedTotal(data.total || 0)
        setApprovedTotalPages(data.totalPages || 1)
      }
    } finally {
      setLoadingApproved(false)
    }
  }, [approvedPage, searchQuery, filterStylesKey, filterSubjectsKey, activeProfileFilter, filterMatch])

  useEffect(() => {
    fetchApproved()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approvedPage, searchQuery, filterStylesKey, filterSubjectsKey, activeProfileFilter, filterMatch])

  // Debounce da busca por texto: atualiza searchQuery 400ms apos o usuario parar de digitar,
  // e volta para a pagina 1 sempre que o filtro mudar.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim())
      setApprovedPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput])

  useEffect(() => {
    setTaggingSubjects(lightboxEntry?.subjects || [])
    setTaggingStyles(lightboxEntry?.styles || [])
  }, [lightboxEntry])

  function toggleIn(list: string[], id: string) {
    return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
  }

  function toggleFilterStyle(id: string) {
    setFilterStyles((prev) => toggleIn(prev, id))
    setApprovedPage(1)
  }

  function toggleFilterSubject(id: string) {
    setFilterSubjects((prev) => toggleIn(prev, id))
    setApprovedPage(1)
  }

  function toggleFilterProfile(id: string) {
    setFilterProfiles((prev) => toggleIn(prev, id))
    setApprovedPage(1)
  }

  function clearFilters() {
    setSearchInput('')
    setSearchQuery('')
    setFilterStyles([])
    setFilterSubjects([])
    setFilterProfiles([])
    setApprovedPage(1)
  }

  useEffect(() => {
    const saved = sessionStorage.getItem(BANK_PIN_KEY)
    if (saved) setReviewPin(saved)
  }, [])

  // Ao trocar o perfil, as tags de estilo sao filtradas automaticamente:
  // as que nao existem no novo perfil saem da selecao e do filtro do banco.
  function handleProfileChange(next: PhotoProfile) {
    if (next === profile) return
    const allowed = new Set(getStyleChips(next).map((c) => c.id))
    setProfile(next)
    setSelectedStyles((prev) => prev.filter((id) => allowed.has(id)))
  }

  function toggleStyle(id: string) {
    setSelectedStyles((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  function toggleSubject(id: string) {
    setSelectedSubjects((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  function toggleTaggingStyle(id: string) {
    setTaggingStyles((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  function toggleTaggingSubject(id: string) {
    setTaggingSubjects((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  function handleReferenceImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      const original = typeof reader.result === 'string' ? reader.result : null
      if (!original) return
      // Reduz a imagem de referencia antes de enviar: a Vercel recusa
      // requisicoes acima de 4,5 MB (erro 413) e a IA de visao nao precisa
      // de mais que ~1280 px para ler a cena.
      const compact = await shrinkReferenceImage(original).catch(() => original)
      setReferenceImage(compact)
      setReferenceImageName(file.name)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  function shrinkReferenceImage(dataUrl: string, maxSide = 1280, quality = 0.85): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return reject(new Error('canvas indisponivel'))
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, w, h)
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = () => reject(new Error('imagem invalida'))
      img.src = dataUrl
    })
  }

  function clearReferenceImage() {
    setReferenceImage(null)
    setReferenceImageName('')
  }

  async function generatePrompt() {
    setGeneratingPrompt(true)
    setFormError('')
    try {
      const endpoint = referenceImage ? '/api/generate-photo-prompt-from-image' : '/api/generate-photo-prompt'
      const body = referenceImage
        ? { imageBase64: referenceImage, description, styles: selectedStyles, subjects: selectedSubjects, pillar, format, profile, lightweight }
        : { description, styles: selectedStyles, subjects: selectedSubjects, pillar, format, profile, lightweight }
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        const fallback =
          res.status === 413
            ? 'Erro ao gerar prompt: a imagem de referencia e grande demais. Tente outra imagem.'
            : res.status === 504
              ? 'Erro ao gerar prompt: a IA demorou demais para responder. Tente de novo.'
              : `Erro ao gerar prompt (codigo ${res.status})`
        throw new Error(data.error || fallback)
      }
      setPromptEn(data.promptEn || data.prompt || '')
      setPromptPt(data.promptPt || '')
      setStage('preview')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao gerar prompt')
    } finally {
      setGeneratingPrompt(false)
    }
  }

  function backToEdit() {
    setStage('form')
  }

  async function copyPrompt() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(promptEn)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = promptEn
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.focus()
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setPromptCopied(true)
      setTimeout(() => setPromptCopied(false), 2000)
    } catch {
      setFormError('Nao foi possivel copiar o prompt')
    }
  }

  function novoPrompt() {
    setStage('form')
    setDescription('')
    setSelectedStyles([])
    setSelectedSubjects([])
    setReferenceImage(null)
    setReferenceImageName('')
    setPromptEn('')
    setPromptPt('')
    setFormError('')
    setPromptCopied(false)
  }

  async function fetchPending(pin: string) {
    setLoadingPending(true)
    try {
      const res = await fetch('/api/photo-bank?status=pendente', { headers: { 'x-bank-pin': pin } })
      if (res.status === 401) {
        setReviewPinError(true)
        setReviewPin('')
        sessionStorage.removeItem(BANK_PIN_KEY)
        return
      }
      if (!res.ok) throw new Error()
      const data = await res.json()
      setPendingEntries(data.entries || [])
      setReviewPin(pin)
      sessionStorage.setItem(BANK_PIN_KEY, pin)
      setReviewPinError(false)
    } catch {
      setReviewPinError(true)
    } finally {
      setLoadingPending(false)
    }
  }

  function openReview() {
    setReviewOpen(true)
    if (reviewPin) fetchPending(reviewPin)
  }

  function submitReviewPin(e: React.FormEvent) {
    e.preventDefault()
    fetchPending(reviewPinInput)
  }

  async function reviewEntry(id: string, status: 'aprovado' | 'reprovado') {
    setActionId(id)
    try {
      const res = await fetch('/api/photo-bank/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-bank-pin': reviewPin },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error('Erro ao revisar')
      setPendingEntries((prev) => prev.filter((e) => e.id !== id))
      if (status === 'aprovado') {
        setApprovedPage(1)
        fetchApproved({ page: 1 })
      }
    } catch {
      // usuario pode tentar novamente
    } finally {
      setActionId(null)
    }
  }

  function updatePending(key: string, patch: Partial<PendingUpload>) {
    setPendingFiles((prev) => prev.map((p) => (p.key === key ? { ...p, ...patch } : p)))
  }

  function togglePendingTag(key: string, field: 'styles' | 'subjects', id: string) {
    setPendingFiles((prev) =>
      prev.map((p) => {
        if (p.key !== key) return p
        const list = p[field]
        return { ...p, [field]: list.includes(id) ? list.filter((t) => t !== id) : [...list, id] }
      })
    )
  }

  function removePending(key: string) {
    setPendingFiles((prev) => {
      const item = prev.find((p) => p.key === key)
      if (item) URL.revokeObjectURL(item.preview)
      return prev.filter((p) => p.key !== key)
    })
  }

  function clearPending() {
    setPendingFiles((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.preview))
      return []
    })
  }

  // Reduz a foto para ~640 px antes de mandar a IA: basta para reconhecer a cena
  // e evita o limite de tamanho das requisicoes.
  function shrinkForTagging(file: File, maxSide = 640): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) { URL.revokeObjectURL(url); return reject(new Error('canvas indisponivel')) }
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        URL.revokeObjectURL(url)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem invalida')) }
      img.src = url
    })
  }

  async function autoTag(item: PendingUpload) {
    try {
      const imageBase64 = await shrinkForTagging(item.file)
      const res = await fetch('/api/photo-bank/auto-tag', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-bank-pin': reviewPin },
        body: JSON.stringify({ imageBase64 }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !Array.isArray(data.styles)) throw new Error(data.error || 'falha')
      updatePending(item.key, { status: 'pronto', styles: data.styles, subjects: Array.isArray(data.subjects) ? data.subjects : [] })
    } catch {
      // sem sugestao: fica com a tag de perfil padrao para a equipe completar
      updatePending(item.key, { status: 'erro', open: true })
    }
  }

  // Analisa varias fotos em paralelo, ate 3 por vez.
  async function autoTagAll(items: PendingUpload[]) {
    const queue = [...items]
    const worker = async () => {
      while (queue.length) {
        const next = queue.shift()
        if (next) await autoTag(next)
      }
    }
    await Promise.all([worker(), worker(), worker()])
  }

  // O banco aceita apenas JPG e PNG. O tipo e deduzido pelo tipo do arquivo ou, se o
  // navegador nao informar, pela extensao. Devolve null quando nao for JPG/PNG.
  function getAllowedContentType(file: File): 'image/jpeg' | 'image/png' | null {
    const ext = (file.name.split('.').pop() || '').toLowerCase()
    if (file.type === 'image/jpeg' || ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
    if (file.type === 'image/png' || ext === 'png') return 'image/png'
    return null
  }

  async function sha256Hex(file: File): Promise<string> {
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')
  }

  function handlePickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    const picked = Array.from(files)
    setUploadError('')
    const existing = new Set(pendingFiles.map((p) => p.key))
    const fresh: PendingUpload[] = picked
      .filter((f) => getAllowedContentType(f) !== null)
      .map((f) => ({
        key: f.name + ':' + f.size + ':' + f.lastModified,
        file: f,
        preview: URL.createObjectURL(f),
        status: 'analisando' as const,
        styles: [profileTag(profile)],
        subjects: [],
        open: false,
      }))
      .filter((p) => !existing.has(p.key))
    const rejected = picked.filter((f) => getAllowedContentType(f) === null).map((f) => f.name)
    if (rejected.length) setUploadError('Ignorado(s) por nao ser JPG ou PNG: ' + rejected.join(', ') + '.')
    setPendingFiles((prev) => [...prev, ...fresh])
    e.target.value = ''
    if (fresh.length) void autoTagAll(fresh)
  }

  async function handleUpload() {
    if (pendingFiles.length === 0) return
    setUploading(true)
    setUploadError('')
    const items = pendingFiles
    const fileList = items.filter((p) => getAllowedContentType(p.file) !== null)
    const rejected = items.filter((p) => getAllowedContentType(p.file) === null).map((p) => p.file.name)
    const pinHeaders = { 'x-bank-pin': reviewPin }
    let successCount = 0
    const failed: string[] = []
    const duplicated: string[] = []

    // Antes de enviar, garante que as imagens antigas do banco tenham o "codigo" de
    // comparacao, para que a deteccao de imagens exatamente iguais valha para tudo.
    try {
      for (let round = 0; round < 40; round++) {
        setUploadProgress('Verificando imagens ja existentes...')
        const res = await fetch('/api/photo-bank/hashes', { method: 'POST', headers: pinHeaders })
        if (!res.ok) break
        const data = await res.json()
        if (!data.remaining || (!data.done && !data.failed)) break
      }
    } catch {
      // segue o envio mesmo sem a verificacao das antigas
    }

    for (let i = 0; i < fileList.length; i++) {
      const item = fileList[i]
      const file = item.file
      const label = (i + 1) + '/' + fileList.length
      try {
        // 1) codigo do arquivo + conferencia de duplicada ANTES de enviar
        setUploadProgress('Conferindo ' + label + '...')
        const hash = await sha256Hex(file)
        const checkRes = await fetch('/api/photo-bank/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...pinHeaders },
          body: JSON.stringify({ hash }),
        })
        if (!checkRes.ok) throw new Error('falha na conferencia de duplicadas')
        const check = await checkRes.json()
        if (check.duplicate) {
          duplicated.push(file.name + ' (igual a "' + (check.duplicate.description || check.duplicate.id) + '", ' + check.duplicate.status + ')')
          continue
        }

        // 2) envio direto ao armazenamento (sem limite de tamanho da funcao do servidor)
        setUploadProgress('Enviando ' + label + '...')
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const blob = await upload('banco-imagens/' + Date.now() + '-' + safeName, file, {
          access: 'public',
          handleUploadUrl: '/api/photo-bank/upload-token',
          headers: pinHeaders,
          contentType: getAllowedContentType(file) || 'image/jpeg',
          multipart: file.size > 15 * 1024 * 1024,
        })

        // 3) registro no banco com as tags pre-selecionadas
        const regRes = await fetch('/api/photo-bank/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...pinHeaders },
          body: JSON.stringify({ url: blob.url, fileName: file.name, hash, styles: item.styles, subjects: item.subjects }),
        })
        if (regRes.status === 409) {
          const dupData = await regRes.json().catch(() => ({}))
          duplicated.push(file.name + ' (igual a "' + (dupData.duplicate?.description || 'imagem ja existente') + '")')
          continue
        }
        if (!regRes.ok) throw new Error('falha ao registrar no banco')
        successCount++
      } catch (err) {
        const reason = err instanceof Error && err.message ? err.message : 'erro desconhecido'
        failed.push(file.name + ' [' + reason + ']')
      }
    }
    setUploadProgress('')
    const messages: string[] = []
    if (successCount > 0) messages.push(successCount + ' imagem(ns) enviada(s).')
    if (rejected.length > 0) {
      messages.push('Ignorado(s) por nao ser JPG ou PNG: ' + rejected.join(', ') + '.')
    }
    if (duplicated.length > 0) {
      messages.push('Nao enviada(s) por ja existir uma imagem exatamente igual: ' + duplicated.join('; ') + '.')
    }
    if (failed.length > 0) {
      messages.push('Falha ao enviar: ' + failed.join('; ') + '.')
    }
    if (messages.length > 0) setUploadError(messages.join(' '))
    setApprovedPage(1)
    await fetchApproved({ page: 1 })
    setUploading(false)
    clearPending()
  }

  async function deleteApprovedEntry(id: string) {
    if (!reviewPin) return
    setDeletingId(id)
    try {
      const res = await fetch('/api/photo-bank/' + id, {
        method: 'DELETE',
        headers: { 'x-bank-pin': reviewPin },
      })
      if (!res.ok) throw new Error()
      setLightboxEntry(null)
      await fetchApproved()
    } catch {
      // usuario pode tentar novamente
    } finally {
      setDeletingId(null)
    }
  }

  async function saveTags() {
    if (!lightboxEntry || !reviewPin) return
    setSavingTags(true)
    try {
      const res = await fetch('/api/photo-bank/' + lightboxEntry.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-bank-pin': reviewPin },
        body: JSON.stringify({ subjects: taggingSubjects, styles: taggingStyles }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      const updated = data.entry as BankEntry
      setApprovedEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
      setPendingEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
      setLightboxEntry(null)
    } catch {
      // usuario pode tentar novamente
    } finally {
      setSavingTags(false)
    }
  }

  const variantKey = (id: string, mono: boolean) => id + (mono ? ':m' : ':s')

  useEffect(() => {
    if (!lightboxEntry) return
    const entry = lightboxEntry
    const key = variantKey(entry.id, withMonogram)
    // peso do original (para mostrar o percentual de reducao)
    if (originalInfo[entry.id]?.bytes === undefined) {
      fetch(entry.imageUrl, { method: 'HEAD' })
        .then((r) => {
          const len = Number(r.headers.get('content-length') || 0)
          if (len) setOriginalInfo((prev) => ({ ...prev, [entry.id]: { ...prev[entry.id], bytes: len } }))
        })
        .catch(() => {})
    }
    for (const { tier } of VARIANT_TIERS) {
      const current = variants[key]?.[tier]
      if (current && current.status !== 'error') continue
      setVariants((prev) => ({ ...prev, [key]: { ...prev[key], [tier]: { status: 'loading' } } }))
      fetch('/api/photo-bank/variants?id=' + encodeURIComponent(entry.id) + '&tier=' + tier + '&monogram=' + (withMonogram ? '1' : '0'))
        .then(async (r) => {
          const data = await r.json().catch(() => ({}))
          if (!r.ok || !data.url) throw new Error(data.error || 'falha')
          setVariants((prev) => ({
            ...prev,
            [key]: { ...prev[key], [tier]: { status: 'ready', url: data.url, width: data.width, height: data.height, bytes: data.bytes, score: data.score, ok: data.ok, note: data.note } },
          }))
        })
        .catch(() => setVariants((prev) => ({ ...prev, [key]: { ...prev[key], [tier]: { status: 'error' } } })))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxEntry, withMonogram])

  async function downloadVariant(entry: BankEntry, tier: VariantTier) {
    const v = variants[variantKey(entry.id, withMonogram)]?.[tier]
    if (!v || v.status !== 'ready') return
    setDownloadingId(entry.id)
    setDownloadMode(tier)
    try {
      const blob = await (await fetch(v.url)).blob()
      const baseName = (entry.description || entry.id).replace(/[^a-zA-Z0-9-_ ]/g, '')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = baseName + '-' + tier + '.jpg'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      window.open(v.url, '_blank')
    } finally {
      setDownloadingId(null)
      setDownloadMode(null)
    }
  }

  async function downloadImage(entry: BankEntry, mode: 'original' | 'small' = 'original') {
    setDownloadingId(entry.id)
    setDownloadMode(mode)
    try {
      const res = await fetch(entry.imageUrl)
      const sourceBlob = await res.blob()
      const baseName = (entry.description || entry.id).replace(/[^a-zA-Z0-9-_ ]/g, '')
      let outBlob: Blob = sourceBlob
      let ext = (entry.imageUrl.split('.').pop() || 'png').split('?')[0].toLowerCase()
      let suffix = ''

      if (withMonogram || mode === 'small') {
        const img = await loadImageFromBlob(sourceBlob)
        let logo: HTMLImageElement | null = null
        if (withMonogram) {
          const logoRes = await fetch(LOGO_URL)
          logo = await loadImageFromBlob(await logoRes.blob())
        }
        const w0 = img.naturalWidth
        const h0 = img.naturalHeight

        if (mode === 'small') {
          // Procura a maior qualidade possivel que caiba em 50 KB; so reduz as dimensoes
          // quando a qualidade necessaria ficaria baixa demais.
          const scales = [1, 0.85, 0.7, 0.6, 0.5, 0.42, 0.35, 0.3]
          const GOOD_QUALITY = 0.75
          let best: Blob | null = null
          for (const sc of scales) {
            const canvas = drawScene(img, logo, Math.max(1, Math.round(w0 * sc)), Math.max(1, Math.round(h0 * sc)))
            let lo = 0.4
            let hi = 0.95
            let fit: Blob | null = null
            let fitQ = 0
            const top = await canvasToBlob(canvas, 'image/jpeg', hi)
            if (top.size <= MAX_SMALL_BYTES) { fit = top; fitQ = hi } else {
              for (let i = 0; i < 7; i++) {
                const mid = (lo + hi) / 2
                const b = await canvasToBlob(canvas, 'image/jpeg', mid)
                if (b.size <= MAX_SMALL_BYTES) { fit = b; fitQ = mid; lo = mid } else { hi = mid }
              }
            }
            if (fit) {
              best = fit
              if (fitQ >= GOOD_QUALITY) break
            }
          }
          if (!best) {
            const canvas = drawScene(img, logo, Math.max(1, Math.round(w0 * 0.25)), Math.max(1, Math.round(h0 * 0.25)))
            best = await canvasToBlob(canvas, 'image/jpeg', 0.4)
          }
          outBlob = best
          ext = 'jpg'
          suffix = '-50kb'
        } else {
          const canvas = drawScene(img, logo, w0, h0)
          const isPng = ext === 'png'
          outBlob = await canvasToBlob(canvas, isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.95)
        }
      }

      const url = URL.createObjectURL(outBlob)
      const a = document.createElement('a')
      a.href = url
      a.download = baseName + suffix + '.' + ext
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      window.open(entry.imageUrl, '_blank')
    } finally {
      setDownloadingId(null)
      setDownloadMode(null)
    }
  }

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Coluna esquerda: gerador de prompt */}
        <div className="bg-white rounded-2xl border border-black/[0.06] p-6 md:p-8">
          {stage === 'form' && (
            <>
              <div className="mb-5">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Tipo de imagem</label>
                <div className="grid grid-cols-2 gap-2">
                  {PROFILE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleProfileChange(opt.id)}
                      aria-pressed={profile === opt.id}
                      className={
                        'px-4 py-3 rounded-xl text-left transition-colors border ' +
                        (profile === opt.id
                          ? 'bg-[#101e37] text-white border-[#101e37]'
                          : 'bg-[#F4F6F8] text-[#3D3D3D]/70 border-transparent hover:border-black/10')
                      }
                    >
                      <span className="block text-sm font-semibold font-body">{opt.label}</span>
                      <span className="block text-[11px] font-body opacity-60">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Formato da imagem</label>
                <div className="flex flex-wrap gap-2">
                  {FORMATS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFormat(f.id)}
                      className={
                        'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                        (format === f.id ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                      }
                    >
                      {f.label} <span className="opacity-60">({f.hint})</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Peso do arquivo</label>
                <button
                  type="button"
                  onClick={() => setLightweight((v) => !v)}
                  aria-pressed={lightweight}
                  className={
                    'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                    (lightweight ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                  }
                >
                  Imagem leve (ate 50 KB)
                </button>
                <p className="text-[10px] font-body text-[#3D3D3D]/50 mt-1.5">
                  Adiciona ao prompt o direcional para a imagem sair leve, sem perder qualidade.
                </p>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Descricao da cena</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: sindico reunido com moradores em area comum, luz natural da tarde..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-black/10 text-sm font-body text-[#3D3D3D] placeholder-[#3D3D3D]/40 bg-[#F4F6F8] resize-none focus:outline-none focus:ring-2 focus:ring-[#3e77db]/30"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Estilo visual</label>
                <div className="flex flex-wrap gap-2">
                  {styleChips.map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => toggleStyle(chip.id)}
                      className={
                        'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                        (selectedStyles.includes(chip.id) ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                      }
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Quem aparece na cena</label>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => toggleSubject(chip.id)}
                      className={
                        'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                        (selectedSubjects.includes(chip.id) ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                      }
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold font-body text-[#101e37] mb-2">Imagem de referencia (opcional)</label>
                {referenceImage ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F4F6F8] border border-black/[0.06]">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={referenceImage} alt="Referencia" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-body text-[#3D3D3D]/70 truncate">{referenceImageName}</p>
                      <p className="text-[10px] font-body text-[#3D3D3D]/40">O prompt sera gerado a partir desta imagem</p>
                    </div>
                    <button
                      onClick={clearReferenceImage}
                      className="shrink-0 text-xs font-semibold font-body text-[#3D3D3D]/50 hover:text-red-500 transition-colors"
                    >
                      Remover
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-black/10 bg-[#F4F6F8] text-xs font-semibold font-body text-[#3D3D3D]/60 cursor-pointer hover:bg-black/5 transition-colors">
                    Anexar imagem de referencia
                    <input type="file" accept="image/*" className="hidden" onChange={handleReferenceImage} />
                  </label>
                )}
                <p className="text-[10px] text-[#3D3D3D]/40 font-body mt-1.5">
                  A IA usa a cena da imagem como base, mas aplica a direcao visual da marca.
                </p>
              </div>

              <button
                onClick={generatePrompt}
                disabled={generatingPrompt || (!description.trim() && !referenceImage)}
                className="w-full py-3 rounded-xl bg-[#3e77db] hover:bg-[#2d63c8] text-white text-sm font-semibold font-body transition-colors disabled:opacity-40"
              >
                {generatingPrompt ? 'Gerando prompt...' : 'Gerar prompt'}
              </button>

              {formError && <p className="text-xs text-red-500 font-body mt-3 text-center">{formError}</p>}

              <p className="text-[10px] text-[#3D3D3D]/40 font-body mt-4 text-center">
                Voce vai revisar o prompt gerado antes de copia-lo.
              </p>
            </>
          )}

          {stage === 'preview' && (
            <>
              <p className="text-sm font-semibold font-body text-[#101e37] mb-3">
                Prompt gerado <span className="font-normal text-[#3D3D3D]/50">({PROFILE_OPTIONS.find((o) => o.id === profile)?.label})</span>
              </p>

              <div className="mb-4">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Prompt (ingles, enviado a IA)</p>
                <div className="p-4 rounded-xl bg-[#0d1929]">
                  <p className="text-sm font-mono text-white/80 leading-relaxed">{promptEn}</p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Traducao em portugues</p>
                <div className="p-4 rounded-xl bg-[#F4F6F8]">
                  <p className="text-sm font-body text-[#3D3D3D] leading-relaxed">{promptPt}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={backToEdit}
                  className="flex-1 py-3 rounded-xl bg-[#F4F6F8] hover:bg-black/5 text-[#3D3D3D]/70 text-sm font-semibold font-body transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={copyPrompt}
                  className="flex-1 py-3 rounded-xl bg-[#3e77db] hover:bg-[#2d63c8] text-white text-sm font-semibold font-body transition-colors"
                >
                  {promptCopied ? 'Copiado!' : 'Copiar prompt'}
                </button>
                <button
                  onClick={novoPrompt}
                  className="flex-1 py-3 rounded-xl bg-[#F4F6F8] hover:bg-black/5 text-[#3D3D3D]/70 text-sm font-semibold font-body transition-colors"
                >
                  Criar novo prompt
                </button>
              </div>

              {formError && <p className="text-xs text-red-500 font-body mt-3 text-center">{formError}</p>}

              <p className="text-[10px] text-[#3D3D3D]/40 font-body mt-4 text-center">
                Copie o prompt para gerar a imagem na ferramenta de IA de sua preferencia.
              </p>
            </>
          )}
        </div>

        {/* Coluna direita: banco aprovado */}
        <div>
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <p className="text-sm font-semibold font-body text-[#101e37]">
              Banco aprovado {approvedTotal > 0 && <span className="text-[#3D3D3D]/40 font-normal">({approvedTotal})</span>}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por descricao, estilo, mulher, sindico..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-black/10 text-xs font-body text-[#3D3D3D] placeholder-[#3D3D3D]/40 bg-[#F4F6F8] focus:outline-none focus:ring-2 focus:ring-[#3e77db]/30"
            />
            {(searchQuery || filterStyles.length > 0 || filterSubjects.length > 0 || filterProfiles.length > 0) && (
              <button
                onClick={clearFilters}
                className="shrink-0 px-3 py-2.5 rounded-xl text-xs font-semibold font-body text-[#3D3D3D]/50 hover:text-red-500 transition-colors"
              >
                Limpar
              </button>
            )}
          </div>

          <div className="mb-4 space-y-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Tipo</p>
              <div className="flex flex-wrap gap-1.5">
                {PROFILE_FILTER_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => toggleFilterProfile(chip.id)}
                    aria-pressed={filterProfiles.includes(chip.id)}
                    className={
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                      (filterProfiles.includes(chip.id) ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60 hover:bg-black/5')
                    }
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Caracteristicas</p>
              <div className="flex flex-wrap gap-1.5">
                {styleFilterChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => toggleFilterStyle(chip.id)}
                    aria-pressed={filterStyles.includes(chip.id)}
                    className={
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                      (filterStyles.includes(chip.id) ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60 hover:bg-black/5')
                    }
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Quem aparece</p>
              <div className="flex flex-wrap gap-1.5">
                {SUBJECT_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => toggleFilterSubject(chip.id)}
                    aria-pressed={filterSubjects.includes(chip.id)}
                    className={
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                      (filterSubjects.includes(chip.id) ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60 hover:bg-black/5')
                    }
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
            {(filterStyles.length + filterSubjects.length > 1) && (
              <div className="flex items-center gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body">Mostrar imagens com</p>
                {(['all', 'any'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => { setFilterMatch(m); setApprovedPage(1) }}
                    className={
                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                      (filterMatch === m ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60 hover:bg-black/5')
                    }
                  >
                    {m === 'all' ? 'todas as selecionadas' : 'qualquer uma'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loadingApproved ? (
            <p className="text-sm font-body text-[#3D3D3D]/40 text-center py-16">Carregando...</p>
          ) : approvedEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/10 bg-[#F4F6F8] px-8 py-16 text-center">
              <p className="text-sm font-body text-[#3D3D3D]/50">Nenhuma imagem aprovada ainda.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <button
                onClick={() => setLightboxEntry(approvedEntries[0])}
                className="relative block w-full rounded-2xl overflow-hidden border border-black/[0.06] bg-[#F4F6F8] aspect-[4/3] cursor-zoom-in"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={approvedEntries[0].imageUrl}
                  alt={approvedEntries[0].description || 'Imagem aprovada mais recente'}
                  className="w-full h-full object-cover"
                />
              </button>
              {approvedEntries.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {approvedEntries.slice(1).map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => setLightboxEntry(entry)}
                      className="relative block rounded-lg overflow-hidden border border-black/[0.06] bg-[#F4F6F8] aspect-square cursor-zoom-in"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={entry.imageUrl} alt={entry.description} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {approvedTotalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => setApprovedPage((p) => Math.max(1, p - 1))}
                    disabled={approvedPage <= 1}
                    className="px-3 py-1.5 rounded-lg bg-[#F4F6F8] hover:bg-black/5 text-[#3D3D3D]/70 text-xs font-semibold font-body transition-colors disabled:opacity-30"
                  >
                    Anterior
                  </button>
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    {getPageList(approvedPage, approvedTotalPages).map((item, idx) =>
                      item === 0 ? (
                        <span key={'gap' + idx} className="px-1 text-[11px] text-[#3D3D3D]/40">...</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setApprovedPage(item)}
                          aria-current={item === approvedPage ? 'page' : undefined}
                          className={
                            'min-w-[28px] px-2 py-1.5 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                            (item === approvedPage ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60 hover:bg-black/5')
                          }
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    onClick={() => setApprovedPage((p) => Math.min(approvedTotalPages, p + 1))}
                    disabled={approvedPage >= approvedTotalPages}
                    className="px-3 py-1.5 rounded-lg bg-[#F4F6F8] hover:bg-black/5 text-[#3D3D3D]/70 text-xs font-semibold font-body transition-colors disabled:opacity-30"
                  >
                    Proxima
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Acesso discreto a revisao semanal */}
      <div className="mt-10 text-center">
        {!reviewOpen && (
          <button
            onClick={openReview}
            className="text-[11px] text-[#3D3D3D]/30 hover:text-[#3D3D3D]/60 font-body underline underline-offset-2 transition-colors"
          >
            Acesso da equipe · Revisao semanal
          </button>
        )}
      </div>

      {reviewOpen && (
        <div className="mt-4 border-t border-black/[0.06] pt-8">
          {!reviewPin ? (
            <form onSubmit={submitReviewPin} className="max-w-xs mx-auto text-center space-y-3">
              <p className="text-sm font-body text-[#3D3D3D]/50">Digite o PIN da equipe para revisar</p>
              <input
                type="password"
                value={reviewPinInput}
                onChange={(e) => setReviewPinInput(e.target.value)}
                placeholder="PIN"
                className="w-full px-4 py-2.5 rounded-xl border border-black/10 text-sm font-body text-center bg-[#F4F6F8] focus:outline-none focus:ring-2 focus:ring-[#3e77db]/30"
              />
              {reviewPinError && <p className="text-xs text-red-500 font-body">PIN incorreto, tente novamente.</p>}
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#3e77db] hover:bg-[#2d63c8] text-white text-sm font-semibold font-body transition-colors">
                Entrar
              </button>
            </form>
          ) : (
            <>
              <p className="text-sm font-semibold font-body text-[#101e37] mb-4 text-center">Revisao semanal</p>
              <div className="max-w-xl mx-auto mb-6 p-4 rounded-xl bg-[#F4F6F8]">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="text-xs font-semibold font-body text-[#101e37]">Adicionar imagens existentes</p>
                    <p className="text-[10px] font-body text-[#3D3D3D]/50">
                      {uploading
                        ? uploadProgress || 'Enviando...'
                        : 'Apenas JPG e PNG. Escolha uma ou varias fotos: a IA marca as tags de cada uma. Confira, ajuste se precisar e clique em Enviar. Imagens exatamente iguais as ja existentes sao bloqueadas.'}
                    </p>
                  </div>
                  <label className={'shrink-0 px-4 py-2 rounded-lg bg-[#3e77db] hover:bg-[#2d63c8] text-white text-xs font-semibold font-body cursor-pointer transition-colors ' + (uploading ? 'opacity-50 pointer-events-none' : '')}>
                    {uploading ? 'Enviando...' : pendingFiles.length > 0 ? 'Adicionar mais fotos' : 'Escolher arquivos'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                      multiple
                      className="hidden"
                      onChange={handlePickFiles}
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>
              {pendingFiles.length > 0 && (
                <div className="max-w-xl mx-auto mb-4 p-4 rounded-xl bg-[#F4F6F8]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body">
                      {pendingFiles.length} {pendingFiles.length === 1 ? 'foto selecionada' : 'fotos selecionadas'}
                    </p>
                    {analyzingCount > 0 && (
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold font-body text-[#3e77db]">
                        <span className="w-3 h-3 rounded-full border-2 border-[#3e77db] border-t-transparent animate-spin" />
                        IA analisando {analyzingCount} {analyzingCount === 1 ? 'foto' : 'fotos'}...
                      </p>
                    )}
                  </div>
                  <ul className="mb-3 max-h-[420px] overflow-y-auto space-y-2 pr-1">
                    {pendingFiles.map((item) => {
                      const chipLabel = (id: string) =>
                        getAllEntryTagChips().find((c) => c.id === id)?.label || SUBJECT_CHIPS.find((c) => c.id === id)?.label || id
                      return (
                        <li key={item.key} className="rounded-lg bg-white p-2.5">
                          <div className="flex items-start gap-3">
                            <img src={item.preview} alt="" className="w-14 h-14 rounded-md object-cover shrink-0 bg-[#F4F6F8]" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-body text-[#101e37] truncate">{item.file.name}</p>
                                <button
                                  type="button"
                                  disabled={uploading}
                                  onClick={() => removePending(item.key)}
                                  className="shrink-0 text-[#3D3D3D]/40 hover:text-red-500 disabled:opacity-40 text-xs"
                                  aria-label={'Remover ' + item.file.name}
                                >
                                  ✕
                                </button>
                              </div>
                              {item.status === 'analisando' ? (
                                <p className="mt-1 text-[10px] font-body text-[#3e77db]">Analisando com IA...</p>
                              ) : (
                                <>
                                  {item.status === 'erro' && (
                                    <p className="mt-1 text-[10px] font-body text-amber-600">A IA nao conseguiu analisar esta foto. Marque as tags manualmente.</p>
                                  )}
                                  <div className="mt-1.5 flex flex-wrap gap-1">
                                    {[...item.styles, ...item.subjects].map((id) => (
                                      <span key={id} className="px-2 py-0.5 rounded-md bg-[#101e37] text-white text-[10px] font-semibold font-body">
                                        {chipLabel(id)}
                                      </span>
                                    ))}
                                    <button
                                      type="button"
                                      disabled={uploading}
                                      onClick={() => updatePending(item.key, { open: !item.open })}
                                      className="px-2 py-0.5 rounded-md bg-[#F4F6F8] text-[#3e77db] text-[10px] font-semibold font-body disabled:opacity-40"
                                    >
                                      {item.open ? 'Fechar' : 'Editar tags'}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                          {item.open && item.status !== 'analisando' && (
                            <div className="mt-2.5 pt-2.5 border-t border-black/[0.06]">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Tags</p>
                              <div className="flex flex-wrap gap-1.5 mb-2.5">
                                {getAllEntryTagChips().map((chip) => (
                                  <button
                                    key={chip.id}
                                    type="button"
                                    onClick={() => togglePendingTag(item.key, 'styles', chip.id)}
                                    className={
                                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                                      (item.styles.includes(chip.id) ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                                    }
                                  >
                                    {chip.label}
                                  </button>
                                ))}
                              </div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-1.5">Quem aparece</p>
                              <div className="flex flex-wrap gap-1.5">
                                {SUBJECT_CHIPS.map((chip) => (
                                  <button
                                    key={chip.id}
                                    type="button"
                                    onClick={() => togglePendingTag(item.key, 'subjects', chip.id)}
                                    className={
                                      'px-2.5 py-1 rounded-lg text-[11px] font-semibold font-body transition-colors ' +
                                      (item.subjects.includes(chip.id) ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                                    }
                                  >
                                    {chip.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleUpload}
                      disabled={uploading || analyzingCount > 0}
                      className="px-4 py-2 rounded-lg bg-[#101e37] hover:bg-[#0d1929] text-white text-xs font-semibold font-body transition-colors disabled:opacity-40"
                    >
                      {uploading ? 'Enviando...' : analyzingCount > 0 ? 'Aguardando a IA...' : 'Enviar ' + pendingFiles.length + (pendingFiles.length === 1 ? ' foto' : ' fotos')}
                    </button>
                    <button
                      type="button"
                      onClick={clearPending}
                      disabled={uploading}
                      className="px-4 py-2 rounded-lg bg-white text-[#3D3D3D]/60 text-xs font-semibold font-body disabled:opacity-40"
                    >
                      Limpar
                    </button>
                  </div>
                </div>
              )}
              {uploadError && <p className="text-xs text-red-500 font-body mb-4 text-center max-w-xl mx-auto">{uploadError}</p>}

              <EntryGrid
                entries={pendingEntries}
                loading={loadingPending}
                emptyMessage="Nenhuma imagem pendente de revisao no momento."
                renderActions={(entry) => (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => reviewEntry(entry.id, 'aprovado')}
                      disabled={actionId === entry.id}
                      className="flex-1 py-2 rounded-lg bg-[#3e77db] hover:bg-[#2d63c8] text-white text-xs font-semibold font-body transition-colors disabled:opacity-40"
                    >
                      Aprovar
                    </button>
                    <button
                      onClick={() => reviewEntry(entry.id, 'reprovado')}
                      disabled={actionId === entry.id}
                      className="flex-1 py-2 rounded-lg bg-[#F4F6F8] hover:bg-red-50 text-[#3D3D3D]/70 hover:text-red-500 text-xs font-semibold font-body transition-colors disabled:opacity-40"
                    >
                      Reprovar
                    </button>
                  </div>
                )}
              />
            </>
          )}
        </div>
      )}

      {lightboxEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 md:p-8"
          onClick={() => setLightboxEntry(null)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[92vh] overflow-y-auto overscroll-contain bg-white rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxEntry(null)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center text-sm"
              aria-label="Fechar"
            >
              ✕
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxEntry.imageUrl}
              alt={lightboxEntry.description}
              onLoad={(e) => {
                const el = e.currentTarget
                const id = lightboxEntry.id
                setOriginalInfo((prev) => ({ ...prev, [id]: { ...prev[id], width: el.naturalWidth, height: el.naturalHeight } }))
              }}
              className={"w-full object-contain bg-[#F4F6F8] " + (reviewPin ? "max-h-[38vh]" : "max-h-[70vh]")}
            />
            <div className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-body text-[#3D3D3D]/60 line-clamp-1">{lightboxEntry.description}</p>
                <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => downloadImage(lightboxEntry, 'original')}
                  disabled={downloadingId === lightboxEntry.id}
                  className="px-4 py-2 rounded-lg bg-[#3e77db] hover:bg-[#2d63c8] text-white text-xs font-semibold font-body transition-colors disabled:opacity-40"
                >
                  {downloadingId === lightboxEntry.id && downloadMode === 'original' ? 'Baixando...' : 'Baixar original'}
                </button>
                {reviewPin && (
                  <button
                    onClick={() => deleteApprovedEntry(lightboxEntry.id)}
                    disabled={deletingId === lightboxEntry.id}
                    className="px-4 py-2 rounded-lg bg-[#F4F6F8] hover:bg-red-50 text-[#3D3D3D]/70 hover:text-red-500 text-xs font-semibold font-body transition-colors disabled:opacity-40"
                  >
                    {deletingId === lightboxEntry.id ? 'Excluindo...' : 'Excluir'}
                  </button>
                )}
                </div>
              </div>
              <label className="mt-3 flex items-center gap-2 text-xs font-body text-[#3D3D3D]/70 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={withMonogram}
                  onChange={(e) => setWithMonogram(e.target.checked)}
                  className="w-4 h-4 accent-[#101e37]"
                />
                Adicionar monograma SíndicoNet (80% de opacidade, canto inferior direito) ao baixar
              </label>

              {(() => {
                const entry = lightboxEntry
                const key = variantKey(entry.id, withMonogram)
                const orig = originalInfo[entry.id] || {}
                const ext = (entry.imageUrl.split('?')[0].split('.').pop() || '').toUpperCase().replace('JPEG', 'JPG')
                const eq = variants[key]?.equilibrada
                return (
                  <div className="mt-4 pt-4 border-t border-black/[0.06]">
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body">Versões otimizadas</p>
                      <p className="text-[10px] font-body text-[#3D3D3D]/50">
                        Original: {ext}
                        {orig.width ? ' · ' + orig.width + '×' + orig.height + ' px' : ''}
                        {orig.bytes ? ' · ' + formatBytes(orig.bytes) : ''}
                      </p>
                    </div>
                    <div className="space-y-2">
                      {VARIANT_TIERS.map(({ tier, label, hint }) => {
                        const v = variants[key]?.[tier]
                        const reduction = v && v.status === 'ready' && orig.bytes ? Math.max(0, Math.round((1 - v.bytes / orig.bytes) * 100)) : null
                        const recommended = tier === 'equilibrada'
                        return (
                          <div
                            key={tier}
                            className={'rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-3 ' + (recommended ? 'bg-[#3e77db]/[0.06] ring-1 ring-[#3e77db]/30' : 'bg-[#F4F6F8]')}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-semibold font-body text-[#101e37]">{label}</p>
                                {recommended && (
                                  <span className="px-1.5 py-0.5 rounded bg-[#3e77db] text-white text-[9px] font-semibold uppercase tracking-wide font-body">Recomendada</span>
                                )}
                              </div>
                              <p className="text-[10px] font-body text-[#3D3D3D]/50 mt-0.5">{hint}</p>
                              {(!v || v.status === 'loading') && <p className="text-[10px] font-body text-[#3e77db] mt-1">Calculando a melhor versão...</p>}
                              {v?.status === 'error' && <p className="text-[10px] font-body text-red-500 mt-1">Não foi possível gerar esta versão agora.</p>}
                              {v?.status === 'ready' && (
                                <p className="text-[11px] font-body text-[#3D3D3D]/70 mt-1">
                                  <strong className="text-[#101e37]">{formatBytes(v.bytes)}</strong> · JPG · {v.width}×{v.height} px
                                  {reduction !== null ? ' · ' + reduction + '% menor que o original' : ''}
                                </p>
                              )}
                              {tier !== 'superleve' && v?.status === 'ready' && v.note && (
                                <p className="text-[10px] font-body text-amber-700 mt-1">{v.note}</p>
                              )}
                              {tier === 'superleve' && v?.status === 'ready' && !v.ok && (
                                <p className="text-[10px] font-body text-amber-700 mt-1">
                                  Esta imagem não chega a 50 KB sem perder qualidade visível.
                                  {eq && eq.status === 'ready' ? ' A versão equilibrada tem ' + formatBytes(eq.bytes) + ' e mantém a qualidade.' : ''}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => downloadVariant(entry, tier)}
                              disabled={v?.status !== 'ready' || downloadingId === entry.id}
                              className={
                                'shrink-0 px-4 py-2 rounded-lg text-xs font-semibold font-body transition-colors disabled:opacity-40 ' +
                                (recommended ? 'bg-[#3e77db] hover:bg-[#2d63c8] text-white' : 'bg-[#101e37] hover:bg-[#0d1929] text-white')
                              }
                            >
                              {downloadingId === entry.id && downloadMode === tier
                                ? 'Baixando...'
                                : tier === 'superleve' && v?.status === 'ready' && !v.ok
                                  ? 'Baixar mesmo assim'
                                  : 'Baixar'}
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })()}

              {reviewPin && (
                <div className="mt-4 pt-4 border-t border-black/[0.06]">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-2">Tipo e tags desta imagem</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {getAllEntryTagChips().map((chip) => (
                      <button
                        key={chip.id}
                        onClick={() => toggleTaggingStyle(chip.id)}
                        className={
                          'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                          (taggingStyles.includes(chip.id) ? 'bg-[#101e37] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                        }
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-[#3D3D3D]/40 font-body mb-2">Quem aparece nesta imagem</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {SUBJECT_CHIPS.map((chip) => (
                      <button
                        key={chip.id}
                        onClick={() => toggleTaggingSubject(chip.id)}
                        className={
                          'px-3 py-1.5 rounded-lg text-xs font-semibold font-body transition-colors ' +
                          (taggingSubjects.includes(chip.id) ? 'bg-[#3e77db] text-white' : 'bg-[#F4F6F8] text-[#3D3D3D]/60')
                        }
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                  <div className="sticky bottom-0 -mx-4 -mb-4 px-4 py-3 bg-white border-t border-black/[0.06]">
                    <button
                      onClick={saveTags}
                      disabled={savingTags}
                      className="px-4 py-2 rounded-lg bg-[#101e37] hover:bg-[#0d1929] text-white text-xs font-semibold font-body transition-colors disabled:opacity-40"
                    >
                      {savingTags ? 'Salvando...' : 'Salvar tags'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function EntryGrid({
  entries,
  loading,
  emptyMessage,
  renderActions,
}: {
  entries: BankEntry[]
  loading: boolean
  emptyMessage: string
  renderActions: (entry: BankEntry) => React.ReactNode
}) {
  if (loading) {
    return <p className="text-sm font-body text-[#3D3D3D]/40 text-center py-16">Carregando...</p>
  }
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-black/10 bg-[#F4F6F8] px-8 py-16 text-center">
        <p className="text-sm font-body text-[#3D3D3D]/50">{emptyMessage}</p>
      </div>
    )
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {entries.map((entry) => (
        <div key={entry.id} className="bg-white rounded-xl border border-black/[0.06] overflow-hidden">
          <div className="relative bg-[#F4F6F8] aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={entry.imageUrl} alt={entry.description} className="w-full h-full object-cover" />
          </div>
          <div className="p-3">
            <p className="text-xs font-body text-[#3D3D3D]/70 line-clamp-2">{entry.description}</p>
            {renderActions(entry)}
          </div>
        </div>
      ))}
    </div>
  )
}
