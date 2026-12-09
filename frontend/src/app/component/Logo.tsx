import React from "react";

interface LogoProps {
  className?: string;
}

export default function GhostLogo({
  className = "w-72 h-96",
}: LogoProps) {
  return (
    <svg
      viewBox="0 0 400 600"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      role="img"
      aria-label="Cute rainbow neon ghost mascot"
    >
      <defs>
        {/* Rainbow Gradient */}
        <linearGradient id="rainbow" x1="50" y1="100" x2="350" y2="450">
          <stop offset="0%" stopColor="#F8FFFF" />
          <stop offset="20%" stopColor="#67F9FF" />
          <stop offset="38%" stopColor="#45F5A0" />
          <stop offset="55%" stopColor="#E9F75C" />
          <stop offset="72%" stopColor="#FF9C9D" />
          <stop offset="100%" stopColor="#B94CFF" />
        </linearGradient>

        <linearGradient id="glass" x1="80" y1="80" x2="330" y2="450">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".85" />
          <stop offset="35%" stopColor="#70FFFF" stopOpacity=".4" />
          <stop offset="65%" stopColor="#A4F8D4" stopOpacity=".28" />
          <stop offset="100%" stopColor="#C44AFF" stopOpacity=".5" />
        </linearGradient>

        <linearGradient id="bodyLight" x1="100" y1="100" x2="320" y2="400">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity=".8" />
          <stop offset="50%" stopColor="#42E9FF" stopOpacity=".15" />
          <stop offset="100%" stopColor="#D94EFF" stopOpacity=".2" />
        </linearGradient>

        <radialGradient id="ambient">
          <stop offset="0%" stopColor="#45E9FF" stopOpacity=".4" />
          <stop offset="60%" stopColor="#A43DFF" stopOpacity=".15" />
          <stop offset="100%" stopColor="#11111B" stopOpacity="0" />
        </radialGradient>

        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softGlow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="25" />
        </filter>

        <filter id="shadow">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Ambient Lighting */}
      <ellipse
        cx="200"
        cy="285"
        rx="180"
        ry="230"
        fill="url(#ambient)"
      />

      {/* Background Neon Glow */}
      <path
        d="M65 160 Q200 20 335 160 L340 410 Q200 540 60 410Z"
        fill="#43EFFF"
        opacity=".12"
        filter="url(#softGlow)"
      />

      {/* Ghost Outer Glow */}
      <path
        d="M200 65
          C115 65 75 125 75 210
          C75 270 88 310 60 365
          C42 405 65 430 100 420
          C125 410 135 445 160 450
          C185 460 190 420 210 415
          C235 410 245 465 275 450
          C300 440 310 410 330 420
          C370 435 365 390 345 350
          C325 310 335 260 335 210
          C335 125 285 65 200 65Z"
        fill="url(#rainbow)"
        opacity=".5"
        filter="url(#softGlow)"
      />

      {/* Main Ghost Body */}
      <path
        d="M200 65
          C115 65 75 125 75 210
          C75 270 88 310 60 365
          C42 405 65 430 100 420
          C125 410 135 445 160 450
          C185 460 190 420 210 415
          C235 410 245 465 275 450
          C300 440 310 410 330 420
          C370 435 365 390 345 350
          C325 310 335 260 335 210
          C335 125 285 65 200 65Z"
        fill="url(#glass)"
        stroke="url(#rainbow)"
        strokeWidth="3"
        filter="url(#glow)"
      />

      {/* Glass Inner Highlight */}
      <path
        d="M200 78
          C125 78 88 135 88 210
          C88 270 98 320 75 365
          C65 390 80 410 105 405
          C130 400 140 430 160 435
          C185 445 190 400 210 400
          C235 400 250 450 275 435
          C300 425 310 395 330 405
          C350 410 355 390 340 355
          C320 305 325 250 325 210
          C325 135 280 78 200 78Z"
        fill="url(#bodyLight)"
        opacity=".65"
      />

      {/* Left Glass Reflection */}
      <path
        d="M110 175 Q115 110 165 95"
        stroke="#FFFFFF"
        strokeWidth="7"
        strokeLinecap="round"
        opacity=".35"
      />

      <path
        d="M95 300 Q80 350 100 375"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".25"
      />

      {/* Eyes */}
      <ellipse
        cx="155"
        cy="215"
        rx="19"
        ry="28"
        fill="#08080C"
      />

      <ellipse
        cx="245"
        cy="215"
        rx="19"
        ry="28"
        fill="#08080C"
      />

      {/* Eye Reflection */}
      <ellipse cx="150" cy="204" rx="4" ry="7" fill="#FFFFFF" opacity=".12" />
      <ellipse cx="240" cy="204" rx="4" ry="7" fill="#FFFFFF" opacity=".12" />

      {/* Mouth */}
      <ellipse
        cx="200"
        cy="270"
        rx="25"
        ry="23"
        fill="#09090D"
        stroke="#FFFFFF"
        strokeOpacity=".25"
        strokeWidth="2"
      />

      <path
        d="M180 275 Q200 285 220 275 Q200 305 180 275Z"
        fill="#FF7B27"
      />

      {/* Cheeks */}
      <circle cx="132" cy="285" r="12" fill="#00FF65" opacity=".85" filter="url(#glow)" />
      <circle cx="268" cy="275" r="12" fill="#FF278A" opacity=".85" filter="url(#glow)" />

      <circle cx="132" cy="285" r="7" fill="#42FF7D" />
      <circle cx="268" cy="275" r="7" fill="#FF63AD" />

      {/* Floating Light Particles */}
      <g filter="url(#glow)">
        <circle cx="115" cy="350" r="2" fill="#FFFFFF" />
        <circle cx="140" cy="370" r="2.5" fill="#A4FFF4" />
        <circle cx="280" cy="350" r="2" fill="#FFF45D" />
        <circle cx="250" cy="395" r="3" fill="#FFE46B" />
        <circle cx="170" cy="410" r="2" fill="#41F7FF" />
        <circle cx="300" cy="390" r="2" fill="#FF8EDB" />
      </g>

      {/* Floor Reflection */}
      <ellipse
        cx="200"
        cy="525"
        rx="115"
        ry="12"
        fill="#22DFFF"
        opacity=".5"
        filter="url(#softGlow)"
      />

      <ellipse
        cx="200"
        cy="525"
        rx="85"
        ry="5"
        fill="url(#rainbow)"
        opacity=".8"
        filter="url(#glow)"
      />
    </svg>
  );
}