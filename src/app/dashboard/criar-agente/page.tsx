'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader2, User, Users } from 'lucide-react'

type Step = 'agente' | 'parceiro' | 'pagamento'

export default function CriarAgentePage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('agente')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    agentName: '',
    agentAge: '',
    agentGender: 'feminino',
    partnerName: '',
    partnerPhone: '',
    partnerInfo: '',
  })

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  async function handleSubmit() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/agente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          agentAge: parseInt(form.agentAge),
          partnerPhone: form.partnerPhone.replace(/\D/g, ''),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Erro ao criar agente')
      // Redireciona para pagamento
      router.push(`/dashboard/resultado?id=${data.agentId}&checkout=true`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const steps: Step[] = ['agente', 'parceiro', 'pagamento']
  const stepIndex = steps.indexOf(step)

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 px-6 py-4 flex items-center gap-4" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Link href="/dashboard" className="p-2 rounded-lg hover:bg-white/5 transition-colors" style={{ color: 'rgba(255,255,255,0.5)' }}>
          <ArrowLeft size={18} />
        </Link>
        <span className="font-medium text-sm">Criar novo teste</span>
        {/* Progress bar */}
        <div className="ml-auto flex items-center gap-2">
          {steps.map((s, i) => (
            <div key={s} style={{
              width: i <= stepIndex ? 24 : 8, height: 4, borderRadius: 2,
              background: i <= stepIndex ? '#e0284e' : 'rgba(255,255,255,0.1)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-6 py-10">
        {/* Step: Agente */}
        {step === 'agente' && (
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(224,40,78,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e0284e' }}>
                <User size={20} />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold">Configure seu agente</h1>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Quem vai entrar em contato com seu companheiro?</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Gênero do agente</label>
                <div className="grid grid-cols-2 gap-3">
                  {['feminino', 'masculino'].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, agentGender: g }))}
                      className="px-4 py-3 rounded-xl text-sm font-medium transition-all"
                      style={{
                        background: form.agentGender === g ? 'rgba(224,40,78,0.15)' : 'rgba(255,255,255,0.04)',
                        border: form.agentGender === g ? '1px solid rgba(224,40,78,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color: form.agentGender === g ? '#e0284e' : 'rgba(255,255,255,0.6)',
                      }}
                    >
                      {g === 'feminino' ? '👩 Feminino' : '👨 Masculino'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label">Nome do agente</label>
                <input type="text" placeholder={form.agentGender === 'feminino' ? 'Ex: Alison, Bruna, Camila...' : 'Ex: Lucas, Rafael, Carlos...'} value={form.agentName} onChange={set('agentName')} className="input-field" />
              </div>

              <div>
                <label className="label">Idade</label>
                <input type="number" placeholder="Ex: 24" min={18} max={45} value={form.agentAge} onChange={set('agentAge')} className="input-field" />
              </div>
            </div>

            <button
              onClick={() => setStep('parceiro')}
              disabled={!form.agentName || !form.agentAge}
              className="btn-primary w-full mt-8"
            >
              Continuar
            </button>
          </div>
        )}

        {/* Step: Parceiro */}
        {step === 'parceiro' && (
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 mb-8">
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(224,40,78,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e0284e' }}>
                <Users size={20} />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold">Sobre o companheiro</h1>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Essas informações serão usadas para personalizar a abordagem</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Nome do companheiro</label>
                <input type="text" placeholder="Nome que aparece no WhatsApp" value={form.partnerName} onChange={set('partnerName')} className="input-field" />
              </div>

              <div>
                <label className="label">WhatsApp do companheiro</label>
                <input type="tel" placeholder="(11) 99999-9999" value={form.partnerPhone} onChange={set('partnerPhone')} className="input-field" />
              </div>

              <div>
                <label className="label">Informações para contextualizar a conversa</label>
                <textarea
                  placeholder={`Ex: Trabalha na empresa X, sai às 18h, passou por ele na rua perto do shopping Y hoje, colega em comum chamado Z...`}
                  value={form.partnerInfo}
                  onChange={set('partnerInfo')}
                  rows={5}
                  className="input-field resize-none"
                  style={{ fontFamily: 'var(--font-body)' }}
                />
                <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.3)' }}>
                  Quanto mais detalhes, mais convincente será a abordagem. Seus dados são apagados após o teste.
                </p>
              </div>
            </div>

            {error && (
              <div className="text-xs px-3 py-2 rounded-lg mt-4" style={{ background: 'rgba(224,40,78,0.1)', color: '#f0876a', border: '1px solid rgba(224,40,78,0.2)' }}>
                {error}
              </div>
            )}

            <div className="flex gap-3 mt-8">
              <button onClick={() => setStep('agente')} className="btn-secondary flex-1">Voltar</button>
              <button
                onClick={handleSubmit}
                disabled={!form.partnerName || !form.partnerPhone || !form.partnerInfo || loading}
                className="btn-primary flex-1"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? 'Criando...' : 'Ir para pagamento'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
