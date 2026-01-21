import { GraduationCap } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-blue-600" />
            <span className="font-semibold text-gray-900">Faculty Attestation</span>
          </div>
          <p className="text-gray-500 text-sm">
            Secure credential verification for academic institutions
          </p>
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} Faculty Attestation. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
