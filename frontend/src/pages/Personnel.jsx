import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Users, Briefcase, DollarSign, Calendar, CheckCircle, AlertCircle } from 'lucide-react'

function Personnel() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('personnel')
  const [personnel, setPersonnel] = useState([])
  const [contrats, setContrats] = useState([])
  const [periodes, setPeriodes] = useState([])
  const [paiements, setPaiements] = useState([])
  const [bilan, setBilan] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [persRes, contratsRes, periodesRes, paiementsRes, bilanRes] = await Promise.all([
        axios.get('/api/personnel'),
        axios.get('/api/personnel/contrats'),
        axios.get('/api/personnel/periodes-paie'),
        axios.get('/api/personnel/paiements-salaires'),
        axios.get('/api/personnel/bilan')
      ])
      setPersonnel(persRes.data)
      setContrats(contratsRes.data)
      setPeriodes(periodesRes.data)
      setPaiements(paiementsRes.data)
      setBilan(bilanRes.data)
    } catch (error) {
      console.error('Error fetching personnel data:', error)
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
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Personnel & Salaires</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('personnel')}
          className={`px-4 py-2 font-medium ${activeTab === 'personnel' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Personnel
        </button>
        <button
          onClick={() => setActiveTab('contrats')}
          className={`px-4 py-2 font-medium ${activeTab === 'contrats' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Contrats
        </button>
        <button
          onClick={() => setActiveTab('periodes')}
          className={`px-4 py-2 font-medium ${activeTab === 'periodes' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Périodes de paie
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

      {activeTab === 'personnel' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Liste du personnel</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Ajouter un employé
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fonction</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Téléphone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Établissement</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date recrutement</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contrats actifs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {personnel.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {p.nom} {p.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{p.fonction}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{p.telephone || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{p.etablissement?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {p.dateRecrutement ? new Date(p.dateRecrutement).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{p.contrats?.length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {personnel.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucun personnel</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'contrats' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Contrats</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Créer un contrat
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salaire base</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date début</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date fin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {contrats.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {c.personnel?.nom} {c.personnel?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm uppercase">{c.typeContrat}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatCurrency(c.salaireBase)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(c.dateDebut).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {c.dateFin ? new Date(c.dateFin).toLocaleDateString('fr-FR') : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {c.actif ? (
                        <CheckCircle className="text-green-600" size={18} />
                      ) : (
                        <AlertCircle className="text-gray-400" size={18} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {contrats.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucun contrat</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'periodes' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Périodes de paie</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Créer une période
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Libellé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant dû</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solde</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {periodes.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{p.libelle}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {p.contrat?.personnel?.nom} {p.contrat?.personnel?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(p.montantDu)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{formatCurrency(p.montantPaye)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatCurrency(p.solde)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        p.statut === 'paye' ? 'bg-green-100 text-green-800' :
                        p.statut === 'partiel' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {p.statut}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {periodes.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune période de paie</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'paiements' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Paiements de salaires</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Enregistrer un paiement
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employé</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Période</th>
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
                      {p.personnel?.nom} {p.personnel?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{p.periodePaie?.libelle}</td>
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
              <div className="text-center py-12 text-gray-500">Aucun paiement enregistré</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bilan' && (
        <div>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Salaires Dûs</p>
                  <p className="text-2xl font-bold text-blue-600">{formatCurrency(bilan?.totalDu || 0)}</p>
                </div>
                <DollarSign className="text-blue-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Payé</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(bilan?.totalPaye || 0)}</p>
                </div>
                <CheckCircle className="text-green-600" size={32} />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Impayés</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(bilan?.totalImpayes || 0)}</p>
                </div>
                <AlertCircle className="text-red-600" size={32} />
              </div>
            </div>
          </div>

          {/* Périodes par statut */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-semibold mb-4">Périodes de paie par statut</h2>
            {bilan?.periodesParStatut && bilan.periodesParStatut.length > 0 ? (
              <div className="space-y-4">
                {bilan.periodesParStatut.map((item) => (
                  <div key={item.statut} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium capitalize">{item.statut}</p>
                      <p className="text-sm text-gray-500">{item._count} période(s)</p>
                    </div>
                    <p className="font-semibold">{formatCurrency(item._sum.montantDu || 0)}</p>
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

export default Personnel
