import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import axios from 'axios'
import { Download, FileText, DollarSign, BookOpen, Calendar } from 'lucide-react'

function Exports() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)

  const downloadReport = async (endpoint, filename) => {
    setLoading(true)
    try {
      const response = await axios.get(`/api/rapports/${endpoint}`)
      
      const dataStr = JSON.stringify(response.data, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Download error:', error)
      alert('Erreur lors du téléchargement')
    } finally {
      setLoading(false)
    }
  }

  const reports = [
    {
      title: 'Rapport Élèves',
      description: 'Liste complète des élèves avec leurs inscriptions',
      icon: FileText,
      endpoint: 'eleves',
      filename: 'rapport_eleves',
      roles: ['ADMIN', 'PEDAGOGIQUE']
    },
    {
      title: 'Rapport Financier',
      description: 'Factures, paiements et bilan financier',
      icon: DollarSign,
      endpoint: 'finances',
      filename: 'rapport_financier',
      roles: ['ADMIN']
    },
    {
      title: 'Rapport Pédagogique',
      description: 'Notes, évaluations et bulletins',
      icon: BookOpen,
      endpoint: 'pedagogie',
      filename: 'rapport_pedagogique',
      roles: ['ADMIN', 'PEDAGOGIQUE']
    },
    {
      title: 'Rapport Présence',
      description: 'Absences et retards des élèves',
      icon: Calendar,
      endpoint: 'presence',
      filename: 'rapport_presence',
      roles: ['ADMIN', 'PEDAGOGIQUE']
    }
  ]

  const availableReports = reports.filter(report => 
    report.roles.includes(user?.role)
  )

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Exports & Rapports</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {availableReports.map((report, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary-50 rounded-lg">
                  <report.icon className="text-primary-600" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{report.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{report.description}</p>
                </div>
              </div>
            </div>
            <button
              onClick={() => downloadReport(report.endpoint, report.filename)}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Download size={18} />
              {loading ? 'Génération...' : 'Télécharger'}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-blue-50 p-6 rounded-lg border border-blue-200">
        <h3 className="font-semibold text-blue-800 mb-2">Note sur les exports</h3>
        <p className="text-sm text-blue-700">
          Les rapports sont téléchargés au format JSON. Pour des exports PDF ou Excel, 
          vous pouvez utiliser des outils en ligne ou des bibliothèques comme jsPDF ou xlsx.
        </p>
      </div>
    </div>
  )
}

export default Exports
