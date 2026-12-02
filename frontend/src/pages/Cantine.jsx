import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Utensils, DollarSign, Users, Calendar } from 'lucide-react'

function Cantine() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('abonnements')
  const [abonnements, setAbonnements] = useState([])
  const [paiements, setPaiements] = useState([])
  const [bilan, setBilan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [abonnementsRes, paiementsRes, bilanRes] = await Promise.all([
        axios.get('/api/cantine/abonnements'),
        axios.get('/api/cantine/paiements'),
        axios.get('/api/cantine/bilan')
      ])
      setAbonnements(abonnementsRes.data)
      setPaiements(paiementsRes.data)
      setBilan(bilanRes.data)
    } catch (error) {
      console.error('Error fetching cantine data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Cantine</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('abonnements')}
          className={`px-4 py-2 font-medium ${activeTab === 'abonnements' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Abonnements
        </button>
        <button
          onClick={() => setActiveTab('paiements')}
          className={`px-4 py-2 font-medium ${activeTab === 'paiements' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Paiements
        </button>
        <button
          onClick={() => setActiveTab('bilan')}
          className={`px-4 py-2 font-medium ${activeTab === 'bilan' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Bilan
        </button>
      </div>

      {activeTab === 'abonnements' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Abonnements</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Créer un abonnement
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Période</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tarif</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date début</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date fin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {abonnements.map((ab) => (
                  <tr key={ab.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {ab.eleve?.nom} {ab.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{ab.periode}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatCurrency(ab.tarif)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(ab.dateDebut).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {ab.dateFin ? new Date(ab.dateFin).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${ab.actif ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {ab.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {abonnements.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucun abonnement</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'paiements' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Paiements</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Enregistrer un paiement
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Référence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paiements.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(p.datePaiement).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {p.abonnement?.eleve?.nom} {p.abonnement?.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {formatCurrency(p.montant)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{p.modePaiement}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{p.reference || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {paiements.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucun paiement</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bilan' && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Recettes</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(bilan?.totalRecettes || 0)}</p>
                </div>
                <DollarSign className="text-green-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Abonnements</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(bilan?.totalAbonnements || 0)}</p>
                </div>
                <Users className="text-blue-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Nombre d'abonnés</p>
                  <p className="text-2xl font-bold text-purple-600">{bilan?.nombreAbonnements || 0}</p>
                </div>
                <Calendar className="text-purple-600" size={32} />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-semibold mb-4">Abonnements par période</h2>
            {bilan?.abonnementsParPeriode && bilan.abonnementsParPeriode.length > 0 ? (
              <div className="space-y-4">
                {bilan.abonnementsParPeriode.map((item) => (
                  <div key={item.periode} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{item.periode}</p>
                      <p className="text-sm text-gray-500">{item._count} abonnement(s)</p>
                    </div>
                    <p className="font-semibold">{formatCurrency(item._sum.tarif || 0)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Cantine
