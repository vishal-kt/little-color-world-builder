import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="56" height="56" rx="18" fill="#EBF7FF" stroke="#0284C7" strokeWidth="3" />
    <path
      d="M32 14C21.5 14 13 21.8 13 31.4C13 41 20.8 48 30 48H35.5C38.5 48 41 45.8 41 43C41 41.7 40.5 40.5 39.7 39.6C38.9 38.7 39.5 37.3 40.7 37.3H44.5C48.6 37.3 52 34 52 29.8C52 21 43 14 32 14Z"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <circle cx="22.5" cy="29.5" r="3.6" fill="#F44336" />
    <circle cx="28" cy="21.5" r="3.6" fill="#FFEB3B" />
    <circle cx="38" cy="21.5" r="3.6" fill="#4CAF50" />
    <circle cx="44" cy="28.5" r="3.6" fill="#2196F3" />
    <circle cx="28" cy="39" r="4" fill="#EBF7FF" stroke="#1E293B" strokeWidth="2.5" />
  </svg>
);

export const MascotHeroIllustration: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 420 320"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Pip the cheerful cartoon elephant holding a paintbrush in front of a rainbow"
  >
    {/* Soft sky background */}
    <rect x="8" y="8" width="404" height="304" rx="32" fill="#EBF7FF" />
    {/* Rainbow arc */}
    <path d="M55 245 A155 155 0 0 1 365 245" stroke="#FF6F61" strokeWidth="18" strokeLinecap="round" opacity="0.88" />
    <path d="M73 245 A137 137 0 0 1 347 245" stroke="#FFEB3B" strokeWidth="18" strokeLinecap="round" opacity="0.92" />
    <path d="M91 245 A119 119 0 0 1 329 245" stroke="#4CAF50" strokeWidth="18" strokeLinecap="round" opacity="0.85" />
    <path d="M109 245 A101 101 0 0 1 311 245" stroke="#4FC3F7" strokeWidth="18" strokeLinecap="round" opacity="0.9" />
    {/* Sun */}
    <circle cx="348" cy="68" r="28" fill="#FFEB3B" stroke="#1E293B" strokeWidth="4" />
    <path d="M348 26 V34 M348 102 V110 M306 68 H314 M382 68 H390 M319 39 L325 45 M371 91 L377 97 M377 39 L371 45 M325 91 L319 97" stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round" />
    {/* Fluffy cloud */}
    <path d="M62 88 C52 88 45 81 45 72 C45 63 52 56 61 56 C64 46 74 40 85 40 C98 40 109 49 111 61 C119 62 125 69 125 77 C125 84 119 88 111 88 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
    {/* Green grassy hill */}
    <path d="M8 250 Q210 212 412 250 L412 280 Q412 312 380 312 L40 312 Q8 312 8 280 Z" fill="#8BC34A" stroke="#1E293B" strokeWidth="4" />

    {/* Friendly Cartoon Elephant Mascot */}
    {/* Left Ear */}
    <ellipse cx="145" cy="158" rx="42" ry="52" fill="#81D4FA" stroke="#1E293B" strokeWidth="5" />
    <ellipse cx="147" cy="162" rx="25" ry="33" fill="#F8BBD0" />
    {/* Right Ear */}
    <ellipse cx="265" cy="158" rx="42" ry="52" fill="#81D4FA" stroke="#1E293B" strokeWidth="5" />
    <ellipse cx="263" cy="162" rx="25" ry="33" fill="#F8BBD0" />
    {/* Legs */}
    <rect x="162" y="216" width="32" height="52" rx="14" fill="#4FC3F7" stroke="#1E293B" strokeWidth="5" />
    <rect x="216" y="216" width="32" height="52" rx="14" fill="#4FC3F7" stroke="#1E293B" strokeWidth="5" />
    {/* Body */}
    <ellipse cx="205" cy="204" rx="54" ry="48" fill="#81D4FA" stroke="#1E293B" strokeWidth="5" />
    {/* Head */}
    <circle cx="205" cy="150" r="46" fill="#81D4FA" stroke="#1E293B" strokeWidth="5" />
    {/* Happy Eyes & Cheeks */}
    <circle cx="188" cy="144" r="5.5" fill="#1E293B" />
    <circle cx="186" cy="142" r="2" fill="#FFFFFF" />
    <circle cx="222" cy="144" r="5.5" fill="#1E293B" />
    <circle cx="220" cy="142" r="2" fill="#FFFFFF" />
    <ellipse cx="174" cy="156" rx="8" ry="5" fill="#F48FB1" opacity="0.85" />
    <ellipse cx="236" cy="156" rx="8" ry="5" fill="#F48FB1" opacity="0.85" />
    {/* Curled Trunk holding a Paintbrush */}
    <path d="M198 164 C198 194 218 208 242 204 C258 201 268 189 264 176 C261 168 251 168 248 176 C246 183 237 186 227 184 C218 182 214 174 214 164" fill="#81D4FA" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Smile */}
    <path d="M192 168 Q205 178 216 168" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />
    {/* Paintbrush */}
    <path d="M250 184 L305 148" stroke="#D97706" strokeWidth="10" strokeLinecap="round" />
    <path d="M250 184 L305 148" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
    <path d="M303 149 C312 135 328 134 334 142 C339 150 325 162 311 157 Z" fill="#F44336" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
    {/* Cute flowers on grass */}
    <circle cx="72" cy="274" r="7" fill="#FFEB3B" stroke="#1E293B" strokeWidth="2.5" />
    <circle cx="348" cy="272" r="7" fill="#FF80AB" stroke="#1E293B" strokeWidth="2.5" />
  </svg>
);
