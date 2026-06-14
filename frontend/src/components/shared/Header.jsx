import { Shield, LogOut, LayoutDashboard, PhoneCall, PieChart, RotateCcw } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LiquidButton } from '../ui/liquid-glass-button'

export default function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { agent, logout } = useAuth()
  const [time, setTime] = useState(new Date())
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={16} /> },
    { label: 'Reports', path: '/reports', icon: <PieChart size={16} /> },
  ]
  
  const isActive = (path) => location.pathname.startsWith(path)
  const isDashboard = location.pathname === '/dashboard'

  const [resetting, setResetting] = useState(false)
  const resetDashboard = () => {
    setResetting(true)
    window.dispatchEvent(new CustomEvent('raksha-reset'))
    setTimeout(() => setResetting(false), 1500)
  }

  return (
    <header className="sticky top-0 z-[100] backdrop-blur-xl border-b border-white/5 bg-black/50">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between px-8 h-20">
        
        {/* Empty left section since logo is removed */}
        <div className="w-32" />
        
        {/* Navigation */}
        {agent && (
          <nav className="hidden lg:flex items-center bg-[#080808] p-1.5 rounded-full border border-white/5 backdrop-blur-md relative">
            {navItems.map(item => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`relative flex items-center gap-2 px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-[0.2em] transition-colors duration-300 z-10 ${active ? 'text-white' : 'text-[#7B8FA8] hover:text-white/80'}`}
                >
                  {active && (
                    <motion.div
                      layoutId="activeNavBackground"
                      className="absolute inset-0 bg-[#1A1A1A] rounded-full border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.05)]"
                      initial={false}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      style={{ zIndex: -1 }}
                    />
                  )}
                  <span className={`${active ? 'text-[#FF9933]' : 'text-inherit'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
        
        {/* Actions & Info Section */}
        <div className="flex items-center gap-4">

          {/* Dashboard Reset Button — only on dashboard */}
          {agent && isDashboard && (
            <button
              onClick={resetDashboard}
              title="Reset all dashboard cards to zero"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all duration-300 border border-white/5 hover:border-white/20 hover:bg-white/[0.02]"
              style={{
                color: resetting ? '#FF2D55' : '#7B8FA8',
              }}
            >
              <RotateCcw size={13} className={resetting ? 'animate-spin' : ''} />
              {resetting ? 'Clearing...' : 'Reset'}
            </button>
          )}
          {/* Real-time Clock Module */}
          <div className="hidden xl:flex items-center gap-4 bg-[#080808] border border-white/5 px-5 py-2 rounded-full backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-2 pr-4 border-r border-white/10">
              <span className="text-xl font-bold text-white tabular-nums tracking-tight leading-none" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                {time.toLocaleTimeString('en-IN', { hour12: false, hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="text-[#00E676] animate-pulse text-[10px]">●</span>
              <span className="text-sm font-medium text-white/40 tabular-nums leading-none mt-0.5">
                {time.toLocaleTimeString('en-IN', { second: '2-digit' })}
              </span>
            </div>
            <div className="flex flex-col items-start justify-center">
              <span className="text-[10px] font-bold text-white tracking-widest uppercase leading-none">
                {time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit' })}
              </span>
              <span className="text-[8px] font-medium text-white/40 tracking-[0.2em] uppercase mt-1 leading-none">
                {time.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
          
          {/* User Profile Badge */}
          {agent && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 pl-4 pr-1.5 py-1.5 bg-[#080808] border border-white/5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
                <div className="text-right hidden sm:block pt-0.5">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest leading-none">{agent.name}</p>
                  <div className="flex items-center justify-end gap-1.5 mt-1">
                     <div className="w-1 h-1 rounded-full bg-[#FF9933] shadow-[0_0_4px_#FF9933]" />
                     <p className="text-[8px] font-bold text-[#FF9933] uppercase tracking-[0.2em] leading-none">{agent.role}</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-b from-[#1A1A1A] to-black border border-white/10 flex items-center justify-center text-[#FF9933] font-black text-[13px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]">
                  {agent.name?.charAt(0)}
                </div>
              </div>
              
              <LiquidButton 
                onClick={logout} 
                className="w-[42px] h-[42px] rounded-full text-[#7B8FA8] hover:text-[#FF2D55] transition-all duration-300 flex items-center justify-center"
                title="Logout System"
              >
                <LogOut size={16} />
              </LiquidButton>
            </div>
          )}
        </div>
      </div>
      
      {/* Bottom Tricolor Line */}
      <div className="h-[1px] w-full flex opacity-50">
        <div className="h-full w-1/3 bg-[#FF6B00]" />
        <div className="h-full w-1/3 bg-white" />
        <div className="h-full w-1/3 bg-[#138808]" />
      </div>
    </header>
  )
}
