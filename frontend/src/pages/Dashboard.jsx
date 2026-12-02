import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Users, GraduationCap, DollarSign, FileText, BookOpen, TrendingDown } from 'lucide-react'

function Dashboard() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const [stats, setStats] = useState({
    totalEleves: 0,
    totalClasses: 0,
    totalEnseignants: 0,
    totalRecettes: 0,
    totalImpayes: 0,
    totalEvaluations: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [elevesRes, classesRes, usersRes, financesRes, pedagogieRes] = await Promise.all([
        axios.get('/api/eleves'),
        axios.get('/api/classes'),
        axios.get('/api/users?role=PEDAGOGIQUE'),
        axios.get('/api/finances/bilan'),
        axios.get('/api/pedagogie/evaluations')
      ])

      setStats({
        totalEleves: elevesRes.data.length,
        totalClasses: classesRes.data.length,
        totalEnseignants: usersRes.data.length,
        totalRecettes: financesRes.data.totalRecettes || 0,
        totalImpayes: financesRes.data.totalImpayes || 0,
        totalEvaluations: pedagogieRes.data.length
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Bienvenue, {user?.prenom} {user?.nom}
        </h1>
        <p className="text-gray-600 mt-2">
          {isAdmin ? 'Tableau de bord administrateur' : 'Tableau de bord pédagogique'}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Élèves</p>
              <p className="text-2xl font-bold text-gray-800">{loading ? '--' : stats.totalEleves}</p>
            </div>
            <Users className="text-primary-600" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Classes</p>
              <p className="text-2xl font-bold text-gray-800">{loading ? '--' : stats.totalClasses}</p>
            </div>
            <GraduationCap className="text-green-600" size={32} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Enseignants</p>
              <p className="text-2xl font-bold text-gray-800">{loading ? '--' : stats.totalEnseignants}</p>
            </div>
            <FileText className="text-blue-600" size={32} />
          </div>
        </div>

        {isAdmin && (
          <>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Recettes (XOF)</p>
                  <p className="text-2xl font-bold text-gray-800">{loading ? '--' : formatCurrency(stats.totalRecettes)}</p>
                </div>
                <DollarSign className="text-yellow-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Impayés (XOF)</p>
                  <p className="text-2xl font-bold text-gray-800">{loading ? '--' : formatCurrency(stats.totalImpayes)}</p>
                </div>
                <TrendingDown className="text-red-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Évaluations</p>
                  <p className="text-2xl font-bold text-gray-800">{loading ? '--' : stats.totalEvaluations}</p>
                </div>
                <BookOpen className="text-purple-600" size={32} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Placeholder for charts */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Statistiques</h2>
        <p className="text-gray-500">Les graphiques seront implémentés avec Recharts</p>
      </div>
    </div>
  )
}

export default Dashboard
