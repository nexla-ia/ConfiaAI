'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Shield, MessageCircle, Eye, ChevronRight, Lock, Zap, Heart } from 'lucide-react'
import DemoModal from '@/components/ui/DemoModal'

export default function HomePage() {
  const [showDemo, setShowDemo] = useState(false)

  return (
    <main className="min-h-screen overflow-x-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div style={{
          position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '600px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(224,40,78,0.12) 0%, transparent 70%)',
        }} />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, #e0284e, #960030)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Heart size={16} color="white" fill="white" />
          </div>
          <span className="font-display font-bold text-lg">TesteAI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="btn-secondary text-sm px-4 py-2">Entrar</Link>
          <Link href="/auth/cadastro" className="btn-primary text-sm px-4 py-2">Começar agora</Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-20 pb-24 max-w-4xl mx-auto">
        <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-8"
          style={{ background: 'rgba(224,40,78,0.1)', border: '1px solid rgba(224,40,78,0.3)', color: '#f0876a' }}>
          <Zap size={12} />
          Tecnologia de IA avançada · 100% discreto
        </div>

        <h1 className="animate-fade-up delay-100 font-display text-5xl md:text-7xl font-bold leading-tight mb-6">
          Descubra a{' '}
          <span className="glow-text italic">verdade</span>
          <br />sobre seu relacionamento
        </h1>

        <p className="animate-fade-up delay-200 text-lg md:text-xl max-w-2xl mx-auto mb-10"
          style={{ color: 'rgba(255,255,255,0.55)', lineHeight: 1.7 }}>
          Nossa inteligência artificial entra em contato com seu companheiro e conduz
          uma conversa natural para testar sua fidelidade. Tudo de forma discreta e anônima.
        </p>

        <div className="animate-fade-up delay-300 flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => setShowDemo(true)} className="btn-primary text-base px-8 py-4">
            Ver como funciona
            <ChevronRight size={18} />
          </button>
          <Link href="/auth/cadastro" className="btn-secondary text-base px-8 py-4">
            Criar conta grátis
          </Link>
        </div>

        <p className="animate-fade-up delay-400 text-xs mt-5" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Sem cartão de crédito para criar conta · Pague apenas ao testar
        </p>
      </section>

      {/* Como funciona */}
      <section className="relative z-10 px-6 py-20 max-w-5xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl text-center mb-4">Como funciona</h2>
        <p className="text-center mb-14" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Simples, rápido e completamente anônimo
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: <MessageCircle size={24} />,
              step: '01',
              title: 'Crie o agente',
              desc: 'Configure como sua IA vai se apresentar: nome, idade e detalhes sobre seu companheiro para uma conversa convincente.',
            },
            {
              icon: <Zap size={24} />,
              step: '02',
              title: 'IA entra em contato',
              desc: 'Nossa IA envia uma mensagem natural pelo WhatsApp e mantém a conversa de forma completamente humana.',
            },
            {
              icon: <Eye size={24} />,
              step: '03',
              title: 'Receba o resultado',
              desc: 'Você acompanha a conversa em tempo real ou recebe o veredito diretamente no seu WhatsApp.',
            },
          ].map((item, i) => (
            <div key={i} className="card relative overflow-hidden group hover:border-pink-900 transition-colors">
              <div style={{ color: 'rgba(224,40,78,0.8)' }} className="mb-4">{item.icon}</div>
              <div className="text-xs font-mono mb-2" style={{ color: 'rgba(255,255,255,0.2)' }}>{item.step}</div>
              <h3 className="font-display text-xl font-bold mb-3">{item.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-20 max-w-5xl mx-auto">
        <div className="card" style={{ background: 'var(--dark-700)' }}>
          <div className="grid md:grid-cols-3 gap-8 p-4">
            {[
              { icon: <Shield size={20} />, title: 'Totalmente anônimo', desc: 'Seus dados são protegidos e apagados após o teste.' },
              { icon: <Lock size={20} />, title: 'Conversa real', desc: 'A IA conversa de forma natural, indistinguível de uma pessoa.' },
              { icon: <Eye size={20} />, title: 'Resultado claro', desc: 'Veredito objetivo: Fiel, Infiel ou Inconclusivo.' },
            ].map((f, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: 'rgba(224,40,78,0.1)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: '#e0284e',
                }}>{f.icon}</div>
                <div>
                  <div className="font-medium text-sm mb-1">{f.title}</div>
                  <div className="text-xs" style={{ color: 'rgba(255,255,255,0.4)', lineHeight: 1.6 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="relative z-10 text-center px-6 py-24">
        <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
          Pronto para saber a <span className="glow-text italic">verdade</span>?
        </h2>
        <p className="mb-10 text-lg" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Teste por apenas R$ 29. Sem mensalidade.
        </p>
        <Link href="/auth/cadastro" className="btn-primary text-lg px-10 py-4">
          Começar agora
          <ChevronRight size={20} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 text-xs" style={{ color: 'rgba(255,255,255,0.2)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        © 2025 TesteAI · Todos os direitos reservados ·{' '}
        <span style={{ color: 'rgba(255,255,255,0.35)' }}>Uso restrito a maiores de 18 anos</span>
      </footer>

      {showDemo && <DemoModal onClose={() => setShowDemo(false)} />}
    </main>
  )
}
