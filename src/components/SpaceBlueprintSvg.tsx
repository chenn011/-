import React, { useState } from 'react';
import { Compass } from 'lucide-react';
import { Space } from '../types';

interface SpaceVisualProps {
  space: Space;
  className?: string;
}

export const SpaceBlueprintSvg: React.FC<{ type: 'metal_workshop' | 'collab_studio' }> = ({ type }) => {
  if (type === 'metal_workshop') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full bg-[#EFECE5]"
        role="img"
        aria-label="金工與焊接機構工坊平面配置圖"
      >
        <defs>
          <pattern id="grid-metal" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DFDAD0" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#grid-metal)" />
        {/* Outer architectural walls */}
        <rect x="28" y="28" width="344" height="244" fill="#FCFBF8" fillOpacity="0.65" stroke="#6E7872" strokeWidth="2.5" />
        {/* Door arc */}
        <path d="M 60 272 A 36 36 0 0 1 96 236 L 96 272" fill="none" stroke="#828780" strokeWidth="1.2" strokeDasharray="3 3" />
        {/* Welding booths */}
        <rect x="44" y="44" width="96" height="86" fill="#E4EBF0" stroke="#445E72" strokeWidth="1.5" />
        <line x1="44" y1="87" x2="140" y2="87" stroke="#445E72" strokeWidth="1" strokeDasharray="4 3" />
        <text x="92" y="70" textAnchor="middle" fill="#445E72" fontSize="10" fontWeight="600">TIG 焊接區 A</text>
        <text x="92" y="113" textAnchor="middle" fill="#445E72" fontSize="10" fontWeight="600">TIG 焊接區 B</text>

        {/* Heavy Bending Bench */}
        <rect x="172" y="48" width="180" height="52" fill="#E5ECE7" stroke="#546A5E" strokeWidth="1.5" />
        <text x="262" y="78" textAnchor="middle" fill="#456353" fontSize="11" fontWeight="600">板金折床 / 剪切台</text>

        {/* Central Drilling & Grinding Island */}
        <rect x="172" y="138" width="128" height="72" fill="#F2EAE0" stroke="#85613B" strokeWidth="1.5" />
        <circle cx="206" cy="174" r="14" fill="#FCFBF8" stroke="#85613B" strokeWidth="1.5" />
        <circle cx="264" cy="174" r="14" fill="#FCFBF8" stroke="#85613B" strokeWidth="1.5" />
        <text x="236" y="226" textAnchor="middle" fill="#68645E" fontSize="10">精密落地鑽床 ×2</text>

        {/* Safety Zone Path */}
        <rect x="320" y="138" width="32" height="110" fill="#EAE7E1" stroke="#A8A298" strokeWidth="1" />
        <text x="336" y="196" textAnchor="middle" fill="#68645E" fontSize="9" transform="rotate(-90 336 196)">防護具置放櫃</text>

        {/* Dimension Annotations */}
        <text x="200" y="262" textAnchor="middle" fill="#828780" fontSize="9" fontFamily="JetBrains Mono, monospace">
          ID-B103 · 92 m² · 10 WORKSTATIONS
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full bg-[#EFECE5]"
      role="img"
      aria-label="開放式設計共創討論室平面配置圖"
    >
      <defs>
        <pattern id="grid-collab" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#DFDAD0" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#grid-collab)" />
      <rect x="32" y="32" width="336" height="236" fill="#FCFBF8" fillOpacity="0.72" stroke="#6E7872" strokeWidth="2.5" />

      {/* North Windows */}
      <line x1="76" y1="32" x2="324" y2="32" stroke="#445E72" strokeWidth="5" />
      <text x="200" y="22" textAnchor="middle" fill="#5C625D" fontSize="9">北向採光窗面</text>

      {/* Modular Tables */}
      <rect x="76" y="88" width="110" height="58" rx="4" fill="#E5ECE7" stroke="#546A5E" strokeWidth="1.5" />
      <rect x="214" y="88" width="110" height="58" rx="4" fill="#E5ECE7" stroke="#546A5E" strokeWidth="1.5" />
      <rect x="132" y="176" width="136" height="52" rx="4" fill="#F2EAE0" stroke="#85613B" strokeWidth="1.5" />

      {/* Chairs around tables */}
      {[96, 130, 164].map((cx) => (
        <React.Fragment key={cx}>
          <circle cx={cx} cy="78" r="6" fill="#D8E0DA" stroke="#546A5E" strokeWidth="1" />
          <circle cx={cx} cy="156" r="6" fill="#D8E0DA" stroke="#546A5E" strokeWidth="1" />
        </React.Fragment>
      ))}
      {[234, 268, 302].map((cx) => (
        <React.Fragment key={cx}>
          <circle cx={cx} cy="78" r="6" fill="#D8E0DA" stroke="#546A5E" strokeWidth="1" />
          <circle cx={cx} cy="156" r="6" fill="#D8E0DA" stroke="#546A5E" strokeWidth="1" />
        </React.Fragment>
      ))}

      <text x="131" y="121" textAnchor="middle" fill="#456353" fontSize="10" fontWeight="600">討論群組 A</text>
      <text x="269" y="121" textAnchor="middle" fill="#456353" fontSize="10" fontWeight="600">討論群組 B</text>
      <text x="200" y="206" textAnchor="middle" fill="#85613B" fontSize="10" fontWeight="600">55&quot; 互動簡報中島</text>

      {/* Whiteboard walls */}
      <line x1="44" y1="68" x2="44" y2="212" stroke="#445E72" strokeWidth="3.5" />
      <line x1="356" y1="68" x2="356" y2="212" stroke="#445E72" strokeWidth="3.5" />

      <text x="200" y="256" textAnchor="middle" fill="#828780" fontSize="9" fontFamily="JetBrains Mono, monospace">
        ID-402 · 54 m² · 12 SEATS · WHITEBOARD WALL
      </text>
    </svg>
  );
};

export const SpaceMedia: React.FC<SpaceVisualProps> = ({ space, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (space.blueprintType) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE5] ${className}`}>
        <SpaceBlueprintSvg type={space.blueprintType} />
      </div>
    );
  }

  if (space.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE5] ${className}`}>
        <img
          src={space.imageUrl}
          alt={`${space.name}（${space.code}）空間實景`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#EFECE5] to-[#E2DDD4] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <Compass className="w-8 h-8 text-[#546A5E] mb-2" strokeWidth={1.5} />
      <p className="text-sm font-medium text-[#2D322E]">{space.name}</p>
      <p className="text-xs text-[#5C625D] mt-1 font-mono-tabular">{space.code}</p>
    </div>
  );
};
