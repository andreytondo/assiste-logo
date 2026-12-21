import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export interface Profile { id: string; name: string }
export interface GroupInfo { id: string; name: string; invite_code: string; members: Profile[] }

interface Auth {
  enabled: boolean
  loading: boolean
  session: Session | null
  profile: Profile | null
  group: GroupInfo | null
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (name: string, email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  createGroup: (name: string) => Promise<string | null>
  joinGroup: (code: string) => Promise<string | null>
}

const Ctx = createContext<Auth | null>(null)

const friendly = (msg: string) => {
  if (/invalid login/i.test(msg)) return 'E-mail ou senha incorretos.'
  if (/already registered/i.test(msg)) return 'Esse e-mail já tem conta. Tente entrar.'
  if (/password/i.test(msg) && /6/.test(msg)) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (/convite/i.test(msg)) return 'Código de convite inválido.'
  if (/not confirmed/i.test(msg)) return 'Confirme seu e-mail antes de entrar (veja sua caixa de entrada).'
  return msg
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [group, setGroup] = useState<GroupInfo | null>(null)
  const [loading, setLoading] = useState(!!supabase)

  const loadAccount = useCallback(async (s: Session | null) => {
    if (!supabase || !s) { setProfile(null); setGroup(null); return }
    const { data: p } = await supabase.from('profiles').select('id,name').eq('id', s.user.id).maybeSingle()
    setProfile(p)
    const { data: g } = await supabase.from('groups').select('id,name,invite_code').limit(1).maybeSingle()
    if (g) {
      const { data: m } = await supabase.from('group_members').select('user_id').eq('group_id', g.id)
      const ids = (m ?? []).map((x) => x.user_id)
      const { data: ps } = await supabase.from('profiles').select('id,name').in('id', ids)
      setGroup({ ...g, members: ps ?? [] })
    } else setGroup(null)
  }, [])

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadAccount(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      // adia pra fora do callback (o client trava se fizer chamadas aqui dentro)
      setTimeout(() => { loadAccount(s) }, 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadAccount])

  const value: Auth = {
    enabled: !!supabase,
    loading,
    session,
    profile,
    group,
    signIn: async (email, password) => {
      const { error } = await supabase!.auth.signInWithPassword({ email, password })
      return error ? friendly(error.message) : null
    },
    signUp: async (name, email, password) => {
      const { data, error } = await supabase!.auth.signUp({ email, password, options: { data: { name } } })
      if (error) return friendly(error.message)
      if (!data.session) return 'Conta criada! Confirme o e-mail que enviamos e depois entre.'
      return null
    },
    signOut: async () => { await supabase!.auth.signOut() },
    createGroup: async (name) => {
      const { error } = await supabase!.rpc('create_group', { group_name: name })
      if (error) return friendly(error.message)
      await loadAccount(session)
      return null
    },
    joinGroup: async (code) => {
      const { error } = await supabase!.rpc('join_group', { code })
      if (error) return friendly(error.message)
      await loadAccount(session)
      return null
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth fora do AuthProvider')
  return c
}
