import { Link } from 'react-router-dom'
import { Shield, CheckCircle, FileText, Users } from 'lucide-react'

export function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Secure Faculty Credential Verification
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              A trusted platform for academic institutions to verify and attest faculty credentials,
              certifications, and professional qualifications.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/submit"
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
              >
                Submit Credential
              </Link>
              <Link
                to="/verify"
                className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Verify Credential
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Faculty Attestation?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Streamline credential verification with our secure, transparent platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={<Shield className="h-8 w-8" />}
              title="Secure Verification"
              description="Cryptographically secured attestations that cannot be forged or tampered with"
            />
            <FeatureCard
              icon={<CheckCircle className="h-8 w-8" />}
              title="Instant Validation"
              description="Verify credentials in real-time with our streamlined verification process"
            />
            <FeatureCard
              icon={<FileText className="h-8 w-8" />}
              title="Complete Records"
              description="Maintain comprehensive records of all faculty credentials and certifications"
            />
            <FeatureCard
              icon={<Users className="h-8 w-8" />}
              title="Institution Network"
              description="Connect with a network of trusted academic institutions worldwide"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to get started?
          </h2>
          <p className="text-gray-600 mb-8">
            Join institutions already using Faculty Attestation for credential verification
          </p>
          <Link
            to="/dashboard"
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-6 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}
