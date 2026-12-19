import { useEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import TabBar from './components/TabBar'
import { StoreProvider } from './data/store'
import Home from './pages/Home'
import Search from './pages/Search'
import Lists from './pages/Lists'
import Group from './pages/Group'
import Profile from './pages/Profile'
import Detail from './pages/Detail'

export default function App() {
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useEffect(() => { main.current?.scrollTo(0, 0) }, [pathname])
  return (
    <StoreProvider>
      <div className="mx-auto flex h-full max-w-xl flex-col">
        <main ref={main} className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/buscar" element={<Search />} />
            <Route path="/listas" element={<Lists />} />
            <Route path="/grupo" element={<Group />} />
            <Route path="/perfil" element={<Profile />} />
            <Route path="/titulo/:id" element={<Detail />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <TabBar />
      </div>
    </StoreProvider>
  )
}
