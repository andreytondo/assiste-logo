import { useState } from 'react'
import { Star } from 'lucide-react'
import { useAuth } from '../auth/AuthProvider'

const input = 'w-full rounded-xl bg-surface px-4 py-3 text-ink ring-1 ring-line placeholder:text-mute focus:outline-none focus:ring-green'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    setMsg(mode === 'in' ? await signIn(email.trim(), password) : await signUp(name.trim(), email.trim(), password))
    setBusy(false)
  }

  return (
    <div className="safe-top safe-bottom mx-auto flex h-full max-w-sm flex-col justify-center px-6">
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex h-20 w-20 items-center justify-center rounded-[22px] bg-surface ring-1 ring-line">
          <Star size={40} className="text-green" fill="currentColor" strokeWidth={0} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Assiste Logo</h1>
        <p className="text-sm text-mute">Filmes e séries pra ver e avaliar com os amigos</p>
      </div>

      <form onSubmit={submit} className="space-y-3">
        {mode === 'up' && <input className={input} placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />}
        <input className={input} type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoCapitalize="none" />
        <input className={input} type="password" placeholder="Senha" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} />
        {msg && <p className="rounded-lg bg-raised px-3 py-2 text-sm text-orange">{msg}</p>}
        <button disabled={busy} className="press w-full rounded-xl bg-green py-3 font-semibold text-bg disabled:opacity-60">
          {busy ? 'Aguarde…' : mode === 'in' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>
      <button onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null) }} className="mt-4 text-center text-sm text-mute">
        {mode === 'in' ? 'Primeira vez? Criar conta' : 'Já tenho conta'}
      </button>
    </div>
  )
}
