import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BuildingOffice2Icon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'

export default function Login() {
  const [form, setForm] = useState({ email: 'admin@buildtrack.com', password: 'password' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(form.email, form.password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-navy-700/10 rounded-full blur-3xl"></div>
      </div>

      {/* Construction grid pattern */}
      <div className="absolute inset-0" style={{backgroundImage: 'radial-gradient(circle, rgba(249,115,22,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>

      <div className="relative w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl mb-4 shadow-lg shadow-orange-500/30">
            <BuildingOffice2Icon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">BuildTrack</h1>
          <p className="text-navy-400 mt-1">Construction Management Suite</p>
        </div>

        {/* Form */}
        <div className="bg-navy-800/80 backdrop-blur-xl border border-navy-700 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-white text-xl font-semibold mb-6">Sign in to your account</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-navy-300 text-sm font-medium block mb-2">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                className="w-full px-4 py-3 bg-navy-900 border border-navy-700 rounded-xl text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 transition-colors"
                placeholder="admin@buildtrack.com"
                required
              />
            </div>

            <div>
              <label className="text-navy-300 text-sm font-medium block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full px-4 py-3 pr-12 bg-navy-900 border border-navy-700 rounded-xl text-white placeholder-navy-400 focus:outline-none focus:border-orange-500 transition-colors"
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-white">
                  {showPass ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-orange-500/30 disabled:opacity-60"
            >
              {loading ? <div className="w-5 h-5 animate-spin rounded-full border-b-2 border-white"></div> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-navy-900 rounded-xl border border-navy-700">
            <p className="text-navy-400 text-xs font-medium mb-2">Demo Credentials:</p>
            <div className="space-y-1">
              <p className="text-navy-300 text-xs">Admin: admin@buildtrack.com / password</p>
              <p className="text-navy-300 text-xs">Agent: agent@buildtrack.com / password</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}