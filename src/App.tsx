import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Dashboard } from './pages/Dashboard'
import { SubmitCredential } from './pages/SubmitCredential'
import { Verify } from './pages/Verify'
import { Admin } from './pages/Admin'
import { SignIn } from './pages/SignIn'
import { ResetPassword } from './pages/ResetPassword'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/submit" element={<SubmitCredential />} />
              <Route path="/verify" element={<Verify />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
