'use client'
import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send, Loader2, CreditCard, CheckCircle, XCircle, HelpCircle } from 'lucide-react'

interface Message {
  role: 'agent' | 'partner'
  content: string
  time: string
}

interface AgentData {
  id: string
  agentName: string
  partnerName: string
  status: string
  verdict: string | null
  conversationLog: Message[] | null
}

export default function ResultadoPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const agentId = searchParams.get('id')
  const isCheckout = searchParams.get('checkout') === 'true'

  const [agent, setAgent] = useState<AgentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [paying, setPaying] = useState(false)
  const [activeNow, setActiveNow] = useState<boolean | null>(null)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!agentId) return
    fetch(`/api/agente/${agentId}`)
      .then(r => r.json())
      .then(data => setAgent(data.agent))
      .finally(() => setLoading(false))
  }, [agentId])

  // Polling quando em conversa
  useEffect(() => {
    if (agent?.status !== 'CONVERSANDO') return
    const interval = setInterval(() => {
      fetch(`/api/agente/${agentId}`)
        .then(r => r.json())
        .then(data => setAgent(data.agent))
    }, 5000)
    return () => clearInterval(interval)
  }, [agent?.status, agentId])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [agent?.conversationLog])

  async function handlePay() {
    setPaying(true)
    try {
      const res = await fetch('/api/pagamento', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId }),
      })
      const data = await res.json()
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl
      } else {
        setAgent(a => a ? { ...a, status: 'ATIVO' } : a)
      }
    } catch {
      alert('Erro ao processar pagamento. Tente novamente.')
    } finally {
      setPaying(false)
    }
  }

  async function handleDispatch() {
    if (activeNow === null) return
    const res = await fetch(`/api/agente/${agentId}/disparar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activeNow }),
    })
    const data = await res.json()
    if (data.ok) {
      setAgent(a => a ? { ...a, status: 'CONVERSANDO' } : a)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={24} className="animate-spin" style={{ color: '#e0284e' }} />
    </div>
  )

  if (!agent) return (
    <div className="min-h-screen flex items-center justify-center text-center p-6">
      <div>
        <p className="mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>Teste não encontrado.</p>
        <Link href="/dashboard" className="btn-primary">Voltar</Link>
      </div>
    </div>
  )

  const verdictStyle: Record<string, any> = {
    FIEL:         { icon: CheckCircle, color: '#00c878', bg: 'rgba(0,200,120,0.1)', label: 'Fiel' },
    INFIEL:       { icon: XCircle,     color: '#e0284e', bg: 'rgba(224,40,78,0.1)', label: 'Infiel' },
    INCONCLUSIVO: { icon: HelpCircle,  color: '#ffc800', bg: 'rgba(255,200,0,0.1)', label: 'Inconclusivo' },
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 px-6 py-4 flex items-center gap-4" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Link href="/dashboard" className="p-2 rounded-lg hover:bg-white/5 transition-colors" style={{ color: 'rgba(255,255,255,0.5)' }}>
          <ArrowLeft size={18} />
        </Link>
        <div>
          <span className="font-medium text-sm">{agent.agentName} → {agent.partnerName}</span>
          <span className="block text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {agent.status === 'CONVERSANDO' ? '● Conversa em andamento' : agent.status}
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-6 py-10">

        {/* Estado: Aguardando pagamento */}
        {(agent.status === 'PENDENTE' || isCheckout) && (
          <div className="animate-fade-up card text-center py-10">
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(224,40,78,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: '#e0284e' }}>
              <CreditCard size={28} />
            </div>
            <h2 className="font-display text-2xl font-bold mb-2">Uma última etapa</h2>
            <p className="text-sm mb-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
              Para disparar o teste, faça o pagamento único de:
            </p>
            <div className="font-display text-5xl font-bold my-6 glow-text">R$ 29</div>
            <p className="text-xs mb-8" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Pagamento único · Sem mensalidade · PIX ou cartão
            </p>
            <button onClick={handlePay} disabled={paying} className="btn-primary w-full text-base py-4">
              {paying && <Loader2 size={18} className="animate-spin" />}
              {paying ? 'Redirecionando...' : 'Pagar e ativar teste'}
            </button>
          </div>
        )}

        {/* Estado: Ativo — pergunta de timing */}
        {agent.status === 'ATIVO' && !isCheckout && (
          <div className="animate-fade-up">
            <div className="card mb-6">
              <h2 className="font-display text-2xl font-bold mb-2">Pronto para disparar</h2>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Antes de enviar, nos diga:
              </p>
              <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="text-sm font-medium mb-4">Neste momento, {agent.partnerName} está usando o celular?</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: true, label: '📱 Sim, está no celular' },
                    { value: false, label: '💤 Não / Não sei' },
                  ].map(opt => (
                    <button
                      key={String(opt.value)}
                      onClick={() => setActiveNow(opt.value)}
                      className="px-4 py-3 rounded-xl text-sm transition-all"
                      style={{
                        background: activeNow === opt.value ? 'rgba(224,40,78,0.15)' : 'rgba(255,255,255,0.04)',
                        border: activeNow === opt.value ? '1px solid rgba(224,40,78,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color: activeNow === opt.value ? '#e0284e' : 'rgba(255,255,255,0.6)',
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {activeNow !== null && (
                <p className="text-xs mt-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {activeNow
                    ? '💬 Você acompanhará a conversa em tempo real aqui.'
                    : '📲 Você receberá o resultado no seu WhatsApp quando a conversa terminar.'}
                </p>
              )}
            </div>
            <button onClick={handleDispatch} disabled={activeNow === null} className="btn-primary w-full">
              <Send size={18} />
              Disparar agora
            </button>
          </div>
        )}

        {/* Estado: Conversando — espelho WhatsApp */}
        {agent.status === 'CONVERSANDO' && (
          <div className="animate-fade-up">
            <div className="card overflow-hidden p-0 mb-4">
              {/* Header do "WhatsApp" */}
              <div className="flex items-center gap-3 px-4 py-3" style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #e0284e, #960030)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 14, fontFamily: 'serif', fontWeight: 'bold' }}>
                  {agent.agentName[0]}
                </div>
                <div>
                  <div className="text-sm font-medium">{agent.agentName}</div>
                  <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>online</div>
                </div>
                <div className="ml-auto text-xs flex items-center gap-1.5" style={{ color: '#25d366' }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Ao vivo
                </div>
              </div>

              {/* Chat */}
              <div ref={chatRef} className="p-4 space-y-3 overflow-y-auto" style={{ minHeight: 300, maxHeight: 400, background: 'var(--dark-900)' }}>
                {(!agent.conversationLog || agent.conversationLog.length === 0) ? (
                  <div className="text-center py-8">
                    <Loader2 size={20} className="animate-spin mx-auto mb-2" style={{ color: 'rgba(255,255,255,0.3)' }} />
                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Aguardando primeira resposta...</p>
                  </div>
                ) : (
                  agent.conversationLog.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'agent' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className="text-sm px-3 py-2 rounded-2xl max-w-xs"
                        style={{
                          background: msg.role === 'agent' ? 'rgba(224,40,78,0.2)' : 'rgba(255,255,255,0.08)',
                          borderRadius: msg.role === 'agent' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                        }}
                      >
                        {msg.content}
                        <div className="text-xs mt-1 text-right" style={{ color: 'rgba(255,255,255,0.3)' }}>
                          {msg.time}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Estado: Concluído */}
        {agent.status === 'CONCLUIDO' && agent.verdict && (() => {
          const v = verdictStyle[agent.verdict]
          const Icon = v.icon
          return (
            <div className="animate-fade-up">
              <div className="card text-center py-10 mb-6" style={{ background: v.bg, border: `1px solid ${v.color}33` }}>
                <Icon size={48} color={v.color} className="mx-auto mb-4" />
                <h2 className="font-display text-3xl font-bold mb-2" style={{ color: v.color }}>
                  {v.label}
                </h2>
                <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  Baseado na conversa com {agent.partnerName}
                </p>
              </div>

              {/* Log da conversa */}
              {agent.conversationLog && agent.conversationLog.length > 0 && (
                <div className="card p-0 overflow-hidden">
                  <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <span className="text-sm font-medium">Conversa completa</span>
                  </div>
                  <div className="p-4 space-y-3 max-h-80 overflow-y-auto" style={{ background: 'var(--dark-900)' }}>
                    {agent.conversationLog.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === 'agent' ? 'justify-end' : 'justify-start'}`}>
                        <div className="text-sm px-3 py-2 rounded-2xl max-w-xs"
                          style={{ background: msg.role === 'agent' ? 'rgba(224,40,78,0.2)' : 'rgba(255,255,255,0.08)' }}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link href="/dashboard/criar-agente" className="btn-primary w-full mt-6">
                Fazer novo teste
              </Link>
            </div>
          )
        })()}

      </main>
    </div>
  )
}
