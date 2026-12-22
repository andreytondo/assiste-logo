import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import TabBar from './components/TabBar'
import { MockStoreProvider, useStore } from './data/store'
import { SupabaseStoreProvider } from './data/supabaseStore'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Search from './pages/Search'
import Lists from './pages/Lists'
import Group from './pages/Group'
import Profile from './pages/Profile'
import Detail from './pages/Detail'

function Body() {
  const store = useStore()
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useEffect(() => { main.current?.scrollTo(0, 0) }, [pathname])
  if (store.loading) return <div className="flex h-full items-center justify-center text-sm text-mute">Carregando…</div>
  return (
    <div className="mx-auto flex h-full max-w-xl flex-col">
      {store.error && <p className="safe-top bg-orange/15 px-4 py-2 text-center text-xs text-orange">{store.error}</p>}
      <main ref={main} className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">
        <div key={pathname} className="page-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/listas" element={<Lists />} />
          <Route path="/grupo" element={<Group />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/titulo/:id" element={<Detail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </div>
      </main>
      <TabBar />
    </div>
  )
}

function Shell() {
  const auth = useAuth()
  if (auth.enabled) {
    if (auth.loading) return <div className="h-full" />
    if (!auth.session) return <Login />
    if (!auth.profile || !auth.group) return <Onboarding />
    return (
      <SupabaseStoreProvider>
        <Body />
      </SupabaseStoreProvider>
    )
  }
  return (
    <MockStoreProvider>
      <Body />
    </MockStoreProvider>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}
