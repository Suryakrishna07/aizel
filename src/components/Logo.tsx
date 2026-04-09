import React from 'react';
import { motion } from 'motion/react';

interface LogoProps {
  className?: string;
  size?: number;
}

export function Logo({ className, size = 40 }: LogoProps) {
  return (
    <div className={className} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_0_15px_rgba(234,88,12,0.4)]"
      >
        <defs>
          <linearGradient id="logo-gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
          <linearGradient id="logo-gradient-accent" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FB923C" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Hexagon Frame */}
        <motion.path
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          d="M50 5 L89 27.5 V72.5 L50 95 L11 72.5 V27.5 L50 5Z"
          stroke="url(#logo-gradient-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Central Abstract "A" / Spark */}
        <motion.path
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, duration: 1, ease: "backOut" }}
          d="M50 20 L75 75 H60 L50 50 L40 75 H25 L50 20Z"
          fill="url(#logo-gradient-primary)"
        />

        {/* Accent Facet */}
        <motion.path
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          d="M50 20 L65 55 L50 50 L35 55 L50 20Z"
          fill="url(#logo-gradient-accent)"
          style={{ mixBlendMode: 'overlay' }}
        />

        {/* Inner Core Spark */}
        <motion.circle
          initial={{ r: 0 }}
          animate={{ r: 4 }}
          transition={{ 
            delay: 1.5, 
            duration: 0.5, 
            repeat: Infinity, 
            repeatType: 'reverse' 
          }}
          cx="50"
          cy="45"
          fill="white"
          filter="url(#glow)"
        />
      </svg>
    </div>
  );
}
