import { motion } from "framer-motion"
import { Shield } from "lucide-react"
import { LoginForm } from "../components/raksha/login-form"
import { useNavigate } from 'react-router-dom'

export default function LoginPage() {
  const navigate = useNavigate()

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-black">
      {/* Cinematic Background Layer */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          muted
          loop
          className="absolute inset-0 w-full h-full object-cover z-0"
          poster="https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=1920&h=1080&fit=crop"
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_094145_4a271a6c-3869-4f1c-8aa7-aeb0cb227994.mp4"
            type="video/mp4"
          />
        </video>
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black z-[1]" />
        
        {/* Dynamic Light Beam Effects */}
        <div className="absolute inset-0 z-[2]">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl opacity-20 animate-pulse" />
          <div className="absolute top-32 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl opacity-10" />
        </div>
      </div>

      {/* Top Navigation - Clean Minimalist */}
      <div className="absolute top-0 left-0 w-full px-4 sm:px-6 md:px-12 py-6 flex items-center justify-between z-50">
        <motion.button 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          className="flex items-center gap-4 hover:opacity-80 transition-opacity"
        >
          <div className="w-12 h-12 rounded-xl liquid-glass flex items-center justify-center">
            <Shield className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white leading-tight tracking-wide" style={{ fontFamily: 'var(--font-dm-sans)' }}>Raksha AI</h2>
            <p className="text-[10px] tracking-widest text-gray-400 uppercase font-medium">Emergency Response</p>
          </div>
        </motion.button>
      </div>

      {/* Main Container */}
      <div className="relative z-20 flex flex-col items-center w-full max-w-[460px] px-6 mt-10">
        
        {/* Header Section */}
        <div className="text-center mb-10 w-full relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 
              className="text-4xl sm:text-5xl font-black text-white mb-3 tracking-tight drop-shadow-2xl"
              style={{ fontFamily: 'var(--font-dm-sans)', letterSpacing: '-0.02em' }}
            >
              Agent Login
            </h1>
            <p className="text-sm text-gray-300">
              Access the dispatch terminal securely
            </p>
          </motion.div>
        </div>

        {/* The Enhanced Login Form */}
        <LoginForm />

        {/* Footer Text */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 w-full text-center"
        >
          <p className="text-[11px] text-gray-500 font-medium">
            &copy; 2026 Raksha AI. Authorized personnel only.
          </p>
        </motion.div>
      </div>
    </main>
  )
}
