import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { sendWhatsAppMessage, formatPhoneBR } from '@/lib/whatsapp'
import { generateFirstMessage } from '@/lib/agent'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const { activeNow } = await req.json()

  const agent = await prisma.agent.findFirst({
    where: { id: params.id, userId: session.user.id },
  })

  if (!agent) return NextResponse.json({ message: 'Não encontrado' }, { status: 404 })
  if (agent.status !== 'ATIVO') return NextResponse.json({ message: 'Agente não está pronto' }, { status: 400 })

  // Gera primeira mensagem
  const firstMessage = generateFirstMessage({
    agentName: agent.agentName,
    agentAge: agent.agentAge,
    agentGender: agent.agentGender as 'feminino' | 'masculino',
    partnerName: agent.partnerName,
    partnerInfo: agent.partnerInfo,
  })

  // Envia via WhatsApp
  await sendWhatsAppMessage({
    phone: formatPhoneBR(agent.partnerPhone),
    message: firstMessage,
  })

  // Atualiza estado
  const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  await prisma.agent.update({
    where: { id: params.id },
    data: {
      status: 'CONVERSANDO',
      conversationLog: [
        { role: 'agent', content: firstMessage, time: now },
      ],
    },
  })

  // Se não está ativo agora, agenda notificação via n8n
  if (!activeNow) {
    await fetch(process.env.N8N_WEBHOOK_URL!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': process.env.N8N_WEBHOOK_SECRET!,
      },
      body: JSON.stringify({
        type: 'AGENTE_DISPARADO',
        agentId: params.id,
        notifyPhone: formatPhoneBR((session.user as any).phone),
        activeNow,
      }),
    }).catch(console.error)
  }

  return NextResponse.json({ ok: true, activeNow })
}
