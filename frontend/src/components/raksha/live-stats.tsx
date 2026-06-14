"use client"

import { motion } from "framer-motion"
import { ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip } from "recharts"
import { CheckCircle, Shield, Mic } from "lucide-react"
import { useState, useEffect, useCallback, useRef } from "react"
import { getLiveStats } from "../../services/api"

export function LiveStats() {
  const [stats, setStats] = useState<any>(null)
  const [currentTranscript, setCurrentTranscript] = useState("Awaiting incoming signal...")
  const [currentTranslation, setCurrentTranslation] = useState("")
  const [displayedText, setDisplayedText] = useState("Awaiting incoming signal...")
  const [displayedTranslation, setDisplayedTranslation] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const fetchStats = useCallback(async () => {
    try {
      const data = await getLiveStats()
      setStats(data)
    } catch (err) {
      console.warn('[LiveStats] Failed to fetch live stats')
    }
  }, [])

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 10000)
    return () => clearInterval(interval)
  }, [fetchStats])

  useEffect(() => {
    const handleReset = () => {
      setCurrentTranscript("Awaiting incoming signal...")
      setCurrentTranslation("")
      setDisplayedText("Awaiting incoming signal...")
      setDisplayedTranslation("")
      setIsTyping(false)
      setStats(null)
    }
    window.addEventListener('raksha-reset', handleReset)
    return () => window.removeEventListener('raksha-reset', handleReset)
  }, [])

  useEffect(() => {
    if (!isTyping) return;
    let i = 0;
    let j = 0;
    setDisplayedText("");
    setDisplayedTranslation("");

    const interval = setInterval(() => {
      if (i < currentTranscript.length) {
        setDisplayedText(currentTranscript.slice(0, i + 1));
        i++;
      } else if (j < currentTranslation.length) {
        setDisplayedTranslation(currentTranslation.slice(0, j + 1));
        j++;
      } else {
        clearInterval(interval);
      }
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 25);

    return () => clearInterval(interval);
  }, [currentTranscript, currentTranslation, isTyping]);

  useEffect(() => {
    const handleTranscript = (e: any) => {
      const text = e.detail?.transcript
      const trans = e.detail?.translation
      if (text) {
        setIsTyping(true)
        setCurrentTranscript(text)
        setCurrentTranslation(trans || "")
        setTimeout(() => setIsTyping(false), 10000)
      }
    }
    window.addEventListener('raksha-emergency', handleTranscript)
    return () => window.removeEventListener('raksha-emergency', handleTranscript)
  }, [])

  const emotionData = stats ? [
    { name: "Panic", value: stats.emotion_distribution.panic, color: "#FF2D55" },
    { name: "Distressed", value: stats.emotion_distribution.distressed, color: "#FF6B2B" },
    { name: "Concerned", value: stats.emotion_distribution.concerned, color: "#FFD60A" },
    { name: "Calm", value: stats.emotion_distribution.calm, color: "#00E676" },
  ] : []

  return (
    <div className="grid grid-cols-3 gap-5 px-6 mb-5" style={{ perspective: '1000px' }}>

      {/* 1. Impact Analytics */}
      <motion.div
        className="liquid-glass p-5 flex flex-col rounded-[24px] relative overflow-hidden cursor-default"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        whileHover={{
          y: -6,
          rotateX: 2,
          rotateY: -2,
          boxShadow: "0 24px 60px rgba(0,230,118,0.08), 0 8px 24px rgba(0,0,0,0.4)",
          transition: { duration: 0.3, ease: "easeOut" }
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00E676]/40 to-transparent" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-[#00E676]/10 border border-[#00E676]/20 flex items-center justify-center">
              <CheckCircle size={16} className="text-[#00E676]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest" style={{ fontFamily: 'var(--font-dm-sans)' }}>Impact Analytics</h4>
              <p className="text-[10px] text-white/30 mt-0.5">Social safety metrics</p>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center space-y-4 px-1">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[9px] text-white/40 font-bold uppercase tracking-[0.2em] mb-1">Lives Secured</p>
              <h5 className="text-3xl font-black text-white" style={{ fontFamily: 'var(--font-dm-sans)' }}>{stats?.resolved_count || 0}</h5>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-white/40 font-bold uppercase tracking-[0.2em] mb-1">Time Saved</p>
              <h5 className="text-3xl font-black text-[#00E676]" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                {((stats?.resolved_count || 0) * 12.5).toFixed(0)}
                <span className="text-xs ml-1 font-semibold text-white/40">MIN</span>
              </h5>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[9px] font-bold text-white/40 uppercase tracking-widest">
              <span>Resolution Rate</span>
              <span className="text-[#00E676]">99.2%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #00E676, #2979FF)" }}
                initial={{ width: 0 }}
                animate={{ width: '99.2%' }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.8 }}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. Emotion Analysis */}
      <motion.div
        className="liquid-glass p-5 flex flex-col rounded-[24px] relative overflow-hidden cursor-default"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        whileHover={{
          y: -6,
          rotateX: 2,
          rotateY: 2,
          boxShadow: "0 24px 60px rgba(41,121,255,0.08), 0 8px 24px rgba(0,0,0,0.4)",
          transition: { duration: 0.3, ease: "easeOut" }
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-[10px] bg-white/5 border border-white/10 flex items-center justify-center">
            <Shield size={16} className="text-white/60" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest" style={{ fontFamily: 'var(--font-dm-sans)' }}>Emotion Analysis</h4>
            <p className="text-[10px] text-white/30 mt-0.5">Last 24h distribution</p>
          </div>
        </div>

        <div className="flex-1 w-full">
          {emotionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={emotionData} layout="vertical" barSize={12} margin={{ left: 0, right: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={60} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: 700 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {emotionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[100px] text-white/20 text-xs">No data yet</div>
          )}
        </div>
      </motion.div>

      {/* 3. Neural Transcript */}
      <motion.div
        className="liquid-glass p-5 flex flex-col rounded-[24px] relative overflow-hidden cursor-default"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
        whileHover={{
          y: -6,
          rotateX: 2,
          rotateY: -1,
          boxShadow: "0 24px 60px rgba(255,153,51,0.08), 0 8px 24px rgba(0,0,0,0.4)",
          transition: { duration: 0.3, ease: "easeOut" }
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#FF9933]/30 to-transparent" />

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center border transition-all duration-500 ${isTyping ? 'bg-[#FF9933]/15 border-[#FF9933]/30' : 'bg-white/5 border-white/10'}`}>
              <Mic size={16} className={`transition-colors duration-500 ${isTyping ? 'text-[#FF9933] animate-pulse' : 'text-white/40'}`} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest" style={{ fontFamily: 'var(--font-dm-sans)' }}>Neural Transcript</h4>
              <p className="text-[10px] text-white/30 mt-0.5">Live AI processing feed</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-white/[0.03] border border-white/5">
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isTyping ? 'bg-[#00E676]' : 'bg-[#FF9933]'}`} />
            <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.15em]">{isTyping ? 'Live' : 'Standby'}</span>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 bg-black/20 rounded-[14px] p-4 border border-white/5 overflow-y-auto max-h-[120px] custom-scrollbar"
        >
          <div className="space-y-2">
            <p className="text-[14px] font-semibold text-white/90 leading-relaxed tracking-tight italic" style={{ fontFamily: 'var(--font-dm-sans)' }}>
              <span className="text-[#FF9933] mr-2 font-black not-italic">&gt;&gt;&gt;</span>
              {displayedText}
              {isTyping && displayedTranslation === "" && <span className="inline-block w-1.5 h-4 bg-[#FF9933] ml-1 animate-pulse rounded-sm" />}
            </p>

            {displayedTranslation && (
              <div className="text-[11px] font-bold text-[#00E676]/80 leading-relaxed border-l-2 border-[#00E676]/30 pl-3 py-1 bg-[#00E676]/5 rounded-r-lg">
                <span className="text-[9px] opacity-50 block mb-0.5 uppercase tracking-widest">Translation</span>
                {displayedTranslation}
                {isTyping && <span className="inline-block w-1.5 h-3 bg-[#00E676] ml-1 animate-pulse rounded-sm" />}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
          <span className="text-[9px] text-white/30 font-bold uppercase tracking-widest">Processing Signal</span>
          <span className="text-[9px] text-[#FF9933]/60 font-black uppercase tracking-widest">Raksha AI v4.0</span>
        </div>
      </motion.div>
    </div>
  )
}
