import { Link } from 'react-router-dom'
import { Plus, Search, Clock, CheckCircle, XCircle } from 'lucide-react'

// Mock data for demonstration
const mockCredentials = [
  {
    id: '1',
    facultyName: 'Dr. Jane Smith',
    credentialType: 'Ph.D. in Computer Science',
    institution: 'MIT',
    status: 'verified',
    submittedDate: '2024-01-15',
  },
  {
    id: '2',
    facultyName: 'Prof. John Doe',
    credentialType: 'Teaching Certification',
    institution: 'Stanford University',
    status: 'pending',
    submittedDate: '2024-01-18',
  },
  {
    id: '3',
    facultyName: 'Dr. Emily Chen',
    credentialType: 'Medical License',
    institution: 'Johns Hopkins',
    status: 'rejected',
    submittedDate: '2024-01-10',
  },
]

export function Dashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Credential Dashboard</h1>
          <p className="text-gray-600">Manage and track faculty credential attestations</p>
        </div>
        <div className="flex gap-3">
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
          value="24"
          icon={<Clock className="h-5 w-5 text-blue-600" />}
        />
        <StatCard
          label="Verified"
          value="18"
          icon={<CheckCircle className="h-5 w-5 text-green-600" />}
        />
        <StatCard
          label="Pending Review"
          value="6"
          icon={<Clock className="h-5 w-5 text-yellow-600" />}
        />
      </div>

      {/* Credentials Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
        </div>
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
                  Institution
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
              {mockCredentials.map((credential) => (
                <tr key={credential.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {credential.facultyName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {credential.credentialType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {credential.institution}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={credential.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {credential.submittedDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
  const styles = {
    verified: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800',
  }

  const icons = {
    verified: <CheckCircle className="h-3 w-3" />,
    pending: <Clock className="h-3 w-3" />,
    rejected: <XCircle className="h-3 w-3" />,
  }

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
      {icons[status as keyof typeof icons]}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}
