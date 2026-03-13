import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Integração com Pagar.me (troque pela sua preferência)
// Docs: https://docs.pagar.me/

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return NextResponse.json({ message: 'Não autenticado' }, { status: 401 })

  const { agentId } = await req.json()

  const agent = await prisma.agent.findFirst({
    where: { id: agentId, userId: session.user.id },
  })
  if (!agent) return NextResponse.json({ message: 'Agente não encontrado' }, { status: 404 })

  // Cria registro de pagamento
  const payment = await prisma.payment.create({
    data: {
      userId: session.user.id,
      amount: 2900, // R$29 em centavos
      status: 'PENDENTE',
    },
  })

  // Vincula pagamento ao agente
  await prisma.agent.update({
    where: { id: agentId },
    data: { paymentId: payment.id },
  })

  // =============================================
  // INTEGRAÇÃO PAGAR.ME
  // Descomente e configure quando tiver a chave
  // =============================================
  /*
  const pagarmeRes = await fetch('https://api.pagar.me/core/v5/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(process.env.PAGARME_API_KEY + ':').toString('base64')}`,
    },
    body: JSON.stringify({
      items: [{
        amount: 2900,
        description: 'Teste de fidelidade TesteAI',
        quantity: 1,
        code: agentId,
      }],
      payments: [{
        payment_method: 'checkout',
        checkout: {
          expires_in: 120,
          billing_address_editable: false,
          accepted_payment_methods: ['credit_card', 'pix'],
          success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/resultado?id=${agentId}`,
        },
      }],
      metadata: { agentId, paymentId: payment.id },
    }),
  })
  const pagarmeData = await pagarmeRes.json()
  return NextResponse.json({ checkoutUrl: pagarmeData.checkouts[0].payment_url })
  */

  // ============================
  // MOCK para desenvolvimento
  // ============================
  await prisma.payment.update({ where: { id: payment.id }, data: { status: 'APROVADO' } })
  await prisma.agent.update({ where: { id: agentId }, data: { status: 'ATIVO' } })
  return NextResponse.json({ ok: true, mock: true })
}

// Webhook de confirmação de pagamento do Pagar.me
export async function PUT(req: NextRequest) {
  const body = await req.json()

  // Valide a assinatura do webhook aqui em produção!
  const { type, data } = body

  if (type === 'order.paid') {
    const { agentId, paymentId } = data.metadata || {}
    if (paymentId) {
      await prisma.payment.update({ where: { id: paymentId }, data: { status: 'APROVADO', externalId: data.id } })
    }
    if (agentId) {
      await prisma.agent.update({ where: { id: agentId }, data: { status: 'ATIVO' } })
    }
  }

  return NextResponse.json({ ok: true })
}
