import React from 'react';

interface LogoProps {
  className?: string;
}

export default function Logo({ className = 'w-48 h-48 md:w-64 md:h-64' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 400 400"
      className={`select-none transition-transform duration-300 hover:scale-105 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Modern Cyber Octopus Tech Logo"
    >
      <defs>
        {/* Neon Mint to Cyan to Cyber Blue Gradient */}
        <linearGradient id="cyberGrad" x1="60" y1="360" x2="340" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00F59B" />
          <stop offset="50%" stopColor="#00E1D9" />
          <stop offset="100%" stopColor="#0088FF" />
        </linearGradient>

        {/* Semi-transparent Glassmorphic Fill */}
        <linearGradient id="accentGrad" x1="100" y1="50" x2="300" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00F59B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#0088FF" stopOpacity="0.04" />
        </linearGradient>

        {/* Neon Glow Filter */}
        <filter id="neonGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Orbit / Radar Background Ring */}
      <circle
        cx="200"
        cy="200"
        r="145"
        stroke="url(#cyberGrad)"
        strokeWidth="1.5"
        strokeDasharray="5 9"
        opacity="0.3"
      />

      <g
        stroke="url(#cyberGrad)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#neonGlow)"
      >
        {/* Octopus Head (Mantle) with Tech Panel Fill */}
        <path
          d="M135 150 C135 85, 150 55, 200 55 C250 55, 265 85, 265 150 C265 185, 245 200, 200 205 C155 200, 135 185, 135 150 Z"
          fill="url(#accentGrad)"
        />

        {/* Cyber Mantle Inner Tech Lines */}
        <path d="M200 65 V110" strokeWidth="4" opacity="0.85" />
        <path d="M170 85 L182 105 V130" strokeWidth="3.5" opacity="0.75" />
        <path d="M230 85 L218 105 V130" strokeWidth="3.5" opacity="0.75" />

        {/* Angled Cybernetic Eyes / Visors */}
        <polygon points="160,158 190,172 168,185" fill="url(#cyberGrad)" strokeWidth="2.5" />
        <polygon points="240,158 210,172 232,185" fill="url(#cyberGrad)" strokeWidth="2.5" />

        {/* Front Core Tentacles (Center-Down) */}
        <path d="M190 205 Q175 260, 155 315 Q140 350, 165 355 Q185 360, 185 325" />
        <path d="M210 205 Q225 260, 245 315 Q260 350, 235 355 Q215 360, 215 325" />

        {/* Inner Sweeping Tentacles (Left and Right lower) */}
        <path d="M170 200 Q125 240, 120 290 Q115 330, 142 335 Q165 340, 160 300" />
        <path d="M230 200 Q275 240, 280 290 Q285 330, 258 335 Q235 340, 240 300" />

        {/* Mid-Outward Tentacles (Spreading) */}
        <path d="M142 185 Q90 215, 85 260 Q80 300, 110 300 Q135 300, 125 265" />
        <path d="M258 185 Q310 215, 315 260 Q320 300, 290 300 Q265 300, 275 265" />

        {/* Upper Symmetrical Tentacles (Curled Upward) */}
        <path d="M140 160 Q85 155, 95 115 Q105 85, 125 110 Q145 130, 120 145" />
        <path d="M260 160 Q315 155, 305 115 Q295 85, 275 110 Q255 130, 280 145" />

        {/* Glowing Suction-Cup Tech Nodes */}
        <circle cx="110" cy="120" r="3" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="95" cy="245" r="3.5" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="130" cy="315" r="3" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="290" cy="120" r="3" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="305" cy="245" r="3.5" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="270" cy="315" r="3" fill="url(#cyberGrad)" stroke="none" />

        {/* Floating Digital Accents */}
        <path d="M200 30 V42 M194 36 H206" strokeWidth="4.5" />
        <circle cx="75" cy="170" r="4" fill="url(#cyberGrad)" stroke="none" />
        <circle cx="325" cy="170" r="4" fill="url(#cyberGrad)" stroke="none" />
        <path d="M330 290 L345 300 L330 310" strokeWidth="4.5" />
        <path d="M70 290 L55 300 L70 310" strokeWidth="4.5" />
      </g>
    </svg>
  );
}