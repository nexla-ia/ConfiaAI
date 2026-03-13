import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/agente — lista agentes do usuário
export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const agents = await prisma.agent.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, agentName: true, partnerName: true,
      status: true, verdict: true, createdAt: true,
    },
  })

  return NextResponse.json({ agents })
}

// POST /api/agente — cria agente
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const { agentName, agentAge, agentGender, partnerName, partnerPhone, partnerInfo } = await req.json()

  if (!agentName || !agentAge || !agentGender || !partnerName || !partnerPhone || !partnerInfo) {
    return NextResponse.json({ message: 'Campos obrigatórios faltando.' }, { status: 400 })
  }

  const agent = await prisma.agent.create({
    data: {
      userId: session.user.id,
      agentName, agentAge, agentGender,
      partnerName, partnerPhone, partnerInfo,
      status: 'PENDENTE',
    },
  })

  return NextResponse.json({ agentId: agent.id })
}
