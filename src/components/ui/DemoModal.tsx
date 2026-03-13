'use client'
import { useState } from 'react'
import { X, Send, Loader2 } from 'lucide-react'

interface DemoModalProps {
  onClose: () => void
}

function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('55') ? digits : `55${digits}`
}

export default function DemoModal({ onClose }: DemoModalProps) {
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSend() {
    const digits = phone.replace(/\D/g, '')
    if (!digits || digits.length < 10) {
      setError('Insira um número válido com DDD')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('https://n8n.nexladesenvolvimento.com.br/webhook/testemessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formatPhone(digits) }),
      })
      if (!res.ok) throw new Error()
      setSent(true)
    } catch {
      setError('Erro ao enviar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="card w-full max-w-md relative animate-fade-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg transition-colors"
          style={{ color: 'rgba(255,255,255,0.3)' }}
        >
          <X size={20} />
        </button>

        {!sent ? (
          <>
            <h3 className="font-display text-2xl font-bold mb-2">Teste você mesmo</h3>
            <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Insira seu número e receba uma mensagem da nossa IA para ver como funciona na prática.
            </p>

            <label className="label">Seu WhatsApp</label>
            <input
              type="tel"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input-field mb-2"
            />
            {error && <p className="text-xs mb-3" style={{ color: '#f0876a' }}>{error}</p>}

            <p className="text-xs mb-6" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Apenas para demonstração. Nenhum dado é salvo.
            </p>

            <button onClick={handleSend} disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              {loading ? 'Enviando...' : 'Enviar mensagem de teste'}
            </button>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="font-display text-2xl font-bold mb-3">Mensagem enviada!</h3>
            <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Você receberá uma mensagem no WhatsApp em alguns instantes. Essa é exatamente a
              experiência que seu companheiro vai ter.
            </p>
            <button onClick={onClose} className="btn-primary w-full">
              Criar minha conta agora
            </button>
          </div>
        )}
      </div>
    </div>
  )
}