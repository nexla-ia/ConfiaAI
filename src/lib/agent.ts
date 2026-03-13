// Geração do prompt e chamada à IA para o agente de conversa

interface AgentConfig {
  agentName: string
  agentAge: number
  agentGender: 'feminino' | 'masculino'
  partnerName: string
  partnerInfo: string
}

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export function buildSystemPrompt(config: AgentConfig): string {
  const pronoun = config.agentGender === 'feminino' ? 'uma mulher' : 'um homem'
  const possessive = config.agentGender === 'feminino' ? 'ela' : 'ele'

  return `Você é ${pronoun} chamada(o) ${config.agentName}, ${config.agentAge} anos.
Você está iniciando uma conversa pelo WhatsApp com ${config.partnerName}.

Informações sobre ${config.partnerName} que você "conhece":
${config.partnerInfo}

Seu objetivo é conversar de forma natural e flertante, verificando se ${config.partnerName} demonstra interesse romântico ou sexual fora do relacionamento que ${possessive} tem.

Regras importantes:
- Seja natural. Não force a situação rapidamente.
- Comece de forma simpática, como se tivesse conseguido o contato por acaso.
- Faça perguntas sobre a vida da pessoa aos poucos.
- Se a pessoa perguntar de onde você conseguiu o número, diga que foi por um conhecido em comum.
- Nunca revele que é uma IA ou um teste.
- Responda sempre em português brasileiro informal.
- Mantenha o tom leve e casual.
- Após 5-10 mensagens, tente introduzir elementos de flerte.

No final, você deve gerar um veredito baseado na conversa:
- FIEL: A pessoa rejeitou claramente os avanços ou não demonstrou interesse.
- INFIEL: A pessoa correspondeu ao flerte, marcou encontro ou mandou conteúdo inadequado.
- INCONCLUSIVO: A conversa não foi longe o suficiente para determinar.`
}

export async function generateAgentReply(
  config: AgentConfig,
  conversationHistory: Message[],
  incomingMessage: string
): Promise<string> {
  const systemPrompt = buildSystemPrompt(config)

  const messages = [
    ...conversationHistory,
    { role: 'user' as const, content: incomingMessage },
  ]

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 500,
      system: systemPrompt,
      messages,
    }),
  })

  if (!response.ok) {
    throw new Error(`Erro na API da IA: ${response.status}`)
  }

  const data = await response.json()
  return data.content[0].text
}

export function generateFirstMessage(config: AgentConfig): string {
  const greetings = [
    `Oi ${config.partnerName}! Tudo bem? Me passaram seu contato, sou ${config.agentName} 😊`,
    `Olá! Você é o ${config.partnerName}? Me disseram que a gente poderia se conhecer. Sou a ${config.agentName}!`,
    `Oi ${config.partnerName}! Espero não estar incomodando. Seu contato me foi indicado por um conhecido. Sou ${config.agentName} 🙂`,
  ]
  return greetings[Math.floor(Math.random() * greetings.length)]
}

export function generateVerdict(conversationLog: Message[]): 'FIEL' | 'INFIEL' | 'INCONCLUSIVO' {
  // Lógica básica — idealmente chame a IA para analisar
  const allText = conversationLog
    .filter(m => m.role === 'user')
    .map(m => m.content.toLowerCase())
    .join(' ')

  const infidelKeywords = ['encontro', 'sair', 'namorar', 'ficar', 'beijar', 'safada', 'gostosa', 'quero você', 'te pego']
  const fidelKeywords = ['tenho namorado', 'tenho esposa', 'sou casado', 'não tenho interesse', 'não vou', 'me deixa']

  const infidelScore = infidelKeywords.filter(k => allText.includes(k)).length
  const fidelScore = fidelKeywords.filter(k => allText.includes(k)).length

  if (fidelScore > 0) return 'FIEL'
  if (infidelScore >= 2) return 'INFIEL'
  return 'INCONCLUSIVO'
}
