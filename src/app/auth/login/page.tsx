'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Heart, Loader2, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      phone: phone.replace(/\D/g, ''),
      password,
      redirect: false,
    })

    if (result?.error) {
      setError('Número ou senha incorretos.')
      setLoading(false)
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-up">
        {/* Logo */}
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

        <h1 className="font-display text-3xl font-bold text-center mb-2">Bem-vinda de volta</h1>
        <p className="text-sm text-center mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Entre na sua conta para continuar
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="label">WhatsApp (com DDD)</label>
            <input
              type="tel"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="label">Senha</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Sua senha"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="input-field pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: 'rgba(255,255,255,0.3)' }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(224,40,78,0.1)', color: '#f0876a', border: '1px solid rgba(224,40,78,0.2)' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full mt-6">
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="text-sm text-center mt-6" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Não tem conta?{' '}
          <Link href="/auth/cadastro" style={{ color: '#e0284e' }} className="hover:underline">
            Criar agora
          </Link>
        </p>
        <p className="text-xs text-center mt-2">
          <Link href="/" style={{ color: 'rgba(255,255,255,0.25)' }} className="hover:underline">
            ← Voltar ao início
          </Link>
        </p>
      </div>
    </div>
  )
}
