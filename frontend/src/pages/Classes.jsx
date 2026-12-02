import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Plus, Users, GraduationCap } from 'lucide-react'

function Classes() {
  const { user } = useAuth()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const response = await axios.get('/api/classes')
      setClasses(response.data)
    } catch (error) {
      console.error('Error fetching classes:', error)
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
        <h1 className="text-3xl font-bold text-gray-800">Classes</h1>
        {user?.role === 'ADMIN' && (
          <button className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
            <Plus size={20} />
            Créer une classe
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map((classe) => (
          <div key={classe.id} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-800">{classe.nom}</h3>
                <p className="text-sm text-gray-500">{classe.niveau}</p>
              </div>
              <GraduationCap className="text-primary-600" size={24} />
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users size={16} />
                <span>{classe._count?.eleves || 0} élèves</span>
              </div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">Capacité:</span> {classe.capacite || 'Non définie'}
              </div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">Établissement:</span> {classe.etablissement?.nom}
              </div>

              <div className="text-sm text-gray-600">
                <span className="font-medium">Année:</span> {classe.anneeScolaire?.libelle}
              </div>

              {classe.userClasses && classe.userClasses.length > 0 && (
                <div className="pt-3 border-t">
                  <p className="text-xs text-gray-500 mb-2">Enseignants:</p>
                  <div className="space-y-1">
                    {classe.userClasses.map((uc) => (
                      <div key={uc.id} className="text-xs text-gray-700">
                        {uc.user.nom} {uc.user.prenom}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {classes.length === 0 && (
        <div className="text-center py-12 text-gray-500 bg-white rounded-lg border">
          Aucune classe trouvée
        </div>
      )}
    </div>
  )
}

export default Classes
