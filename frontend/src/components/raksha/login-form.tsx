import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Lock, Eye, EyeOff, AlertTriangle, Check, Mail, RefreshCw, User, Shield } from "lucide-react"
import { useAuth } from "../../context/AuthContext"

export function LoginForm({ onLoginSuccess }) {
  const { login: authLogin } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberDevice, setRememberDevice] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loginState, setLoginState] = useState("idle")
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault()
    
    setLoginState("loading")
    setIsLoading(true)
    setError('')
    
    // Simulate loading delay (makes it feel real)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    try {
      const result = await authLogin(email, password)
      
      if (result && result.success) {
        setLoginState("success")
        setIsLoading(false)
        setTimeout(() => {
          setLoginState("idle")
          if (onLoginSuccess) {
            onLoginSuccess()
          }
        }, 1000)
      } else {
        throw new Error(result?.message || 'Invalid credentials')
      }
    } catch (err) {
      setLoginState("idle")
      setIsLoading(false)
      setError(err.message || 'Invalid email or password. Use demo credentials below.')
    }
  }

  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.4 }}
      className="w-full relative"
    >
      <div className="relative p-8 md:p-10 rounded-[32px] liquid-glass shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="space-y-5">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-white transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agent@raksha.gov.in"
                  className="w-full h-14 pl-12 pr-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-gray-500 outline-none focus:border-white/30 focus:bg-white/10 transition-all font-medium text-sm shadow-inner"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-300 ml-1">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-white transition-colors" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-14 pl-12 pr-12 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-gray-500 outline-none focus:border-white/30 focus:bg-white/10 transition-all font-medium text-sm shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>

          {/* Form Options */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setRememberDevice(!rememberDevice)}
              className="flex items-center gap-3 group"
            >
              <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${rememberDevice ? 'bg-white border-white' : 'bg-transparent border-white/20 group-hover:border-white/40'}`}>
                {rememberDevice && <Check size={14} className="text-black" />}
              </div>
              <span className="text-xs font-medium text-gray-400 group-hover:text-white transition-colors">Remember me</span>
            </button>
            <button type="button" className="text-xs font-medium text-gray-400 hover:text-white transition-colors hover:underline">
              Forgot password?
            </button>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3"
              >
                <AlertTriangle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-red-200 leading-relaxed">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ y: -2 }}
            whileTap={{ y: 0 }}
            className="w-full h-14 rounded-2xl bg-white text-black font-bold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : loginState === "success" ? (
              <>
                <Check size={18} className="text-green-600" />
                <span>Success</span>
              </>
            ) : (
              "Sign In"
            )}
          </motion.button>

          {/* Demo Helper - Restyled for cinematic vibe */}
          <div className="pt-8 space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-px bg-white/10 flex-1" />
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">Demo Access</span>
              <div className="h-px bg-white/10 flex-1" />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {[
                { email: 'agent@raksha.gov.in', password: 'Raksha@1092', name: 'Agent', icon: User },
                { email: 'supervisor@raksha.gov.in', password: 'Super@1092', name: 'Supervisor', icon: Shield },
              ].map((cred, i) => {
                const Icon = cred.icon
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setEmail(cred.email)
                      setPassword(cred.password)
                    }}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-3 group text-left"
                  >
                    <Icon size={18} className="text-gray-400 group-hover:text-white transition-colors" />
                    <div>
                      <p className="text-xs font-semibold text-gray-300 group-hover:text-white transition-colors">{cred.name}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  )
}
