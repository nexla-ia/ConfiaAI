'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Heart, Loader2 } from 'lucide-react'

export default function CadastroPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', phone: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }))

  async function handleCadastro(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('As senhas não coincidem.')
      return
    }
    if (form.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone.replace(/\D/g, ''),
          password: form.password,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Erro ao criar conta')
      router.push('/auth/login?cadastro=ok')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #e0284e, #960030)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Heart size={20} color="white" fill="white" />
          </div>
          <span className="font-display font-bold text-2xl">TesteAI</span>
        </div>

        <h1 className="font-display text-3xl font-bold text-center mb-2">Criar conta</h1>
        <p className="text-sm text-center mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Gratuito. Pague apenas ao disparar o teste.
        </p>

        <form onSubmit={handleCadastro} className="space-y-4">
          <div>
            <label className="label">Seu nome</label>
            <input type="text" placeholder="Como quer ser chamada?" value={form.name} onChange={set('name')} className="input-field" required />
          </div>
          <div>
            <label className="label">WhatsApp (com DDD)</label>
            <input type="tel" placeholder="(11) 99999-9999" value={form.phone} onChange={set('phone')} className="input-field" required />
          </div>
          <div>
            <label className="label">Senha</label>
            <input type="password" placeholder="Mínimo 6 caracteres" value={form.password} onChange={set('password')} className="input-field" required />
          </div>
          <div>
            <label className="label">Confirmar senha</label>
            <input type="password" placeholder="Repita a senha" value={form.confirm} onChange={set('confirm')} className="input-field" required />
          </div>

          {error && (
            <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(224,40,78,0.1)', color: '#f0876a', border: '1px solid rgba(224,40,78,0.2)' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Criando conta...' : 'Criar conta grátis'}
          </button>
        </form>

        <p className="text-xs text-center mt-4" style={{ color: 'rgba(255,255,255,0.3)' }}>
          Ao criar conta, você concorda com os termos de uso e tem mais de 18 anos.
        </p>

        <p className="text-sm text-center mt-4" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Já tem conta?{' '}
          <Link href="/auth/login" style={{ color: '#e0284e' }} className="hover:underline">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
