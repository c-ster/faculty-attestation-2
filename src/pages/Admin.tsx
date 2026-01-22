import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../integrations/supabase/client'
import { useAuth } from '../contexts/AuthContext'
import { CheckCircle, XCircle, Clock, Eye, Filter, RefreshCw, ShieldAlert } from 'lucide-react'

type CredentialStatus = 'pending' | 'approved' | 'rejected'

type Credential = {
  id: string
  faculty_name: string
  email: string
  institution: string
  credential_type: string
  issuing_body: string
  issue_date: string
  status: CredentialStatus
  created_at: string
  document_url?: string
}

export function Admin() {
  const { user, isAdmin, loading: authLoading } = useAuth()
  const [credentials, setCredentials] = useState<Credential[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<CredentialStatus | 'all'>('all')
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)

  // Redirect non-admins
  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  if (!isAdmin) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <ShieldAlert className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access the admin dashboard.</p>
        </div>
      </div>
    )
  }

  const fetchCredentials = async () => {
    setLoading(true)
    setError(null)

    try {
      let query = supabase
        .from('credentials')
        .select('*')
        .order('created_at', { ascending: false })

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setCredentials(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch credentials')
      console.error('Error fetching credentials:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCredentials()
  }, [statusFilter])

  const updateStatus = async (id: string, newStatus: CredentialStatus) => {
    setUpdating(id)
    try {
      const { error: updateError } = await supabase
        .from('credentials')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id)

      if (updateError) throw updateError

      setCredentials(prev =>
        prev.map(cred =>
          cred.id === id ? { ...cred, status: newStatus } : cred
        )
      )

      if (selectedCredential?.id === id) {
        setSelectedCredential(prev => prev ? { ...prev, status: newStatus } : null)
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  const getStatusBadge = (status: CredentialStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
            <CheckCircle className="h-3 w-3" /> Approved
          </span>
        )
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
            <XCircle className="h-3 w-3" /> Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
            <Clock className="h-3 w-3" /> Pending
          </span>
        )
    }
  }

  const stats = {
    total: credentials.length,
    pending: credentials.filter(c => c.status === 'pending').length,
    approved: credentials.filter(c => c.status === 'approved').length,
    rejected: credentials.filter(c => c.status === 'rejected').length,
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Manage credential attestation requests</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-4">
          <p className="text-sm text-yellow-700">Pending Review</p>
          <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
        </div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-4">
          <p className="text-sm text-green-700">Approved</p>
          <p className="text-2xl font-bold text-green-800">{stats.approved}</p>
        </div>
        <div className="bg-red-50 rounded-xl border border-red-200 p-4">
          <p className="text-sm text-red-700">Rejected</p>
          <p className="text-2xl font-bold text-red-800">{stats.rejected}</p>
        </div>
      </div>

      {/* Filter and Refresh */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CredentialStatus | 'all')}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <button
          onClick={fetchCredentials}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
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
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading credentials...</div>
        ) : credentials.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No credentials found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Faculty</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Institution</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credential</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {credentials.map((credential) => (
                  <tr key={credential.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{credential.faculty_name}</p>
                        <p className="text-sm text-gray-500">{credential.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{credential.institution}</td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="text-sm text-gray-900">{credential.credential_type}</p>
                        <p className="text-xs text-gray-500">{credential.issuing_body}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">{getStatusBadge(credential.status)}</td>
                    <td className="px-4 py-4 text-sm text-gray-500">
                      {new Date(credential.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedCredential(credential)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {credential.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(credential.id, 'approved')}
                              disabled={updating === credential.id}
                              className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Approve"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => updateStatus(credential.id, 'rejected')}
                              disabled={updating === credential.id}
                              className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedCredential && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Credential Details</h2>
                <button
                  onClick={() => setSelectedCredential(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  {getStatusBadge(selectedCredential.status)}
                </div>
                <p className="text-sm text-gray-500">
                  ID: {selectedCredential.id.slice(0, 8)}...
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Faculty Name</p>
                  <p className="font-medium">{selectedCredential.faculty_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{selectedCredential.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Institution</p>
                  <p className="font-medium">{selectedCredential.institution}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Credential Type</p>
                  <p className="font-medium">{selectedCredential.credential_type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Issuing Body</p>
                  <p className="font-medium">{selectedCredential.issuing_body}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Issue Date</p>
                  <p className="font-medium">{selectedCredential.issue_date}</p>
                </div>
              </div>

              {selectedCredential.document_url && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Document</p>
                  <a
                    href={selectedCredential.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    View attached document
                  </a>
                </div>
              )}

              <div>
                <p className="text-sm text-gray-500">Submitted</p>
                <p className="font-medium">
                  {new Date(selectedCredential.created_at).toLocaleString()}
                </p>
              </div>
            </div>

            {selectedCredential.status === 'pending' && (
              <div className="p-6 border-t border-gray-200 flex gap-3">
                <button
                  onClick={() => {
                    updateStatus(selectedCredential.id, 'approved')
                  }}
                  disabled={updating === selectedCredential.id}
                  className="flex-1 py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    updateStatus(selectedCredential.id, 'rejected')
                  }}
                  disabled={updating === selectedCredential.id}
                  className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
