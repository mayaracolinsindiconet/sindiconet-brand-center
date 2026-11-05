import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { checkBankPin } from '@/lib/photo-bank-auth'
import { getStyleChips, SUBJECT_CHIPS, TAG_SINDICONET, TAG_PRO } from '@/lib/photo-profiles'

// Sugere as tags de uma imagem do Banco de Imagens com IA de visao.
// O navegador manda uma versao reduzida da foto (ate ~640 px) e recebe de volta
// o perfil (SíndicoNet ou PRO), as tags de estilo e o "quem aparece".
// As sugestoes sao so um ponto de partida: a equipe pode corrigir antes de enviar.

export const maxDuration = 30

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const SINDICONET_CHIPS = getStyleChips('sindiconet')
const PRO_CHIPS = getStyleChips('pro')
const STYLE_IDS = new Set([...SINDICONET_CHIPS, ...PRO_CHIPS].map((c) => c.id))
const SINDICONET_ONLY = new Set(SINDICONET_CHIPS.map((c) => c.id).filter((id) => !PRO_CHIPS.some((c) => c.id === id)))
const PRO_ONLY = new Set(PRO_CHIPS.map((c) => c.id).filter((id) => !SINDICONET_CHIPS.some((c) => c.id === id)))
const SUBJECT_IDS = new Set(SUBJECT_CHIPS.map((c) => c.id))

const STYLE_HELP: Record<string, string> = {
  premium: 'sofisticacao silenciosa, alto padrao, materiais nobres, muito espaco negativo',
  editorial: 'foto com cara de revista/reportagem, composicao intencional',
  humano: 'pessoas reais com expressao espontanea em primeiro plano',
  arquitetural: 'arquitetura, fachada ou predio como protagonista',
  corporativo: 'ambiente profissional/corporativo, roupa social, reuniao de trabalho',
  brasileiro: 'contexto visivelmente brasileiro/latino (cidade, vegetacao tropical, pessoas)',
  obras: 'obra, reforma, manutencao predial, canteiro, EPIs',
  escritorio: 'escritorio, mesa de trabalho, sala administrativa',
  condominio: 'condominio residencial: portaria, hall, areas comuns, piscina, garagem, predio residencial',
  'luz-natural': 'iluminacao natural, luz do dia ou de janela',
  'tons-neutros': 'paleta neutra/fria: bege, branco, cinza, azul escuro, sem cores saturadas',
  'pro-tecnologia-discreta': 'tecnologia presente de forma discreta (notebook, tablet, celular)',
  'pro-interface-dados': 'telas, dashboards, graficos ou interfaces de dados visiveis',
  'pro-ia-abstrata': 'representacao abstrata de inteligencia artificial',
  'pro-mesh-roxo': 'fundo ou elementos em gradiente roxo (mesh gradient)',
  'pro-luz-roxa': 'iluminacao roxa ou lilas na cena',
  'pro-3d-premium': 'render ou objeto 3D premium',
}

const SUBJECT_HELP: Record<string, string> = {
  mulher: 'uma mulher e a pessoa principal',
  homem: 'um homem e a pessoa principal',
  sindico: 'sindico(a) ou gestor(a) do condominio em acao (reuniao com moradores, prancheta, conversa na portaria)',
  trabalhador: 'profissional de manutencao/servicos (uniforme, ferramentas, EPI)',
  empresario: 'executivo(a) de roupa social em contexto corporativo',
  idoso: 'pessoa idosa aparece',
  crianca: 'crianca aparece',
  casal: 'um casal',
  familia: 'uma familia',
  grupo: 'grupo de pessoas, reuniao ou assembleia',
  seguranca: 'seguranca/vigilante uniformizado',
  zelador: 'zelador(a)/porteiro(a)',
  'sem-pessoas': 'nenhuma pessoa visivel',
}

const SYSTEM_PROMPT = `Voce classifica fotos para o Banco de Imagens da SíndicoNet (marca de gestao condominial).
Olhe a imagem e escolha SOMENTE ids das listas abaixo. Seja criterioso: marque uma tag apenas quando ela for claramente visivel na foto.

PERFIL (escolha um):
- "sindiconet": padrao geral da marca (luz natural, tons neutros, cotidiano de condominio).
- "pro": universo PRO, com luz roxa/lilas, gradiente roxo, tecnologia, IA ou dados em destaque.

ESTILOS (escolha de 2 a 6):
${Object.entries(STYLE_HELP).map(([id, d]) => `- "${id}": ${d}`).join('\n')}
Observacao: "luz-natural" e "tons-neutros" so valem para o perfil "sindiconet"; os ids que comecam com "pro-" so valem para o perfil "pro".

QUEM APARECE (escolha de 0 a 4; use "sem-pessoas" sozinho quando nao houver ninguem):
${Object.entries(SUBJECT_HELP).map(([id, d]) => `- "${id}": ${d}`).join('\n')}

Responda apenas com JSON neste formato:
{"profile":"sindiconet","styles":["..."],"subjects":["..."]}`

export async function POST(req: NextRequest) {
  const unauthorized = checkBankPin(req)
  if (unauthorized) return unauthorized

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'IA de visao nao configurada (OPENAI_API_KEY ausente)' }, { status: 500 })
  }

  try {
    const { imageBase64 } = (await req.json()) as { imageBase64?: string }
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json({ error: 'imagem ausente' }, { status: 400 })
    }
    const imageUrl = imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature: 0.2,
      max_tokens: 300,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Classifique esta foto.' },
            { type: 'image_url', image_url: { url: imageUrl, detail: 'low' } },
          ],
        },
      ],
    })

    const raw = completion.choices[0]?.message?.content ?? '{}'
    let parsed: { profile?: unknown; styles?: unknown; subjects?: unknown } = {}
    try {
      parsed = JSON.parse(raw)
    } catch {
      parsed = {}
    }

    const profile = parsed.profile === 'pro' ? 'pro' : 'sindiconet'
    const styles = (Array.isArray(parsed.styles) ? parsed.styles : [])
      .filter((s): s is string => typeof s === 'string' && STYLE_IDS.has(s))
      // remove tags que nao pertencem ao perfil escolhido
      .filter((s) => (profile === 'pro' ? !SINDICONET_ONLY.has(s) : !PRO_ONLY.has(s)))
    let subjects = (Array.isArray(parsed.subjects) ? parsed.subjects : [])
      .filter((s): s is string => typeof s === 'string' && SUBJECT_IDS.has(s))
    if (subjects.includes('sem-pessoas') && subjects.length > 1) {
      subjects = subjects.filter((s) => s !== 'sem-pessoas')
    }

    const profileTag = profile === 'pro' ? TAG_PRO : TAG_SINDICONET
    return NextResponse.json({
      profile,
      styles: [profileTag, ...Array.from(new Set(styles))],
      subjects: Array.from(new Set(subjects)),
    })
  } catch (error) {
    console.error('photo-bank auto-tag error:', error)
    return NextResponse.json({ error: 'Nao foi possivel sugerir as tags' }, { status: 500 })
  }
}
