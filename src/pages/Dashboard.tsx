import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { supabase } from '../integrations/supabase/client'

type Credential = {
  id: string
  faculty_name: string
  credential_type: string
  institution: string
  issuing_body: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export function Dashboard() {
  const [credentials, setCredentials] = useState<Credential[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCredentials = async () => {
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('credentials')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (fetchError) throw fetchError
      setCredentials(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch credentials')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCredentials()
  }, [])

  const stats = {
    total: credentials.length,
    approved: credentials.filter(c => c.status === 'approved').length,
    pending: credentials.filter(c => c.status === 'pending').length,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Credential Dashboard</h1>
          <p className="text-gray-600">Manage and track faculty credential attestations</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCredentials}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/verify"
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Search className="h-4 w-4" />
            Verify
          </Link>
          <Link
            to="/submit"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Submit New
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          label="Total Credentials"
          value={stats.total.toString()}
          icon={<Clock className="h-5 w-5 text-blue-600" />}
        />
        <StatCard
          label="Approved"
          value={stats.approved.toString()}
          icon={<CheckCircle className="h-5 w-5 text-green-600" />}
        />
        <StatCard
          label="Pending Review"
          value={stats.pending.toString()}
          icon={<Clock className="h-5 w-5 text-yellow-600" />}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
          <p className="font-medium">Error loading credentials</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Credentials Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading credentials...</div>
        ) : credentials.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>No credentials found.</p>
            <Link to="/submit" className="text-blue-600 hover:underline mt-2 inline-block">
              Submit your first credential
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Faculty Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credential
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Issuing Body
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {credentials.map((credential) => (
                  <tr key={credential.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{credential.faculty_name}</p>
                        <p className="text-xs text-gray-500">{credential.institution}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {credential.credential_type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {credential.issuing_body}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={credential.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(credential.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        {icon}
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    approved: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
  }

  const icons: Record<string, React.ReactNode> = {
    approved: <CheckCircle className="h-3 w-3" />,
    pending: <Clock className="h-3 w-3" />,
    rejected: <XCircle className="h-3 w-3" />,
  }

  const labels: Record<string, string> = {
    approved: 'Approved',
    pending: 'Pending',
    rejected: 'Rejected',
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
      {icons[status] || icons.pending}
      {labels[status] || status}
    </span>
  )
}
