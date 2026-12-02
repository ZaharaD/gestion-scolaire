import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Receipt, TrendingDown, AlertCircle, X } from 'lucide-react'

function Depenses() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('depenses')
  const [categories, setCategories] = useState([])
  const [depenses, setDepenses] = useState([])
  const [bilan, setBilan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [categoriesRes, depensesRes, bilanRes] = await Promise.all([
        axios.get('/api/depenses/categories'),
        axios.get('/api/depenses'),
        axios.get('/api/depenses/bilan')
      ])
      setCategories(categoriesRes.data)
      setDepenses(depensesRes.data)
      setBilan(bilanRes.data)
    } catch (error) {
      console.error('Error fetching depenses data:', error)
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Dépenses</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('depenses')}
          className={`px-4 py-2 font-medium ${activeTab === 'depenses' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Dépenses
        </button>
        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 font-medium ${activeTab === 'categories' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Catégories
        </button>
        <button
          onClick={() => setActiveTab('bilan')}
          className={`px-4 py-2 font-medium ${activeTab === 'bilan' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Bilan
        </button>
      </div>

      {activeTab === 'depenses' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Liste des dépenses</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Ajouter une dépense
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Catégorie</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Motif</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pièce</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {depenses.map((d) => (
                  <tr key={d.id} className={`hover:bg-gray-50 ${d.annule ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(d.dateDepense).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{d.categorie?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{d.motif}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                      {formatCurrency(d.montant)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{d.pieceJustificative ? 'Oui' : 'Non'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {d.annule ? (
                        <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Annulé</span>
                      ) : (
                        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Validé</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {depenses.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune dépense</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Catégories de dépenses</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Créer une catégorie
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre de dépenses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{c.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{c.description || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{c._count?.depenses || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {categories.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune catégorie</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bilan' && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Dépenses</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(bilan?.totalDepenses || 0)}</p>
                </div>
                <TrendingDown className="text-red-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Nombre de catégories</p>
                  <p className="text-2xl font-bold text-blue-600">{categories.length}</p>
                </div>
                <Receipt className="text-blue-600" size={32} />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-semibold mb-4">Dépenses par catégorie</h2>
            {bilan?.depensesParCategorie && bilan.depensesParCategorie.length > 0 ? (
              <div className="space-y-4">
                {bilan.depensesParCategorie.map((item) => (
                  <div key={item.categorieId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{item.categorie?.nom || 'Catégorie inconnue'}</p>
                      <p className="text-sm text-gray-500">{item._count} dépense(s)</p>
                    </div>
                    <p className="font-semibold text-red-600">{formatCurrency(item._sum.montant || 0)}</p>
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

export default Depenses
