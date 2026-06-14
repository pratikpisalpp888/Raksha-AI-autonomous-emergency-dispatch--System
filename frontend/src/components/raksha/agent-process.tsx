"use client"
import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Brain, Radio, Zap, Shield } from "lucide-react"
import { useEffect, useState } from "react"

export function AgentProcess() {
  const [activeCase, setActiveCase] = useState(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const handleEmergency = (e: any) => {
      setActiveCase(e.detail)
      setStep(1)
      setTimeout(() => setStep(2), 500)
      setTimeout(() => setStep(3), 1000)
      setTimeout(() => setStep(4), 1500)
      // Clear after 15 seconds
      setTimeout(() => {
        setStep(0)
        setActiveCase(null)
      }, 15000)
    }
    window.addEventListener('raksha-emergency', handleEmergency)
    return () => window.removeEventListener('raksha-emergency', handleEmergency)
  }, [])

  const agents = [
    {
      id: 1,
      title: "Speech Perception",
      icon: <Radio size={16} />,
      color: "text-white/80",
      bg: "bg-white/[0.04]",
      border: "border-white/10",
      data: activeCase ? `Audio processing...` : "Waiting for stream..."
    },
    {
      id: 2,
      title: "Context Analysis",
      icon: <Brain size={16} />,
      color: "text-white/80",
      bg: "bg-white/[0.04]",
      border: "border-white/10",
      data: activeCase ? `Intent: ${activeCase.intent_type?.toUpperCase()}` : "Awaiting context..."
    },
    {
      id: 3,
      title: "Tactical Response",
      icon: <Zap size={16} />,
      color: "text-white/80",
      bg: "bg-white/[0.04]",
      border: "border-white/10",
      data: activeCase ? `Priority: ${activeCase.priority?.toUpperCase()}` : "Pending tactical..."
    },
    {
      id: 4,
      title: "Dispatch Protocol",
      icon: <Shield size={16} />,
      color: "text-white/80",
      bg: "bg-white/[0.04]",
      border: "border-white/10",
      data: activeCase ? `Gate: ${activeCase.gate?.toUpperCase()}` : "Standby..."
    }
  ]

  return (
    <motion.div
      className="liquid-glass h-[520px] flex flex-col relative rounded-[28px] overflow-hidden shadow-2xl"
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
    >
      <div className="p-5 border-b border-white/10 bg-gradient-to-r from-white/[0.03] to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" />
          <div>
            <h3 className="text-xs font-black tracking-widest text-white uppercase mb-1" style={{ fontFamily: 'var(--font-dm-sans)' }}>
               4-AGENT BRAIN PROCESS
            </h3>
            <p className="text-[8px] text-[#7B8FA8] font-bold tracking-[0.2em] uppercase opacity-60">Live LLM Pipeline Execution</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 flex flex-col justify-center space-y-4">
        {agents.map((agent, i) => (
          <div key={agent.id} className="relative">
            {/* Connecting Line */}
            {i !== agents.length - 1 && (
              <div className={`absolute left-5 top-10 bottom-[-16px] w-[2px] ${step > agent.id ? agent.color.replace('text-', 'bg-') : 'bg-white/5'} transition-colors duration-500`} />
            )}
            
            <motion.div 
              className={`relative z-10 flex items-center gap-4 p-4 rounded-2xl border ${step >= agent.id ? agent.bg + ' ' + agent.border : 'bg-white/[0.02] border-white/5'} transition-all duration-500`}
              animate={{
                scale: step === agent.id ? 1.02 : 1,
                opacity: step >= agent.id ? 1 : 0.4
              }}
            >
              <div className={`p-3 rounded-xl border ${step >= agent.id ? agent.color + ' border-current/30' : 'text-[#7B8FA8] border-white/10 bg-black/50'}`}>
                {agent.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 ${step >= agent.id ? 'text-white' : 'text-[#7B8FA8]'}`}>
                  {agent.title}
                </h4>
                <p className={`text-xs font-mono truncate ${step >= agent.id ? agent.color : 'text-[#7B8FA8]/50'}`} title={agent.data}>
                  {agent.data}
                </p>
              </div>
              
              {step === agent.id && (
                <motion.div className="ml-auto flex items-center gap-2" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity }}>
                   <div className={`w-1.5 h-1.5 rounded-full bg-white/60`} />
                   <span className={`text-[8px] font-black uppercase tracking-widest text-white/60`}>Processing</span>
                </motion.div>
              )}
            </motion.div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
