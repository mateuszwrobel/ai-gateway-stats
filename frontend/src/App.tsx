import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import ModelsPage from './pages/ModelsPage'
import SessionsPage from './pages/SessionsPage'

export default function App() {
  return (
    <div>
      <header>
        <h1>AI Gateway Stats</h1>
        <nav>
          <NavLink to="/models">Models</NavLink>
          <NavLink to="/sessions">Sessions</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/models" replace />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/sessions" element={<SessionsPage />} />
        </Routes>
      </main>
    </div>
  )
}
