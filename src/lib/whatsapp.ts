// Serviço de integração com WhatsApp via Evolution API
// Troque pela Z-API se preferir — a interface é similar

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL!
const WHATSAPP_API_KEY = process.env.WHATSAPP_API_KEY!
const WHATSAPP_INSTANCE = process.env.WHATSAPP_INSTANCE!

interface SendMessageParams {
  phone: string   // formato: 5511999999999
  message: string
}

export async function sendWhatsAppMessage({ phone, message }: SendMessageParams) {
  const url = `${WHATSAPP_API_URL}/message/sendText/${WHATSAPP_INSTANCE}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': WHATSAPP_API_KEY,
    },
    body: JSON.stringify({
      number: phone,
      text: message,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Erro ao enviar WhatsApp: ${error}`)
  }

  return response.json()
}

// Formata número brasileiro para o padrão internacional
export function formatPhoneBR(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('55')) return digits
  return `55${digits}`
}
