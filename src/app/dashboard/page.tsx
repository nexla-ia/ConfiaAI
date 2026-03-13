'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, MessageCircle, Clock, CheckCircle, XCircle, LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'

interface Agent {
  id: string
  agentName: string
  partnerName: string
  status: string
  verdict: string | null
  createdAt: string
}

const statusConfig: Record<string, { label: string; icon: any; color: string }> = {
  PENDENTE:    { label: 'Aguardando pagamento', icon: Clock,         color: 'rgba(255,200,0,0.7)' },
  ATIVO:       { label: 'Pronto para enviar',   icon: CheckCircle,   color: 'rgba(0,200,120,0.7)' },
  CONVERSANDO: { label: 'Em conversa',          icon: MessageCircle, color: 'rgba(100,150,255,0.7)' },
  CONCLUIDO:   { label: 'Concluído',            icon: CheckCircle,   color: 'rgba(0,200,120,0.7)' },
  ERRO:        { label: 'Erro',                 icon: XCircle,       color: 'rgba(224,40,78,0.7)' },
}

const verdictConfig: Record<string, { label: string; color: string }> = {
  FIEL:          { label: '✓ Fiel',        color: 'rgba(0,200,120,0.15)' },
  INFIEL:        { label: '✗ Infiel',      color: 'rgba(224,40,78,0.15)' },
  INCONCLUSIVO:  { label: '? Inconclusivo', color: 'rgba(255,200,0,0.15)' },
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/agente')
        .then(r => r.json())
        .then(data => setAgents(data.agents || []))
        .finally(() => setLoading(false))
    }
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-3" style={{ borderColor: '#e0284e', borderTopColor: 'transparent' }} />
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div>
          <span className="font-display font-bold text-lg">TesteAI</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Olá, {session?.user?.name?.split(' ')[0]}
          </span>
          <button onClick={() => signOut({ callbackUrl: '/' })} className="p-2 rounded-lg hover:bg-white/5 transition-colors" style={{ color: 'rgba(255,255,255,0.3)' }}>
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        {/* Título + botão novo */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Meus testes</h1>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
              {agents.length} {agents.length === 1 ? 'teste criado' : 'testes criados'}
            </p>
          </div>
          <Link href="/dashboard/criar-agente" className="btn-primary">
            <Plus size={18} />
            Novo teste
          </Link>
        </div>

        {/* Lista de agentes */}
        {agents.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-bold mb-2">Nenhum teste ainda</h3>
            <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Crie seu primeiro agente para começar a testar.
            </p>
            <Link href="/dashboard/criar-agente" className="btn-primary inline-flex">
              <Plus size={18} />
              Criar primeiro teste
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {agents.map(agent => {
              const s = statusConfig[agent.status] || statusConfig.PENDENTE
              const v = agent.verdict ? verdictConfig[agent.verdict] : null
              const Icon = s.icon

              return (
                <Link
                  key={agent.id}
                  href={`/dashboard/resultado?id=${agent.id}`}
                  className="card flex items-center justify-between hover:border-white/10 transition-all group cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: 'linear-gradient(135deg, rgba(224,40,78,0.2), rgba(150,0,48,0.2))',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#e0284e', fontSize: 18, fontFamily: 'serif',
                    }}>
                      {agent.agentName[0]}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{agent.agentName} → {agent.partnerName}</div>
                      <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: s.color }}>
                        <Icon size={11} />
                        {s.label}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {v && (
                      <span className="text-xs px-3 py-1 rounded-full font-medium" style={{ background: v.color, color: 'rgba(255,255,255,0.8)' }}>
                        {v.label}
                      </span>
                    )}
                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
                      {new Date(agent.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
