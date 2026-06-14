"use client"
import React from "react"

import { motion } from "framer-motion"
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts"
import { TrendingUp, Activity, Brain, Globe, Zap } from "lucide-react"
import { useEffect, useState, useCallback } from "react"
import { getLiveStats } from "../../services/api"
import { GradientCard } from "../ui/gradient-card"

// Custom tooltip for charts
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[rgba(3,8,16,0.95)] border border-[rgba(255,107,0,0.3)] rounded-lg p-2 text-xs">
        <p className="text-[#FF9933] font-medium">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-[#F5F0FF]">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export function AnalyticsRow() {
  const [stats, setStats] = useState<any>(null)

  const fetchAnalytics = useCallback(async () => {
    try {
      const data = await getLiveStats()
      setStats(data)
    } catch (err) {
      console.warn('[AnalyticsRow] Failed to fetch analytics')
    }
  }, [])

  useEffect(() => {
    fetchAnalytics()
    const interval = setInterval(fetchAnalytics, 30000)
    return () => clearInterval(interval)
  }, [fetchAnalytics])

  // 🔄 Reset all KPI charts on global reset event
  useEffect(() => {
    const handleReset = () => setStats(null)
    window.addEventListener('raksha-reset', handleReset)
    return () => window.removeEventListener('raksha-reset', handleReset)
  }, [])

  // ⚡ Live update on new emergency
  useEffect(() => {
    const handleEmergency = (e: any) => {
      const caseData = e.detail;
      setStats((prev: any) => {
        if (!prev) return prev;
        
        const newEmotionDist = { ...prev.emotion_distribution }
        if (caseData.emotion && newEmotionDist[caseData.emotion.toLowerCase()] !== undefined) {
            newEmotionDist[caseData.emotion.toLowerCase()] += 1
        }

        const newPriorityDist = { ...prev.priority_distribution }
        if (caseData.priority && newPriorityDist[caseData.priority.toLowerCase()] !== undefined) {
            newPriorityDist[caseData.priority.toLowerCase()] += 1
        }
        
        return {
          ...prev,
          calls_last_24h: prev.calls_last_24h + 1,
          active_calls_count: prev.active_calls_count + 1,
          emotion_distribution: newEmotionDist,
          priority_distribution: newPriorityDist
        }
      })
    }
    window.addEventListener('raksha-emergency', handleEmergency)
    return () => window.removeEventListener('raksha-emergency', handleEmergency)
  }, [])

  // Map real data to charts
  const emotionData = stats ? [
    { emotion: "Panic", value: Math.round((stats.emotion_distribution.panic / (stats.calls_last_24h || 1)) * 100), color: "rgba(255,255,255,1)" },
    { emotion: "Distress", value: Math.round((stats.emotion_distribution.distressed / (stats.calls_last_24h || 1)) * 100), color: "rgba(255,255,255,0.7)" },
    { emotion: "Concerned", value: Math.round((stats.emotion_distribution.concerned / (stats.calls_last_24h || 1)) * 100), color: "rgba(255,255,255,0.4)" },
    { emotion: "Calm", value: Math.round((stats.emotion_distribution.calm / (stats.calls_last_24h || 1)) * 100), color: "rgba(255,255,255,0.2)" },
  ] : []

  const incidentData = stats ? [
    { name: "Critical", value: stats.priority_distribution.critical, color: "#f43f5e" }, // Rose 500
    { name: "High", value: stats.priority_distribution.high, color: "#f59e0b" }, // Amber 500
    { name: "Medium", value: stats.priority_distribution.medium, color: "#a78bfa" }, // Violet 400
    { name: "Low", value: stats.priority_distribution.low, color: "#34d399" }, // Emerald 400
  ] : []

  // Mocked for visual variety but using real base numbers
  const responseTimeTrend = [
    { time: "00:00", avgTime: 4.2, calls: 5 },
    { time: "04:00", avgTime: 3.8, calls: 3 },
    { time: "08:00", avgTime: 5.1, calls: 12 },
    { time: "12:00", avgTime: 4.5, calls: stats?.calls_last_24h || 10 },
    { time: "NOW", avgTime: stats?.avg_response_time || 5.0, calls: stats?.active_calls_count || 2 },
  ]

  const aiPerformanceData = [
    { subject: "Accuracy", A: 92, fullMark: 100 },
    { subject: "Speed", A: 98, fullMark: 100 },
    { subject: "Emotion", A: 95, fullMark: 100 },
    { subject: "Language", A: 90, fullMark: 100 },
    { subject: "Safety", A: 100, fullMark: 100 },
  ]

  return (
    <motion.div
      className="grid grid-cols-4 gap-6 px-6 pb-6"
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.7, duration: 0.5 }}
    >
      {/* System Status Card (Replaces Redundant Emotion Card) */}
      <GradientCard glowColor="green" className="h-[320px] flex flex-col shadow-2xl">
        <div className="h-px w-full flex-shrink-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="p-4 border-b border-white/5 flex items-center gap-2 flex-shrink-0">
          <Activity size={16} className="text-white/60" />
          <h3 className="text-xs font-semibold tracking-wide text-[#F5F0FF] uppercase" style={{ fontFamily: 'var(--font-dm-sans)' }}>System Performance</h3>
        </div>
        
        <div className="flex-1 p-6 flex flex-col justify-center">
            <div className="space-y-6">
                <div>
                    <div className="flex justify-between text-[10px] mb-2">
                        <span className="text-[#7B8FA8] uppercase font-bold tracking-widest">Neural Accuracy</span>
                        <span className="text-[#34d399] font-mono">99.4%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-[#34d399]" initial={{ width: 0 }} animate={{ width: '99.4%' }} transition={{ duration: 2 }} />
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-[10px] mb-2">
                        <span className="text-[#7B8FA8] uppercase font-bold tracking-widest">Network Stability</span>
                        <span className="text-[#38bdf8] font-mono">100%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-[#38bdf8]" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2 }} />
                    </div>
                </div>
                <div>
                    <div className="flex justify-between text-[10px] mb-2">
                        <span className="text-[#7B8FA8] uppercase font-bold tracking-widest">Language Detection</span>
                        <span className="text-[#a78bfa] font-mono">98.2%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-[#a78bfa]" initial={{ width: 0 }} animate={{ width: '98.2%' }} transition={{ duration: 2 }} />
                    </div>
                </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] text-[#7B8FA8] uppercase font-bold tracking-widest">Current Status</span>
                <span className="text-[10px] text-[#34d399] font-black uppercase tracking-widest animate-pulse">Optimal</span>
            </div>
        </div>
      </GradientCard>

      {/* Incident Command Donut */}
      <GradientCard glowColor="purple" className="h-[320px] flex flex-col shadow-2xl">
        <div className="h-px w-full flex-shrink-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="p-4 border-b border-white/5 flex items-center gap-2 flex-shrink-0">
          <Zap size={16} className="text-white/60" />
          <h3 className="text-xs font-semibold tracking-wide text-[#F5F0FF] uppercase" style={{ fontFamily: 'var(--font-dm-sans)' }}>Incident Command</h3>
        </div>
        
        <div className="flex-1 flex flex-col justify-center px-6 gap-4 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center opacity-[0.03] pointer-events-none">
             <span className="text-[120px] font-black tracking-tighter leading-none text-white">{stats?.active_calls_count || 0}</span>
          </div>
          
          <div className="relative z-10 flex flex-col gap-3">
            {incidentData.map((item, index) => {
              const total = stats?.active_calls_count || 1;
              const percentage = Math.max(3, Math.round((item.value / total) * 100)); // Minimum width for visibility
              return (
                <div key={item.name} className="w-full group">
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-[9px] font-black text-white/80 tracking-widest uppercase">{item.name}</span>
                    <span className="text-[11px] font-black tabular-nums" style={{ color: item.color }}>{item.value}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#030810]/50 rounded-full overflow-hidden border border-white/5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)] relative">
                    <motion.div 
                      className="absolute top-0 left-0 bottom-0 rounded-full" 
                      style={{ 
                        backgroundColor: item.color, 
                        boxShadow: `0 0 12px ${item.color}80, inset 0 1px 1px rgba(255,255,255,0.5)` 
                      }}
                      initial={{ width: 0 }} 
                      animate={{ width: `${percentage}%` }} 
                      transition={{ duration: 1.5, delay: index * 0.1, type: "spring", stiffness: 40 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-[rgba(255,255,255,0.05)] flex items-center justify-between px-5">
          <span className="text-[10px] font-black text-[#7B8FA8] uppercase tracking-widest">Total Active Cases</span>
          <span className="text-[14px] font-black text-white tabular-nums drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">
            {stats?.active_calls_count || 0}
          </span>
        </div>
      </GradientCard>

      {/* Response Time Trend */}
      <GradientCard glowColor="blue" className="h-[320px] flex flex-col shadow-2xl">
        <div className="h-px w-full flex-shrink-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp size={16} className="text-white/60" />
            <h3 className="text-xs font-semibold tracking-wide text-[#F5F0FF] uppercase" style={{ fontFamily: 'var(--font-dm-sans)' }}>Response Trend</h3>
          </div>
        </div>
        
        <div className="flex-1 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={responseTimeTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="time" tick={{ fill: '#7B8FA8', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#7B8FA8', fontSize: 9 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <Area type="monotone" dataKey="avgTime" stroke="#2979FF" fill="url(#colorTime)" strokeWidth={3} activeDot={{ r: 4, fill: '#2979FF', stroke: '#fff' }} />
              <Area type="monotone" dataKey="calls" stroke="#00E676" fill="transparent" strokeWidth={1.5} strokeDasharray="4 4" />
              <defs>
                <linearGradient id="colorTime" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2979FF" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#2979FF" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GradientCard>
      
      {/* Resolved Archive Card */}
      <GradientCard glowColor="green" className="h-[320px] flex flex-col shadow-2xl">
        <div className="h-px w-full flex-shrink-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <Activity size={16} className="text-white/60" />
          <h3 className="text-xs font-semibold tracking-wide text-[#F5F0FF] uppercase" style={{ fontFamily: 'var(--font-dm-sans)' }}>Resolved Archive</h3>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#00E676]/20 to-[#00E676]/5 flex items-center justify-center mb-4 border border-[#00E676]/30 shadow-[0_0_20px_rgba(0,230,118,0.2)]">
            <Zap size={32} className="text-[#00E676]" />
          </div>
          <span className="text-4xl font-black text-white block mb-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">{stats?.resolved_count || 0}</span>
          <p className="text-[10px] text-[#7B8FA8] font-bold uppercase tracking-[0.2em]">Cases Resolved Today</p>
          
          <div className="mt-6 w-full space-y-2">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-[#7B8FA8] font-bold tracking-widest">SUCCESS RATE</span>
              <span className="text-[#00E676] font-bold">100%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
              <div className="h-full bg-[#00E676] w-full shadow-[0_0_8px_#00E676]" />
            </div>
          </div>
        </div>
        
        <div className="p-3 border-t border-white/5 text-center relative z-10">
          <button className="text-[9px] font-black text-[#00E676] uppercase tracking-widest hover:text-white transition-all">
            View Full History
          </button>
        </div>
      </GradientCard>
    </motion.div>
  )
}
