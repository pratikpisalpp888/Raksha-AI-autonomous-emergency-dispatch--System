import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { getCases } from '../services/api'
import Header from '../components/shared/Header'
import { AnimatedBackground } from '@/components/raksha/animated-background'

export default function ReportsPage() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true)
      const res = await getCases({ limit: 100 })
      setCases(res.items || [])
    } catch (err) {
      console.warn('Failed to fetch cases', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  // ⚡ Live update on new emergency
  useEffect(() => {
    const handleEmergency = (e) => {
      const newCase = e.detail;
      setCases(prev => {
        // Avoid duplicates if case_id matches
        if (prev.some(c => c.id === newCase.case_id)) return prev;
        
        // Map the websocket payload to match the API CaseResponse schema
        const mappedCase = {
          id: newCase.case_id || 'RK_LIVE',
          caller_phone: newCase.caller_phone || 'LIVE_CALL',
          emotion_level: newCase.emotion || 'unknown',
          intent_type: newCase.action_plan || 'analyzing',
          priority: newCase.priority || 'medium',
          status: newCase.status || 'new',
          created_at: newCase.timestamp || new Date().toISOString(),
          ai_summary: newCase.reasoning || 'Live processing...'
        };
        
        return [mappedCase, ...prev];
      })
    }
    window.addEventListener('raksha-emergency', handleEmergency)
    return () => window.removeEventListener('raksha-emergency', handleEmergency)
  }, [])

  return (
    <div className="min-h-screen bg-[#030810] text-[#F5F0FF] overflow-y-auto relative">
      <AnimatedBackground />
      <div className="relative z-10 min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 max-w-[1700px] mx-auto w-full p-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black text-white tracking-widest uppercase">Live Case Reports</h2>
              {loading && <span className="text-[#FF9933] text-sm animate-pulse">Loading Archive...</span>}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[10px] text-[#7B8FA8] uppercase tracking-widest">
                    <th className="p-3">Case ID / Time</th>
                    <th className="p-3">Caller</th>
                    <th className="p-3">Emotion</th>
                    <th className="p-3">Priority</th>
                    <th className="p-3">AI Summary</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {cases.map((c, i) => (
                    <motion.tr 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={c.id + i} 
                      className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="p-3">
                        <div className="font-mono text-[#FF9933] text-xs">{c.id}</div>
                        <div className="text-[10px] text-[#7B8FA8]">{new Date(c.created_at).toLocaleString()}</div>
                      </td>
                      <td className="p-3 font-mono text-xs">{c.caller_phone}</td>
                      <td className="p-3 uppercase text-[10px] font-bold">
                        <span className={`px-2 py-1 rounded-full border ${c.emotion_level === 'panic' ? 'border-[#FF2D55] text-[#FF2D55]' : 'border-white/20 text-white'}`}>
                          {c.emotion_level}
                        </span>
                      </td>
                      <td className="p-3 uppercase text-[10px] font-bold">
                         <span className={`px-2 py-1 rounded-full ${c.priority === 'critical' ? 'bg-[#FF2D55]/20 text-[#FF2D55]' : 'bg-white/5'}`}>
                          {c.priority}
                        </span>
                      </td>
                      <td className="p-3 max-w-[300px] truncate text-xs opacity-80" title={c.ai_summary}>
                        {c.ai_summary}
                      </td>
                      <td className="p-3 uppercase text-[10px] font-bold text-[#00E676]">{c.status}</td>
                    </motion.tr>
                  ))}
                  {cases.length === 0 && !loading && (
                    <tr><td colSpan={6} className="p-6 text-center text-[#7B8FA8]">No cases found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
