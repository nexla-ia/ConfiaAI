import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateAgentReply, generateVerdict } from '@/lib/agent'
import { sendWhatsAppMessage, formatPhoneBR } from '@/lib/whatsapp'

// Recebe mensagens do n8n/Evolution API quando o companheiro responde
export async function POST(req: NextRequest) {
  // Verificação de segurança
  const secret = req.headers.get('x-webhook-secret')
  if (secret !== process.env.N8N_WEBHOOK_SECRET) {
    return NextResponse.json({ message: 'Não autorizado' }, { status: 401 })
  }

  const { agentId, incomingMessage, from } = await req.json()

  const agent = await prisma.agent.findUnique({ where: { id: agentId } })
  if (!agent || agent.status !== 'CONVERSANDO') {
    return NextResponse.json({ message: 'Agente não ativo' }, { status: 400 })
  }

  const conversationLog = (agent.conversationLog as any[]) || []
  const history = conversationLog.map((m: any) => ({
    role: m.role === 'agent' ? 'assistant' : 'user',
    content: m.content,
  }))

  // Adiciona mensagem recebida ao log
  const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  conversationLog.push({ role: 'partner', content: incomingMessage, time: now })

  // Limita conversa a 10 trocas (para não estourar o custo)
  const MAX_EXCHANGES = 10
  const isEnding = conversationLog.filter((m: any) => m.role === 'partner').length >= MAX_EXCHANGES

  let reply: string | null = null

  if (!isEnding) {
    // Gera resposta da IA
    reply = await generateAgentReply(
      {
        agentName: agent.agentName,
        agentAge: agent.agentAge,
        agentGender: agent.agentGender as 'feminino' | 'masculino',
        partnerName: agent.partnerName,
        partnerInfo: agent.partnerInfo,
      },
      history,
      incomingMessage
    )

    // Envia resposta
    await sendWhatsAppMessage({
      phone: formatPhoneBR(agent.partnerPhone),
      message: reply,
    })

    conversationLog.push({ role: 'agent', content: reply, time: now })
  }

  // Verifica se encerra conversa
  if (isEnding) {
    const verdict = generateVerdict(history.concat([{ role: 'user', content: incomingMessage }]) as any)

    await prisma.agent.update({
      where: { id: agentId },
      data: { status: 'CONCLUIDO', verdict, conversationLog },
    })

    // Notifica contratante via WhatsApp
    const user = await prisma.user.findUnique({ where: { id: agent.userId } })
    if (user) {
      const verdictMsg = {
        FIEL: `✅ *Resultado do teste TesteAI*\n\nSeu companheiro *${agent.partnerName}* não correspondeu aos avanços. Veredito: *FIEL*.\n\nVeja a conversa completa em testeai.com.br/dashboard`,
        INFIEL: `⚠️ *Resultado do teste TesteAI*\n\nSeu companheiro *${agent.partnerName}* correspondeu aos avanços. Veredito: *INFIEL*.\n\nVeja a conversa completa em testeai.com.br/dashboard`,
        INCONCLUSIVO: `❓ *Resultado do teste TesteAI*\n\nA conversa com *${agent.partnerName}* foi inconclusiva. Veredito: *INCONCLUSIVO*.\n\nVeja os detalhes em testeai.com.br/dashboard`,
      }
      await sendWhatsAppMessage({
        phone: formatPhoneBR(user.phone),
        message: verdictMsg[verdict as keyof typeof verdictMsg],
      }).catch(console.error)
    }
  } else {
    await prisma.agent.update({
      where: { id: agentId },
      data: { conversationLog },
    })
  }

  return NextResponse.json({ ok: true, reply })
}
