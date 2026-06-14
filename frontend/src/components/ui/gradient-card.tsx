'use client'
import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

interface GradientCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: 'orange' | 'green' | 'blue' | 'purple' | 'red';
  style?: React.CSSProperties;
}

const glowPalette = {
  orange: {
    outer:  "radial-gradient(ellipse at bottom right, rgba(255,107,0,0.5) -10%, transparent 65%), radial-gradient(ellipse at bottom left, rgba(255,153,51,0.4) -10%, transparent 65%)",
    center: "radial-gradient(circle at bottom center, rgba(255,90,0,0.45) -20%, transparent 55%)",
    border: "rgba(255,153,51,0.9)",
    shadow: "rgba(255,107,0,0.3)",
    box:    "rgba(255,90,0,0.1)",
  },
  green: {
    outer:  "radial-gradient(ellipse at bottom right, rgba(0,230,118,0.5) -10%, transparent 65%), radial-gradient(ellipse at bottom left, rgba(41,121,255,0.4) -10%, transparent 65%)",
    center: "radial-gradient(circle at bottom center, rgba(0,200,100,0.45) -20%, transparent 55%)",
    border: "rgba(0,230,118,0.9)",
    shadow: "rgba(0,230,118,0.2)",
    box:    "rgba(0,230,118,0.06)",
  },
  blue: {
    outer:  "radial-gradient(ellipse at bottom right, rgba(41,121,255,0.5) -10%, transparent 65%), radial-gradient(ellipse at bottom left, rgba(56,189,248,0.4) -10%, transparent 65%)",
    center: "radial-gradient(circle at bottom center, rgba(79,70,229,0.5) -20%, transparent 55%)",
    border: "rgba(56,189,248,0.9)",
    shadow: "rgba(41,121,255,0.25)",
    box:    "rgba(41,121,255,0.07)",
  },
  purple: {
    outer:  "radial-gradient(ellipse at bottom right, rgba(172,92,255,0.6) -10%, transparent 65%), radial-gradient(ellipse at bottom left, rgba(56,189,248,0.5) -10%, transparent 65%)",
    center: "radial-gradient(circle at bottom center, rgba(161,58,229,0.55) -20%, transparent 55%)",
    border: "rgba(172,92,255,0.9)",
    shadow: "rgba(172,92,255,0.3)",
    box:    "rgba(172,92,255,0.08)",
  },
  red: {
    outer:  "radial-gradient(ellipse at bottom right, rgba(255,45,85,0.5) -10%, transparent 65%), radial-gradient(ellipse at bottom left, rgba(255,107,43,0.4) -10%, transparent 65%)",
    center: "radial-gradient(circle at bottom center, rgba(255,45,85,0.45) -20%, transparent 55%)",
    border: "rgba(255,45,85,0.9)",
    shadow: "rgba(255,45,85,0.25)",
    box:    "rgba(255,45,85,0.07)",
  },
};

export const GradientCard = ({
  children,
  className = "",
  glowColor = "orange",
  style = {},
}: GradientCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const palette = glowPalette[glowColor];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / rect.height) * 6;
    const rotateY = (x / rect.width) * 6;
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={cardRef}
      className={`relative rounded-[28px] overflow-hidden cursor-default ${className}`}
      style={{
        transformStyle: "preserve-3d",
        backgroundColor: "#080c14",
        ...style,
      }}
      animate={{
        y: isHovered ? -6 : 0,
        rotateX: rotation.x,
        rotateY: rotation.y,
        boxShadow: isHovered
          ? `0 30px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.07), 0 -4px 40px ${palette.box}`
          : `0 10px 30px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.04)`,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      {/* Glass reflection overlay */}
      <motion.div
        className="absolute inset-0 pointer-events-none z-30"
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 40%, transparent 80%, rgba(255,255,255,0.03) 100%)",
        }}
        animate={{ opacity: isHovered ? 0.8 : 0.5 }}
        transition={{ duration: 0.3 }}
      />

      {/* Noise texture */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-overlay pointer-events-none z-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Bottom glow (outer) */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2/3 z-20 pointer-events-none"
        style={{ background: palette.outer, filter: "blur(36px)" }}
        animate={{ opacity: isHovered ? 0.85 : 0.65 }}
        transition={{ duration: 0.4 }}
      />

      {/* Bottom glow (center) */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-2/3 z-20 pointer-events-none"
        style={{ background: palette.center, filter: "blur(44px)" }}
        animate={{ opacity: isHovered ? 0.8 : 0.6, y: isHovered ? "10%" : "16%" }}
        transition={{ duration: 0.4 }}
      />

      {/* Bottom border shimmer */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[1.5px] z-25 pointer-events-none"
        style={{
          background: `linear-gradient(90deg, rgba(255,255,255,0.04) 0%, ${palette.border} 50%, rgba(255,255,255,0.04) 100%)`,
        }}
        animate={{
          boxShadow: isHovered
            ? `0 0 18px 4px ${palette.shadow}, 0 0 32px 6px ${palette.shadow}60`
            : `0 0 12px 3px ${palette.shadow}90, 0 0 24px 5px ${palette.shadow}50`,
          opacity: isHovered ? 1 : 0.85,
        }}
        transition={{ duration: 0.4 }}
      />

      {/* Left edge glow */}
      <motion.div
        className="absolute bottom-0 left-0 w-[1px] h-1/4 z-25 rounded-full pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(255,255,255,0.6) 0%, transparent 100%)",
        }}
        animate={{
          boxShadow: isHovered ? `0 0 16px 3px ${palette.shadow}` : `0 0 10px 2px ${palette.shadow}90`,
        }}
        transition={{ duration: 0.4 }}
      />

      {/* Right edge glow */}
      <motion.div
        className="absolute bottom-0 right-0 w-[1px] h-1/4 z-25 rounded-full pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(255,255,255,0.6) 0%, transparent 100%)",
        }}
        animate={{
          boxShadow: isHovered ? `0 0 16px 3px ${palette.shadow}` : `0 0 10px 2px ${palette.shadow}90`,
        }}
        transition={{ duration: 0.4 }}
      />

      {/* Top accent line */}
      <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent z-30 pointer-events-none" />

      {/* Content */}
      <div className="relative z-40 h-full w-full flex flex-col">
        {children}
      </div>
    </motion.div>
  );
};
