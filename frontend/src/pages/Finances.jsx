import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { DollarSign, TrendingUp, AlertCircle, Receipt, FileText } from 'lucide-react'

function Finances() {
  const { user } = useAuth()
  const [bilan, setBilan] = useState(null)
  const [factures, setFactures] = useState([])
  const [paiements, setPaiements] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('bilan')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [bilanRes, facturesRes, paiementsRes] = await Promise.all([
        axios.get('/api/finances/bilan'),
        axios.get('/api/finances/factures'),
        axios.get('/api/finances/paiements')
      ])
      setBilan(bilanRes.data)
      setFactures(facturesRes.data)
      setPaiements(paiementsRes.data)
    } catch (error) {
      console.error('Error fetching finance data:', error)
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Finances</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('bilan')}
          className={`px-4 py-2 font-medium ${activeTab === 'bilan' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Bilan
        </button>
        <button
          onClick={() => setActiveTab('factures')}
          className={`px-4 py-2 font-medium ${activeTab === 'factures' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Factures
        </button>
        <button
          onClick={() => setActiveTab('paiements')}
          className={`px-4 py-2 font-medium ${activeTab === 'paiements' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Paiements
        </button>
      </div>

      {activeTab === 'bilan' && (
        <div>
          {/* Stats Cards */}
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
                  <p className="text-sm text-gray-500">Total Factures</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(bilan?.totalFactures || 0)}</p>
                </div>
                <FileText className="text-blue-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Impayés</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(bilan?.totalImpayes || 0)}</p>
                </div>
                <AlertCircle className="text-red-600" size={32} />
              </div>
            </div>
          </div>

          {/* Factures par statut */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-semibold mb-4">Factures par statut</h2>
            {bilan?.facturesParStatut && bilan.facturesParStatut.length > 0 ? (
              <div className="space-y-4">
                {bilan.facturesParStatut.map((item) => (
                  <div key={item.statut} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium capitalize">{item.statut}</p>
                      <p className="text-sm text-gray-500">{item._count} facture(s)</p>
                    </div>
                    <p className="font-semibold">{formatCurrency(item._sum.montantTotal || 0)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'factures' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Numéro</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solde</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {factures.map((facture) => (
                  <tr key={facture.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{facture.numero}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {facture.inscription?.eleve?.nom} {facture.inscription?.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{facture.inscription?.classe?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(facture.montantTotal)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(facture.montantPaye)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatCurrency(facture.solde)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        facture.statut === 'paye' ? 'bg-green-100 text-green-800' :
                        facture.statut === 'partiel' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {facture.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {factures.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune facture</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'paiements' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reçu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mode</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Référence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {paiements.map((paiement) => (
                  <tr key={paiement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{paiement.numeroRecu}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(paiement.datePaiement).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {paiement.facture?.inscription?.eleve?.nom} {paiement.facture?.inscription?.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      {formatCurrency(paiement.montant)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{paiement.modePaiement}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{paiement.reference || '-'}</td>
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
    </div>
  )
}

export default Finances
