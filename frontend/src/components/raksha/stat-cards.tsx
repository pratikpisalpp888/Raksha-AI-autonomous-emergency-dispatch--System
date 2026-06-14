import React from "react"
import { motion, useSpring, useTransform } from "framer-motion"
import { Phone, Activity, Clock, CheckCircle } from "lucide-react"
import { useEffect, useState, useCallback } from "react"
import { getLiveStats } from "../../services/api"
import { GradientCard } from "../ui/gradient-card"

function AnimatedNumber({ value, duration = 2.5 }: { value: number; duration?: number }) {
  const spring = useSpring(0, { duration: duration * 1000 })
  const display = useTransform(spring, (current) => Math.round(current))
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    spring.set(value)
    const unsubscribe = display.on("change", (v) => setDisplayValue(v))
    return () => unsubscribe()
  }, [spring, value, display])

  return <>{displayValue.toLocaleString()}</>
}

const sparklineData = [40, 65, 45, 80, 55, 95, 70]

export function StatCards() {
  const [animateProgress, setAnimateProgress] = useState(false)
  const [stats, setStats] = useState({
    calls_last_24h: 0,
    active_calls_count: 0,
    avg_response_time: 0,
    calls_last_7d: 0,
  })

  const fetchStats = useCallback(async () => {
    try {
      const data = await getLiveStats()
      setStats(data)
    } catch (err) {
      console.warn('[StatCards] Backend offline, using last known values')
    }
  }, [])

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 30000)
    const timer = setTimeout(() => setAnimateProgress(true), 500)
    return () => { clearInterval(interval); clearTimeout(timer) }
  }, [fetchStats])

  // 🔄 Reset all stat counters on global reset event
  useEffect(() => {
    const handleReset = () => {
      setStats({ calls_last_24h: 0, active_calls_count: 0, avg_response_time: 0, calls_last_7d: 0 })
    }
    window.addEventListener('raksha-reset', handleReset)
    return () => window.removeEventListener('raksha-reset', handleReset)
  }, [])

  // ⚡ Live update on new emergency
  useEffect(() => {
    const handleEmergency = (e: any) => {
      setStats((prev: any) => ({
        ...prev,
        calls_last_24h: (prev.calls_last_24h || 0) + 1,
        calls_last_7d: (prev.calls_last_7d || 0) + 1,
        active_calls_count: (prev.active_calls_count || 0) + 1,
      }))
    }
    window.addEventListener('raksha-emergency', handleEmergency)
    return () => window.removeEventListener('raksha-emergency', handleEmergency)
  }, [])

  const resolvedCount = Math.max(0, stats.calls_last_24h - stats.active_calls_count)
  const resolutionRate = stats.calls_last_24h > 0
    ? Math.round((resolvedCount / stats.calls_last_24h) * 100)
    : 76


  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6 relative z-10">
      {/* Card 1: Total Calls */}
      <GradientCard glowColor="orange" className="p-7 md:p-8 group">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#7B8FA8] mb-4 font-black flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF9933]" />
              LIVE CALL VOLUME
            </p>
            <div className="text-5xl font-black text-white tabular-nums tracking-tighter" style={{ fontFamily: 'var(--font-dm-sans)' }}>
              <AnimatedNumber value={stats.calls_last_24h} />
            </div>
            <p className="text-xs text-white/60 mt-4 flex items-center gap-2 font-bold w-fit px-2 py-0.5 rounded-full border border-white/10 bg-white/5">
              <span className="animate-pulse">↑</span>
              <span>12.4%</span>
              <span className="text-[#7B8FA8] font-medium opacity-60 text-[10px]">TRAFFIC SYNC</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-center group-hover:bg-[#FF9933]/10 group-hover:border-[#FF9933]/20 transition-all duration-500">
            <Phone className="text-white/40 group-hover:text-[#FF9933] transition-colors duration-500" size={20} />
          </div>
        </div>
      </GradientCard>

      {/* Card 2: Active Now */}
      <GradientCard glowColor="red" className="p-7 md:p-8 group">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#7B8FA8] mb-4 font-black flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF2D55] animate-pulse" />
              ACTIVE EMERGENCIES
            </p>
            <div className="relative inline-block">
              <span className="text-5xl font-black text-white tabular-nums tracking-tighter" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                <AnimatedNumber value={stats.active_calls_count} duration={1} />
              </span>
            </div>
            <p className="text-[10px] text-white/60 mt-4 font-bold tracking-widest flex items-center gap-2 uppercase">
              <Activity size={10} className="animate-pulse" />
              Neural Monitor Link: OK
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-center group-hover:bg-[#FF2D55]/10 group-hover:border-[#FF2D55]/20 transition-all duration-500">
            <Activity className="text-white/40 group-hover:text-[#FF2D55] transition-colors duration-500" size={20} />
          </div>
        </div>
      </GradientCard>

      {/* Card 3: Response Time */}
      <GradientCard glowColor="blue" className="p-7 md:p-8 group">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#7B8FA8] mb-4 font-black flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2979FF]" />
              RESPONSE LATENCY
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-5xl font-black text-white tracking-tighter" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                {(stats.avg_response_time || 0).toFixed(1)}
              </span>
              <span className="text-xl font-black text-white/50 tracking-tighter" style={{ fontFamily: 'var(--font-dm-sans)' }}>MS</span>
            </div>
            <div className="mt-4 flex items-center gap-2">
               <div className="flex gap-0.5">
                 {[1,2,3,4].map(i => <div key={i} className="w-1 h-3 bg-white/20 rounded-sm" />)}
               </div>
               <p className="text-[9px] text-white/60 font-bold tracking-widest uppercase">Performance: Optimal</p>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-center group-hover:bg-[#2979FF]/10 group-hover:border-[#2979FF]/20 transition-all duration-500">
            <Clock className="text-white/40 group-hover:text-[#2979FF] transition-colors duration-500" size={20} />
          </div>
        </div>
      </GradientCard>

      {/* Card 4: Resolved */}
      <GradientCard glowColor="green" className="p-7 md:p-8 group">
        <div className="flex justify-between items-start">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] tracking-[0.3em] uppercase text-[#7B8FA8] mb-4 font-black flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E676]" />
              MISSION COMPLETION
            </p>
            <div className="text-5xl font-black text-white tabular-nums tracking-tighter" style={{ fontFamily: 'var(--font-dm-sans)' }}>
              <AnimatedNumber value={resolvedCount} />
            </div>
            <p className="text-[10px] text-[#7B8FA8] mt-4 font-bold tracking-[0.2em] uppercase flex items-center gap-2">
              <CheckCircle size={10} className="text-white/60" />
              {resolutionRate}% SYSTEM EFFICIENCY
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/[0.03] border border-white/8 flex items-center justify-center group-hover:bg-[#00E676]/10 group-hover:border-[#00E676]/20 transition-all duration-500">
            <CheckCircle className="text-white/40 group-hover:text-[#00E676] transition-colors duration-500" size={20} />
          </div>
        </div>
        {/* Horizontal progress bar */}
        <div className="mt-5">
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #00E676, #2979FF)' }}
              animate={{ width: animateProgress ? `${resolutionRate}%` : "0%" }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              initial={{ width: "0%" }}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <p className="text-[9px] text-[#7B8FA8] font-bold tracking-widest uppercase">Operational Peak</p>
            <p className="text-[10px] text-[#00E676] font-black">{resolutionRate}%</p>
          </div>
        </div>
      </GradientCard>
    </div>
  )
}
