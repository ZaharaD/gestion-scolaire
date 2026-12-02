import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  DollarSign, 
  Utensils, 
  FileText,
  Briefcase,
  Receipt,
  Shield,
  Calendar,
  Download,
  LogOut,
  Settings
} from 'lucide-react'

function Layout() {
  const { user, logout, loading } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (loading || !user) {
    return <div className="flex justify-center items-center h-screen">Chargement...</div>
  }

  const isAdmin = user.role === 'ADMIN'

  const menuItems = [
    { icon: LayoutDashboard, label: 'Tableau de bord', path: '/dashboard' },
    { icon: Users, label: 'Élèves', path: '/eleves' },
    { icon: GraduationCap, label: 'Classes', path: '/classes' },
    { icon: Calendar, label: 'Inscriptions', path: '/inscriptions' },
    { icon: FileText, label: 'Pédagogie', path: '/pedagogie' },
    ...(isAdmin ? [
      { icon: DollarSign, label: 'Finances', path: '/finances' },
      { icon: Briefcase, label: 'Personnel', path: '/personnel' },
      { icon: Utensils, label: 'Cantine', path: '/cantine' },
      { icon: Receipt, label: 'Dépenses', path: '/depenses' },
      { icon: Shield, label: 'Utilisateurs', path: '/utilisateurs' },
      { icon: Download, label: 'Exports', path: '/exports' },
    ] : []),
    ...(isAdmin ? [
      { icon: Settings, label: 'Paramètres', path: '/parametres' },
    ] : []),
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-primary-600">SCHOOL MANAGER</h1>
          <p className="text-sm text-gray-500 mt-1">
            {user?.etablissement?.nom || 'Administration'}
          </p>
        </div>

        <nav className="p-4 flex-1">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => navigate(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-2 text-gray-700 rounded-lg hover:bg-primary-50 hover:text-primary-600 transition"
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t bg-white">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 rounded-lg hover:bg-red-50 transition"
          >
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
