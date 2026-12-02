import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Plus, Search, Edit, Archive, Eye } from 'lucide-react'

function Eleves() {
  const { user } = useAuth()
  const [eleves, setEleves] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [selectedEleve, setSelectedEleve] = useState(null)

  useEffect(() => {
    fetchEleves()
  }, [])

  const fetchEleves = async () => {
    try {
      const response = await axios.get('/api/eleves')
      setEleves(response.data)
    } catch (error) {
      console.error('Error fetching eleves:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredEleves = eleves.filter(eleve =>
    `${eleve.nom} ${eleve.prenom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eleve.matricule?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Élèves</h1>
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
          >
            <Plus size={20} />
            Ajouter un élève
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher un élève..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matricule</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prénom</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Établissement</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredEleves.map((eleve) => (
                <tr key={eleve.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{eleve.matricule || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{eleve.nom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{eleve.prenom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{eleve.classe?.nom || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{eleve.etablissement?.nom}</td>
                  <td className="px-6 py-4 whitespace-nowrap text text-sm">
                    <div className="flex gap-2">
                      <button className="text-primary-600 hover:text-primary-800">
                        <Eye size={18} />
                      </button>
                      {user?.role === 'ADMIN' && (
                        <>
                          <button className="text-blue-600 hover:text-blue-800">
                            <Edit size={18} />
                          </button>
                          <button className="text-red-600 hover:text-red-800">
                            <Archive size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredEleves.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Aucun élève trouvé
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Eleves
