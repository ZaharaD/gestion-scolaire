import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { FileText, Edit, Clock, CheckCircle, BookOpen } from 'lucide-react'

function Pedagogie() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('evaluations')
  const [evaluations, setEvaluations] = useState([])
  const [notes, setNotes] = useState([])
  const [absences, setAbsences] = useState([])
  const [bulletins, setBulletins] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [evalRes, notesRes, absencesRes, bulletinsRes] = await Promise.all([
        axios.get('/api/pedagogie/evaluations'),
        axios.get('/api/pedagogie/notes'),
        axios.get('/api/pedagogie/absences'),
        axios.get('/api/pedagogie/bulletins')
      ])
      setEvaluations(evalRes.data)
      setNotes(notesRes.data)
      setAbsences(absencesRes.data)
      setBulletins(bulletinsRes.data)
    } catch (error) {
      console.error('Error fetching pedagogie data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Chargement...</div>
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Pédagogie</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('evaluations')}
          className={`px-4 py-2 font-medium ${activeTab === 'evaluations' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Évaluations
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`px-4 py-2 font-medium ${activeTab === 'notes' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Notes
        </button>
        <button
          onClick={() => setActiveTab('absences')}
          className={`px-4 py-2 font-medium ${activeTab === 'absences' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Absences
        </button>
        <button
          onClick={() => setActiveTab('bulletins')}
          className={`px-4 py-2 font-medium ${activeTab === 'bulletins' ? 'border-b-2 border-primary-600 text-primary-600' : 'text-gray-500'}`}
        >
          Bulletins
        </button>
      </div>

      {activeTab === 'evaluations' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Évaluations</h2>
            {user?.role !== 'PEDAGOGIQUE' && (
              <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
                + Créer une évaluation
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Période</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Coeff.</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {evaluations.map((evaluation) => (
                  <tr key={evaluation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{evaluation.titre}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{evaluation.type}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{evaluation.classe?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{evaluation.periode}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(evaluation.dateEvaluation).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{evaluation.coefficient}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{evaluation._count?.notes || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {evaluations.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune évaluation</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Notes</h2>
            {user?.role !== 'PEDAGOGIQUE' && (
              <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
                + Saisir des notes
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Évaluation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Note</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Observation</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {notes.map((note) => (
                  <tr key={note.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {note.eleve?.nom} {note.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{note.evaluation?.titre}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                      <span className={note.valeur >= 10 ? 'text-green-600' : 'text-red-600'}>
                        {note.valeur}/20
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{note.observation || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(note.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {notes.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune note saisie</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'absences' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Absences et Retards</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Enregistrer une absence
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Durée</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Justifié</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {absences.map((absence) => (
                  <tr key={absence.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {absence.eleve?.nom} {absence.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{absence.classe?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {new Date(absence.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        absence.type === 'absence' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {absence.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{absence.duree ? `${absence.duree} min` : '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {absence.justifie ? (
                        <CheckCircle className="text-green-600" size={18} />
                      ) : (
                        <Clock className="text-gray-400" size={18} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {absences.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucune absence enregistrée</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'bulletins' && (
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold">Bulletins</h2>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700">
              + Générer un bulletin
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Élève</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Classe</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Année</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Période</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Moyenne</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {bulletins.map((bulletin) => (
                  <tr key={bulletin.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {bulletin.eleve?.nom} {bulletin.eleve?.prenom}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{bulletin.classe?.nom}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{bulletin.anneeScolaire?.libelle}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{bulletin.periode}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                      {bulletin.moyenneGenerale ? `${bulletin.moyenneGenerale.toFixed(2)}/20` : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{bulletin.rang || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        bulletin.statut === 'valide' ? 'bg-green-100 text-green-800' :
                        bulletin.statut === 'publie' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {bulletin.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex gap-2">
                        <button className="text-primary-600 hover:text-primary-800">
                          <FileText size={18} />
                        </button>
                        {user?.role === 'ADMIN' && bulletin.statut === 'brouillon' && (
                          <button className="text-green-600 hover:text-green-800">
                            <CheckCircle size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bulletins.length === 0 && (
              <div className="text-center py-12 text-gray-500">Aucun bulletin généré</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Pedagogie
