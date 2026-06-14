import React from 'react';

export function TechStackMarquee() {
  const TechStack = [
    { 
      name: "Python", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="python-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#3776AB', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#FFD43B', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <path d="M50 10C27.9 10 20 20.5 20 35v15c0 12.5 5 20 20 20h10v10c0 5 2.5 7.5 5 7.5h15v-7.5c0-2.5 2.5-5 5-5h7.5V50h-7.5c-2.5 0-5-2.5-5-5V35c0-14.5-7.9-25-20-25z" fill="url(#python-grad)" />
        </svg>
      ) 
    },
    { 
      name: "FastAPI", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 80L50 20L80 80M30 60L50 20L70 60M35 75L50 35L65 75" stroke="#009688" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      ) 
    },
    { 
      name: "Gemini", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="35" cy="35" r="20" fill="#4285F4"/>
          <circle cx="65" cy="35" r="20" fill="#EA4335"/>
          <circle cx="35" cy="65" r="20" fill="#FBBC04"/>
          <circle cx="65" cy="65" r="20" fill="#34A853"/>
        </svg>
      ) 
    },
    { 
      name: "WebSockets", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="30" r="12" fill="#FF6B6B"/>
          <circle cx="70" cy="30" r="12" fill="#FF6B6B"/>
          <circle cx="30" cy="70" r="12" fill="#4ECDC4"/>
          <circle cx="70" cy="70" r="12" fill="#4ECDC4"/>
          <line x1="30" y1="30" x2="70" y2="30" stroke="#95E1D3" strokeWidth="2"/>
          <line x1="30" y1="70" x2="70" y2="70" stroke="#95E1D3" strokeWidth="2"/>
          <line x1="30" y1="30" x2="30" y2="70" stroke="#95E1D3" strokeWidth="2"/>
          <line x1="70" y1="30" x2="70" y2="70" stroke="#95E1D3" strokeWidth="2"/>
        </svg>
      ) 
    },
    { 
      name: "Twilio", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="20" height="20" fill="#F22F46" rx="2"/>
          <rect x="45" y="20" width="20" height="20" fill="#F22F46" rx="2"/>
          <rect x="20" y="45" width="20" height="20" fill="#F22F46" rx="2"/>
          <rect x="45" y="45" width="20" height="20" fill="#F22F46" rx="2"/>
          <rect x="70" y="20" width="10" height="45" fill="#F22F46" rx="2"/>
        </svg>
      ) 
    },
    { 
      name: "React", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="50" cy="50" r="12" fill="#61DAFB"/>
          <ellipse cx="50" cy="50" rx="30" ry="10" fill="none" stroke="#61DAFB" strokeWidth="2" transform="rotate(0 50 50)"/>
          <ellipse cx="50" cy="50" rx="30" ry="10" fill="none" stroke="#61DAFB" strokeWidth="2" transform="rotate(60 50 50)"/>
          <ellipse cx="50" cy="50" rx="30" ry="10" fill="none" stroke="#61DAFB" strokeWidth="2" transform="rotate(120 50 50)"/>
        </svg>
      ) 
    },
    { 
      name: "Vite", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 20L80 80M80 20L20 80M50 20V80M20 50H80" stroke="#BD34FE" strokeWidth="3" strokeLinecap="round"/>
        </svg>
      ) 
    },
    { 
      name: "Tailwind", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M30 60C30 45 40 35 50 35C65 35 70 45 70 55C70 70 60 80 50 80C40 80 30 75 30 60Z" fill="#38B2AC" opacity="0.8"/>
          <path d="M20 40C20 28 28 20 40 20C55 20 60 28 60 38C60 50 52 58 40 58C30 58 20 52 20 40Z" fill="#38B2AC"/>
        </svg>
      ) 
    },
    { 
      name: "PostgreSQL", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="50" cy="35" rx="25" ry="15" fill="#336791"/>
          <rect x="25" y="35" width="50" height="35" fill="#336791"/>
          <ellipse cx="50" cy="70" rx="25" ry="12" fill="#336791"/>
          <circle cx="35" cy="50" r="5" fill="white" opacity="0.5"/>
        </svg>
      ) 
    },
    { 
      name: "Leaflet", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 20C50 20 30 40 30 55C30 70 38.95 80 50 80C61.05 80 70 70 70 55C70 40 50 20 50 20Z" fill="#199900"/>
          <circle cx="50" cy="55" r="8" fill="white"/>
        </svg>
      ) 
    },
    { 
      name: "Framer", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="25" height="25" fill="#0099FF"/>
          <rect x="55" y="20" width="25" height="25" fill="#0099FF" opacity="0.6"/>
          <rect x="20" y="55" width="25" height="25" fill="#0099FF" opacity="0.6"/>
          <rect x="55" y="55" width="25" height="25" fill="#0099FF" opacity="0.3"/>
        </svg>
      ) 
    },
    { 
      name: "TypeScript", 
      svg: (
        <svg className="w-12 h-12 md:w-16 md:h-16" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="20" width="60" height="60" fill="#3178C6" rx="2"/>
          <text x="50" y="60" fontSize="40" fontWeight="bold" fill="white" textAnchor="middle">T</text>
        </svg>
      ) 
    },
  ]

  return (
    <section className="relative w-full bg-black overflow-hidden py-12 md:py-16 border-y border-gray-900/50">
      {/* Gradient fade on left */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-black via-black to-transparent z-10 pointer-events-none" />
      
      {/* Gradient fade on right */}
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-black via-black to-transparent z-10 pointer-events-none" />

      {/* Marquee container */}
      <div className="flex overflow-hidden">
        <div 
          className="flex gap-20 md:gap-28"
          style={{
            animation: 'scroll-left 100s linear infinite',
            width: 'fit-content',
          }}
        >
          {[...TechStack, ...TechStack, ...TechStack, ...TechStack].map((tech, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-4 px-2 flex-shrink-0 hover:opacity-100 opacity-80 transition-opacity"
            >
              <div className="flex items-center justify-center">{tech.svg}</div>
              <span className="text-xs md:text-sm text-gray-300 font-medium whitespace-nowrap">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
