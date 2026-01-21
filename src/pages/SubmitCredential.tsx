import { useState } from 'react'
import { Upload, FileText } from 'lucide-react'

export function SubmitCredential() {
  const [formData, setFormData] = useState({
    facultyName: '',
    email: '',
    institution: '',
    credentialType: '',
    issuingBody: '',
    issueDate: '',
    expirationDate: '',
    credentialId: '',
    description: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement submission logic
    console.log('Submitting:', formData)
    alert('Credential submitted for verification!')
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Submit Credential for Attestation</h1>
        <p className="text-gray-600 mt-2">
          Fill out the form below to submit a faculty credential for verification
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {/* Faculty Information */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Faculty Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="facultyName" className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                id="facultyName"
                name="facultyName"
                required
                value={formData.facultyName}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Dr. Jane Smith"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="jane.smith@university.edu"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="institution" className="block text-sm font-medium text-gray-700 mb-1">
                Current Institution *
              </label>
              <input
                type="text"
                id="institution"
                name="institution"
                required
                value={formData.institution}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="University Name"
              />
            </div>
          </div>
        </div>

        {/* Credential Information */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Credential Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="credentialType" className="block text-sm font-medium text-gray-700 mb-1">
                Credential Type *
              </label>
              <select
                id="credentialType"
                name="credentialType"
                required
                value={formData.credentialType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select type...</option>
                <option value="doctorate">Doctorate Degree</option>
                <option value="masters">Master's Degree</option>
                <option value="certification">Professional Certification</option>
                <option value="license">Professional License</option>
                <option value="teaching">Teaching Credential</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="issuingBody" className="block text-sm font-medium text-gray-700 mb-1">
                Issuing Institution/Body *
              </label>
              <input
                type="text"
                id="issuingBody"
                name="issuingBody"
                required
                value={formData.issuingBody}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Institution that issued the credential"
              />
            </div>
            <div>
              <label htmlFor="issueDate" className="block text-sm font-medium text-gray-700 mb-1">
                Issue Date *
              </label>
              <input
                type="date"
                id="issueDate"
                name="issueDate"
                required
                value={formData.issueDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="expirationDate" className="block text-sm font-medium text-gray-700 mb-1">
                Expiration Date (if applicable)
              </label>
              <input
                type="date"
                id="expirationDate"
                name="expirationDate"
                value={formData.expirationDate}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="credentialId" className="block text-sm font-medium text-gray-700 mb-1">
                Credential ID/Number
              </label>
              <input
                type="text"
                id="credentialId"
                name="credentialId"
                value={formData.credentialId}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Official credential identifier"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Additional Details
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional information about this credential..."
              />
            </div>
          </div>
        </div>

        {/* Document Upload */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Supporting Documents</h2>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
            <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600 mb-1">
              Drag and drop files here, or click to browse
            </p>
            <p className="text-sm text-gray-500">
              Upload scanned copies of certificates, diplomas, or official documents
            </p>
            <input type="file" className="hidden" multiple accept=".pdf,.jpg,.jpeg,.png" />
          </div>
          <div className="mt-3 flex items-center gap-2 text-sm text-gray-500">
            <FileText className="h-4 w-4" />
            <span>Accepted formats: PDF, JPG, PNG (max 10MB each)</span>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Save Draft
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Submit for Verification
          </button>
        </div>
      </form>
    </div>
  )
}
