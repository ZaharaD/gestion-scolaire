import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { UserPlus, CheckCircle, XCircle, Calendar } from 'lucide-react'

function Inscriptions() {
  const { user } = useAuth()
  const [inscriptions, setInscriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchInscriptions()
  }, [])

  const fetchInscriptions = async () => {
    try {
      const response = await axios.get('/api/inscriptions')
      setInscriptions(response.data)
    } catch (error) {
      console.error('Error fetching inscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Inscriptions</h1>
        {user?.role === 'ADMIN' && (
          <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
            + Nouvelle inscription
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Année scolaire</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date inscription</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {inscriptions.map((ins) => (
                <tr key={ins.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {ins.eleve?.nom} {ins.eleve?.prenom}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{ins.classe?.nom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{ins.anneeScolaire?.libelle}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {new Date(ins.dateInscription).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      ins.statut === 'actif' ? 'bg-green-100 text-green-800' :
                      ins.statut === 'archive' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {ins.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {inscriptions.length === 0 && (
            <div className="text-center py-12 text-gray-500">Aucune inscription</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Inscriptions
