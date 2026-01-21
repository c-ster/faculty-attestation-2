import { useState } from 'react'
import { Search, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

type VerificationResult = {
  status: 'verified' | 'not_found' | 'expired' | null
  credential?: {
    facultyName: string
    credentialType: string
    issuingBody: string
    issueDate: string
    expirationDate?: string
    institution: string
    verifiedDate: string
  }
}

export function Verify() {
  const [searchId, setSearchId] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [result, setResult] = useState<VerificationResult>({ status: null })

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSearching(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))

    // Mock verification result
    if (searchId.toLowerCase() === 'demo123') {
      setResult({
        status: 'verified',
        credential: {
          facultyName: 'Dr. Jane Smith',
          credentialType: 'Ph.D. in Computer Science',
          issuingBody: 'Massachusetts Institute of Technology',
          issueDate: '2020-05-15',
          institution: 'Stanford University',
          verifiedDate: '2024-01-15',
        }
      })
    } else if (searchId.toLowerCase() === 'expired') {
      setResult({
        status: 'expired',
        credential: {
          facultyName: 'Prof. John Doe',
          credentialType: 'Teaching Certification',
          issuingBody: 'State Board of Education',
          issueDate: '2018-06-01',
          expirationDate: '2023-06-01',
          institution: 'Local University',
          verifiedDate: '2023-01-10',
        }
      })
    } else {
      setResult({ status: 'not_found' })
    }

    setIsSearching(false)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Verify a Credential</h1>
        <p className="text-gray-600 mt-2">
          Enter a credential ID or attestation code to verify its authenticity
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleVerify} className="mb-8">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter credential ID (try 'demo123' or 'expired')"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSearching ? 'Verifying...' : 'Verify'}
          </button>
        </div>
      </form>

      {/* Results */}
      {result.status === 'verified' && result.credential && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-green-800">Credential Verified</h2>
              <p className="text-green-600 text-sm">This credential has been verified and is valid</p>
            </div>
          </div>
          <CredentialDetails credential={result.credential} />
        </div>
      )}

      {result.status === 'expired' && result.credential && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-yellow-800">Credential Expired</h2>
              <p className="text-yellow-600 text-sm">This credential was valid but has expired</p>
            </div>
          </div>
          <CredentialDetails credential={result.credential} showExpiration />
        </div>
      )}

      {result.status === 'not_found' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-red-800">Credential Not Found</h2>
              <p className="text-red-600 text-sm">
                No credential found with this ID. Please check the ID and try again.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-8 bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold text-gray-900 mb-2">How Verification Works</h3>
        <ul className="space-y-2 text-gray-600 text-sm">
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">1.</span>
            Enter the unique credential ID provided by the faculty member or institution
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">2.</span>
            Our system checks against verified attestations in the database
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600 font-bold">3.</span>
            View the credential details and verification status instantly
          </li>
        </ul>
      </div>
    </div>
  )
}

function CredentialDetails({ credential, showExpiration = false }: {
  credential: NonNullable<VerificationResult['credential']>
  showExpiration?: boolean
}) {
  return (
    <div className="bg-white rounded-lg p-4 mt-4">
      <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-gray-500">Faculty Member</dt>
          <dd className="font-medium text-gray-900">{credential.facultyName}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Current Institution</dt>
          <dd className="font-medium text-gray-900">{credential.institution}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Credential Type</dt>
          <dd className="font-medium text-gray-900">{credential.credentialType}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Issued By</dt>
          <dd className="font-medium text-gray-900">{credential.issuingBody}</dd>
        </div>
        <div>
          <dt className="text-sm text-gray-500">Issue Date</dt>
          <dd className="font-medium text-gray-900">{credential.issueDate}</dd>
        </div>
        {showExpiration && credential.expirationDate && (
          <div>
            <dt className="text-sm text-gray-500">Expiration Date</dt>
            <dd className="font-medium text-red-600">{credential.expirationDate}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-gray-500">Verified On</dt>
          <dd className="font-medium text-gray-900">{credential.verifiedDate}</dd>
        </div>
      </dl>
    </div>
  )
}
