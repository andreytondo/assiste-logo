import { Navigate, Route, Routes } from 'react-router-dom'
import TabBar from './components/TabBar'
import Home from './pages/Home'
import Search from './pages/Search'
import Lists from './pages/Lists'
import Group from './pages/Group'
import Profile from './pages/Profile'

export default function App() {
  return (
    <div className="mx-auto flex h-full max-w-xl flex-col">
      <main className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/listas" element={<Lists />} />
          <Route path="/grupo" element={<Group />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <TabBar />
    </div>
  )
}
