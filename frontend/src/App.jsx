import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Eleves from './pages/Eleves'
import Classes from './pages/Classes'
import Finances from './pages/Finances'
import Pedagogie from './pages/Pedagogie'
import Personnel from './pages/Personnel'
import Cantine from './pages/Cantine'
import Depenses from './pages/Depenses'
import Inscriptions from './pages/Inscriptions'
import Utilisateurs from './pages/Utilisateurs'
import Exports from './pages/Exports'
import Layout from './components/Layout'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="eleves" element={<Eleves />} />
            <Route path="classes" element={<Classes />} />
            <Route path="inscriptions" element={<Inscriptions />} />
            <Route path="pedagogie" element={<Pedagogie />} />
            <Route path="finances" element={<Finances />} />
            <Route path="personnel" element={<Personnel />} />
            <Route path="cantine" element={<Cantine />} />
            <Route path="depenses" element={<Depenses />} />
            <Route path="utilisateurs" element={<Utilisateurs />} />
            <Route path="exports" element={<Exports />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
