import { NextRequest, NextResponse } from 'next/server'
import { sendWhatsAppMessage, formatPhoneBR } from '@/lib/whatsapp'

export async function POST(req: NextRequest) {
  const { phone } = await req.json()

  if (!phone) {
    return NextResponse.json({ message: 'Número obrigatório' }, { status: 400 })
  }

  const demoMessage = `Oi! 😊 Aqui é a Alison. Me passaram seu contato, disseram que você é muito gente boa. Tudo bem com você?

_(Esta é uma mensagem de demonstração do TesteAI. Sua IA pode enviar mensagens assim para testar a fidelidade do seu companheiro.)_`

  try {
    await sendWhatsAppMessage({
      phone: formatPhoneBR(phone),
      message: demoMessage,
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ message: 'Erro ao enviar mensagem' }, { status: 500 })
  }
}
