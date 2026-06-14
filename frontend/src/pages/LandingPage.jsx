import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Menu,
  X,
  Search,
  LogIn,
  Play,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  Calendar,
  Brain,
  Phone,
  MapPin,
  Zap,
  Shield,
  Users,
  Radio,
  AlertCircle,
  CheckCircle,
  ArrowRight,
} from 'lucide-react'
import { TechStackMarquee } from '../components/shared/TechStackMarquee'
import { motion } from 'framer-motion'
import { GlowCard } from '../components/ui/spotlight-card'

export default function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Hardware', href: '#hardware' },
    { label: 'Contact', href: '#contact' },
  ]

  const staggerDelays = {
    logo: 0,
    nav: [100, 150, 200, 250, 300],
    search: 350,
    user: 400,
    metadata: 300,
    title: 400,
    description: 500,
    watchNow: 600,
    learnMore: 700,
    previous: 800,
    next: 900,
  }

  const agents = [
    {
      title: 'Perception Agent',
      description: 'Extracts distress score (0-100), critical keywords, emotion (panic, fear), and spoken language (Hindi, English, Hinglish, Kannada)',
      icon: Brain,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Context Agent',
      description: 'Uses LLM to extract exact locations mentioned in transcript, then geocodes to precise latitude/longitude coordinates via OSM Nominatim API',
      icon: MapPin,
      color: 'from-green-500 to-green-600',
    },
    {
      title: 'Reasoning Agent',
      description: 'Determines priority level (CRITICAL, HIGH, MEDIUM, LOW) and generates dynamic conversation scripts in caller\'s vernacular language',
      icon: Zap,
      color: 'from-yellow-500 to-yellow-600',
    },
    {
      title: 'Orchestrator Agent',
      description: 'Entry point that runs Agents 1 & 2 concurrently, applies Confidence-Gated Logic (Green/Yellow/Red Gate), and manages autonomous dispatch',
      icon: Radio,
      color: 'from-purple-500 to-purple-600',
    },
  ]

  const flowSteps = [
    {
      number: '1',
      title: 'Call Initiation',
      description: 'Caller dials the emergency helpline. Twilio POSTs to webhook. Pre-cached greeting plays instantly.',
    },
    {
      number: '2',
      title: 'Speech Capture',
      description: 'Twilio\'s Gather verb captures speech and transcribes. Transcript POSTs to process-speech endpoint.',
    },
    {
      number: '3',
      title: 'Agent Processing',
      description: 'The 4-Agent Brain analyzes distress, location, priority, and generates vernacular response.',
    },
    {
      number: '4',
      title: 'Response & Dispatch',
      description: 'Twilio speaks response back to caller. Case data broadcasts to frontend dashboard over WebSockets.',
    },
  ]

  return (
    <div className="w-full bg-black overflow-x-hidden">
      {/* ============ HERO SECTION ============ */}
      <section className="relative w-full min-h-screen overflow-hidden">
        {/* Background Video - Extended */}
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

        {/* Animated Gradient Overlay - Extended Through Page */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black z-[1]" />

        {/* Dynamic Light Beam Effects */}
        <div className="absolute inset-0 z-[2]">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl opacity-20 animate-pulse" />
          <div className="absolute top-32 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl opacity-10" />
        </div>

        {/* Bottom Blur Overlay */}
        <div
          className="fixed inset-0 z-[3] pointer-events-none"
          style={{
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            maskImage: 'linear-gradient(to top, black 0%, transparent 45%)',
            WebkitMaskImage: 'linear-gradient(to top, black 0%, transparent 45%)',
          }}
        />

        {/* Navbar */}
        <nav className="relative z-50 flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 md:py-6">
          {/* Logo - Hidden */}
          <div className="w-16" />

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link, index) => (
              <a
                key={link.label}
                href={link.href}
                className="animate-blur-fade-up text-sm hover:text-gray-300 transition-colors text-white"
                style={{
                  animationDelay: `${staggerDelays.nav[index]}ms`,
                }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Agent Login Button */}
            <button
              onClick={() => navigate('/login')}
              className="animate-blur-fade-up hidden sm:flex items-center gap-2 px-4 md:px-6 py-2 rounded-full liquid-glass text-white text-sm hover:opacity-75 transition-opacity"
              style={{ animationDelay: `${staggerDelays.search}ms` }}
            >
              <LogIn size={18} />
              <span className="hidden md:inline">Agent Login</span>
            </button>

            {/* Hamburger Menu */}
            <button
              className="animate-blur-fade-up lg:hidden w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-white hover:opacity-75 transition-opacity"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{ animationDelay: `${staggerDelays.search}ms` }}
            >
              {isMenuOpen ? (
                <X
                  size={20}
                  className="transition-transform duration-500 ease-out"
                />
              ) : (
                <Menu
                  size={20}
                  className="transition-transform duration-500 ease-out"
                />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div
          className={`absolute top-[72px] left-0 right-0 z-40 lg:hidden bg-gray-900/95 backdrop-blur-lg border-t border-b border-gray-800 shadow-2xl overflow-hidden transition-all duration-500 ease-out ${
            isMenuOpen
              ? 'translate-y-0 opacity-100'
              : '-translate-y-4 opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex flex-col px-4 py-4">
            {navLinks.map((link, index) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="py-3 px-3 rounded-lg hover:bg-gray-800/50 text-white text-sm transition-colors"
                style={{
                  transform: isMenuOpen
                    ? 'translateX(0)'
                    : 'translateX(-20px)',
                  opacity: isMenuOpen ? 1 : 0,
                  transition: `all 0.5s ease-out ${index * 50}ms`,
                }}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Mobile Agent Login */}
          <div className="flex flex-col gap-2 px-4 py-3 border-t border-gray-800">
            <button 
              onClick={() => navigate('/login')}
              className="w-full py-2 px-3 rounded-lg liquid-glass text-white text-sm hover:opacity-75 transition-opacity flex items-center gap-2 justify-center"
            >
              <LogIn size={18} />
              Agent Login
            </button>
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex-1 flex flex-col justify-between px-4 sm:px-6 md:px-12 pb-8 md:pb-16 min-h-screen">
          <div className="flex-1 flex flex-col justify-center items-center">
            {/* Center Content */}
            <div className="flex-1 flex flex-col justify-center items-center w-full max-w-4xl mx-auto text-center">
              {/* Title */}
              <h1
                className="text-5xl sm:text-6xl md:text-7xl lg:text-9xl font-black text-white mb-6 md:mb-8 animate-blur-fade-up tracking-tight leading-tight hero-title"
                style={{
                  fontFamily: 'var(--font-dm-sans)',
                  letterSpacing: '-0.03em',
                  animationDelay: `${staggerDelays.title}ms`,
                  textShadow: '0 4px 30px rgba(0, 0, 0, 0.6)',
                }}
              >
                Raksha AI
              </h1>

              {/* Description */}
              <p
                className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 md:mb-12 animate-blur-fade-up leading-relaxed"
                style={{ animationDelay: `${staggerDelays.description}ms` }}
              >
                Autonomous, AI-powered emergency dispatch system for India. Real-time speech processing in multiple Indian languages, intelligent urgency detection, and autonomous dispatch management.
              </p>
            </div>
          </div>

          {/* Scroll Down Indicator */}
          <div className="flex flex-col items-center gap-4">
            <p className="text-xs md:text-sm text-gray-400 uppercase tracking-[0.15em] font-medium">Scroll to explore</p>
            <div className="flex flex-col items-center gap-3">
              {/* Animated mouse scroll icon */}
              <div className="w-6 h-10 border-2 border-gray-400 rounded-full flex items-start justify-center p-2 animate-pulse">
                <div className="w-1 h-2 bg-gradient-to-b from-red-500 to-transparent rounded-full animate-bounce" style={{ animationDuration: '1.5s' }} />
              </div>
              {/* Animated arrow icon */}
              <svg 
                className="w-5 h-5 text-white animate-bounce" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
                style={{ animationDuration: '2s', animationDelay: '0.2s' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* ============ TECH STACK MARQUEE ============ */}
      <TechStackMarquee />

      {/* ============ 4-AGENT BRAIN SECTION ============ */}
      <section id="features" className="relative z-20 px-4 sm:px-6 md:px-12 py-20 md:py-32 bg-black overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-16 md:mb-20 text-center"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4" style={{ fontFamily: 'var(--font-dm-sans)', letterSpacing: '-0.02em' }}>
              The 4-Agent Brain
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              Multi-agent orchestration pipeline that transforms incoming emergency calls into intelligent, autonomous responses across India.
            </p>
          </motion.div>

          {/* Agents Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            {agents.map((agent, index) => {
              const Icon = agent.icon
              return (
                <GlowCard
                  key={index}
                  customSize={true}
                  glowColor="orange"
                  className="group liquid-glass transition-all duration-500 hover:bg-white/[0.04] hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-orange-500/10 !rounded-[28px] !p-7 md:!p-9 !grid-rows-none !block"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Subtle top highlight */}
                  <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                  {/* Icon */}
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center mb-6 group-hover:bg-orange-500/10 group-hover:border-orange-500/30 transition-all duration-500 relative z-10">
                    <Icon size={22} className="text-white/80 group-hover:text-orange-400 transition-colors duration-500" />
                  </div>

                  {/* Agent number tag */}
                  <div className="absolute top-7 right-7 md:top-9 md:right-9 z-10">
                    <span className="text-[10px] font-bold tracking-widest uppercase text-white/20 group-hover:text-orange-400/60 transition-colors duration-500">
                      Agent {index + 1}
                    </span>
                  </div>

                  <h3 className="text-xl md:text-2xl font-bold text-white mb-3 tracking-tight relative z-10" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                    {agent.title}
                  </h3>
                  <p className="text-gray-400 text-sm md:text-base leading-relaxed relative z-10">
                    {agent.description}
                  </p>
                </GlowCard>
              )
            })}
          </div>

          {/* Confidence-Gated Logic */}
          <div className="mt-14 md:mt-20 relative rounded-[28px] p-8 md:p-12 liquid-glass">
            {/* Top highlight */}
            <div className="absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <h3 className="text-2xl md:text-3xl font-bold text-white mb-10 flex items-center gap-3 tracking-tight" style={{ fontFamily: 'var(--font-dm-sans)' }}>
              <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                <Shield size={20} className="text-white/80" />
              </div>
              Confidence-Gated Logic
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Green Gate */}
              <GlowCard customSize={true} glowColor="green" className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/10 transition-all duration-500 group/gate hover:-translate-y-1 hover:shadow-xl hover:shadow-green-500/5 !block">
                <div className="flex items-center gap-3 mb-3 relative z-10">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.4)]"></span>
                  <span className="text-sm font-bold text-white tracking-wide">{'>'} 0.90 — Green</span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed relative z-10">Auto-dispatch with high confidence. AI responds autonomously.</p>
              </GlowCard>
              {/* Yellow Gate */}
              <GlowCard customSize={true} glowColor="yellow" className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/10 transition-all duration-500 group/gate hover:-translate-y-1 hover:shadow-xl hover:shadow-yellow-500/5 !block">
                <div className="flex items-center gap-3 mb-3 relative z-10">
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.4)]"></span>
                  <span className="text-sm font-bold text-white tracking-wide">0.60 — 0.90 — Yellow</span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed relative z-10">Ask clarifying questions to improve confidence before dispatch.</p>
              </GlowCard>
              {/* Red Gate */}
              <GlowCard customSize={true} glowColor="red" className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] hover:border-white/10 transition-all duration-500 group/gate hover:-translate-y-1 hover:shadow-xl hover:shadow-red-500/5 !block">
                <div className="flex items-center gap-3 mb-3 relative z-10">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.4)]"></span>
                  <span className="text-sm font-bold text-white tracking-wide">{'<'} 0.60 — Red</span>
                </div>
                <p className="text-gray-400 text-sm leading-relaxed relative z-10">Immediate escalation to human supervisor for manual intervention.</p>
              </GlowCard>
            </div>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS SECTION ============ */}
      <section id="how-it-works" className="relative z-20 px-4 sm:px-6 md:px-12 py-20 md:py-32 bg-black overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-16 md:mb-20 text-center"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4" style={{ fontFamily: 'var(--font-dm-sans)', letterSpacing: '-0.02em' }}>
              The Live Telephony Flow
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              From the moment a call connects, Raksha AI orchestrates a seamless, real-time emergency response.
            </p>
          </motion.div>

          {/* Flow Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
            {flowSteps.map((step, index) => (
              <div key={index} className="relative">
                <GlowCard customSize={true} glowColor="blue" className="rounded-[28px] p-7 md:p-8 h-full flex flex-col liquid-glass transition-all duration-500 hover:bg-white/[0.04] hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-white/[0.03] !block">
                  {/* Top highlight */}
                  <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white font-bold text-sm mb-5 group-hover:bg-white/10 transition-colors duration-500 relative z-10">
                    {step.number}
                  </div>
                  <h3 className="text-lg md:text-xl font-bold text-white mb-2 tracking-tight relative z-10" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                    {step.title}
                  </h3>
                  <p className="text-gray-400 text-sm flex-grow leading-relaxed relative z-10">
                    {step.description}
                  </p>
                </GlowCard>
                {index < flowSteps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 md:-right-3 translate-x-1/2 -translate-y-1/2 z-10 w-8 h-8 items-center justify-center bg-black/50 rounded-full backdrop-blur-md border border-white/10 shadow-xl">
                    <ArrowRight size={16} className="text-white/50" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Additional Features */}
          <div className="mt-14 md:mt-20 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { icon: CheckCircle, title: 'Multilingual Support', desc: 'Processes speech in Hindi, English, Hinglish, and Kannada with vernacular response generation.' },
              { icon: MapPin, title: 'Precise Geolocation', desc: 'Real-time geocoding via OpenStreetMap Nominatim API across all of India with exact lat/long coordinates.' },
              { icon: Zap, title: 'Zero Latency Response', desc: 'Native Twilio integration with pre-cached audio ensures instant responses with 100% reliability.' },
            ].map((feat, i) => {
              const FeatIcon = feat.icon
              return (
                <GlowCard key={i} customSize={true} glowColor="purple" className="rounded-[28px] p-7 md:p-8 liquid-glass transition-all duration-500 hover:bg-white/[0.04] hover:-translate-y-1 hover:shadow-2xl hover:shadow-white/[0.02] !block">
                  <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                  <div className="flex items-center gap-3 mb-4 relative z-10">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                      <FeatIcon size={18} className="text-white/80" />
                    </div>
                    <h3 className="text-base font-bold text-white tracking-tight" style={{ fontFamily: 'var(--font-dm-sans)' }}>{feat.title}</h3>
                  </div>
                  <p className="text-gray-400 text-sm leading-relaxed relative z-10">{feat.desc}</p>
                </GlowCard>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ HARDWARE SECTION ============ */}
      <section id="hardware" className="relative z-20 px-4 sm:px-6 md:px-12 py-20 md:py-32 bg-black overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="mb-16 md:mb-20 text-center"
          >
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4" style={{ fontFamily: 'var(--font-dm-sans)', letterSpacing: '-0.02em' }}>
              Raksha Pendant: Emergency in Your Hand
            </h2>
            <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
              A discreet, wearable pendant device that triggers the emergency response pipeline instantly. Perfect for situations where immediate help is needed without phone access.
            </p>
          </motion.div>

          {/* Hardware Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Video Section */}
            <div className="rounded-xl overflow-hidden liquid-glass p-2">
              <video
                autoPlay
                muted
                loop
                className="w-full h-auto rounded-lg"
                poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect fill='%23000' width='1200' height='800'/%3E%3C/svg%3E"
              >
                <source src="/raksha-pendant.mp4" type="video/mp4" />
              </video>
            </div>

            {/* Features Section */}
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">Key Features</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-red-600/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <AlertCircle size={18} className="text-red-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">One-Button Emergency</h4>
                      <p className="text-gray-400 text-sm">Press the pendant to instantly trigger the emergency pipeline without speaking.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-600/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <MapPin size={18} className="text-green-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">Instant Location Tracking</h4>
                      <p className="text-gray-400 text-sm">GPS-enabled pendant automatically transmits your exact coordinates to dispatchers.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <Shield size={18} className="text-blue-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">Red Gate Escalation</h4>
                      <p className="text-gray-400 text-sm">Pendant signals bypass confidence gates and go directly to human supervisors.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-purple-600/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <Zap size={18} className="text-purple-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-semibold mb-1">Silent & Discreet</h4>
                      <p className="text-gray-400 text-sm">Wearable design allows activation even in unsafe environments without drawing attention.</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl liquid-glass p-6 border border-purple-600/20 bg-purple-600/5">
                <h4 className="text-lg font-bold text-purple-300 mb-3 flex items-center gap-2">
                  <Radio size={20} />
                  How It Works
                </h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  The pendant communicates securely with the Raksha AI backend. Upon activation, it immediately transmits your GPS coordinates and triggers the emergency response pipeline. Your location is plotted on the tactical dispatch map, and the case is escalated directly to human operators for fastest possible response—no AI filtering required.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section id="contact" className="relative z-20 px-4 sm:px-6 md:px-12 py-20 md:py-32 bg-black overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6" style={{ fontFamily: 'var(--font-dm-sans)', letterSpacing: '-0.02em' }}>
            Ready to Deploy Emergency Response
          </h2>
          <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Raksha AI is production-ready and designed for emergency services, NGOs, and government agencies across India.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-black rounded-full font-medium px-8 py-3 hover:bg-gray-200 transition-colors inline-flex items-center gap-2">
              <Users size={20} />
              Contact Our Team
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="rounded-full font-medium px-8 py-3 liquid-glass text-white hover:opacity-75 transition-opacity inline-flex items-center gap-2 justify-center"
            >
              <LogIn size={20} />
              Agent Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="relative z-20 px-4 sm:px-6 md:px-12 py-12 md:py-16 border-t border-gray-800 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-bold text-white mb-4">RAKSHA</h3>
              <p className="text-sm text-gray-400">Emergency response powered by AI across India.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#features" className="hover:text-white transition">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition">How It Works</a></li>
                <li><a href="#technology" className="hover:text-white transition">Technology</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#impact" className="hover:text-white transition">Impact</a></li>
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
            <p>&copy; 2026 Raksha AI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
