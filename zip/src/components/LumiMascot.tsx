import React, { useState, useEffect, useRef, memo } from 'react';

export type MascotMood =
  | 'happy'
  | 'privacy'
  | 'speaking'
  | 'curious'
  | 'thinking'
  | 'celebrate';

interface LumiMascotProps {
  mood?: MascotMood;
  reducedMotion?: boolean;
  onInteract?: () => void;
  className?: string;
  statusText?: string;
}

export const LumiMascot: React.FC<LumiMascotProps> = memo(function LumiMascot({
  mood = 'happy',
  reducedMotion = false,
  onInteract,
  className = 'w-full h-[360px] sm:h-[420px] relative z-10',
  statusText,
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [eyeOffset, setEyeOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isPoked, setIsPoked] = useState(false);

  const isPrivacy = mood === 'privacy';
  const isSpeaking = mood === 'speaking';
  const isCurious = mood === 'curious' || isHovered;
  const isThinking = mood === 'thinking';
  const isCelebrate = mood === 'celebrate' || isPoked;

  // Interactive Cursor Tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) / (rect.width / 2);
    const deltaY = (e.clientY - centerY) / (rect.height / 2);

    // Clamp eye offset to natural range
    setEyeOffset({
      x: Math.max(-10, Math.min(10, deltaX * 10)),
      y: Math.max(-7, Math.min(7, deltaY * 7)),
    });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setEyeOffset({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleClick = () => {
    setIsPoked(true);
    window.setTimeout(() => setIsPoked(false), 900);
    onInteract?.();
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center select-none ${
        onInteract ? 'cursor-pointer' : ''
      }`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      role={onInteract ? 'button' : undefined}
      tabIndex={onInteract ? 0 : undefined}
      aria-label="Interactive Lumi AI Mascot"
      onKeyDown={
        onInteract
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
    >
      <div
        className={`${className} transition-transform duration-300 ${
          isPoked ? 'scale-105 -translate-y-2' : ''
        }`}
        style={{
          transform: !reducedMotion && isHovered
            ? `perspective(700px) rotateY(${eyeOffset.x * 0.8}deg) rotateX(${-eyeOffset.y * 0.8}deg)`
            : undefined,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 600 600"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="lumiBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EEF2FF" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#F5F3FF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#E0E7FF" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="lumiMascotBody" x1="20%" y1="10%" x2="80%" y2="90%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#EDE9FE" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
            <linearGradient id="lumiSparkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="lumiOrbGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C084FC" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="lumiOrbGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#A7F3D0" stopOpacity="0.3" />
            </linearGradient>
            <filter id="lumiGlow">
              <feGaussianBlur result="blur" stdDeviation="8" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background decorative concentric glow rings */}
          <circle
            className={reducedMotion ? '' : 'lumi-pulse-ring'}
            cx="300"
            cy="300"
            fill="none"
            r={isThinking ? 175 : 160}
            stroke="url(#lumiOrbGrad1)"
            strokeDasharray="6 8"
            strokeWidth={isThinking ? 3 : 2}
            style={{ transition: 'all 300ms ease' }}
          />
          <circle
            cx="300"
            cy="300"
            fill="none"
            opacity="0.6"
            r="210"
            stroke="url(#lumiOrbGrad2)"
            strokeDasharray="4 6"
            strokeWidth="1.5"
          />

          {/* Orbiting particles */}
          <g
            className={reducedMotion ? '' : 'lumi-orbit-1'}
            style={{ animationDuration: isThinking ? '5s' : '12s' }}
          >
            <circle
              cx="300"
              cy="300"
              fill={isCelebrate ? '#F472B6' : '#A855F7'}
              filter="url(#lumiGlow)"
              opacity="0.8"
              r={isCelebrate ? 16 : 14}
            />
            <circle cx="300" cy="300" fill="#FFFFFF" r="6" />
          </g>
          <g
            className={reducedMotion ? '' : 'lumi-orbit-2'}
            style={{ animationDuration: isThinking ? '4s' : '9s' }}
          >
            <circle
              cx="300"
              cy="300"
              fill="#38BDF8"
              filter="url(#lumiGlow)"
              opacity="0.85"
              r="10"
            />
            <circle cx="300" cy="300" fill="#FFFFFF" r="4" />
          </g>

          {/* Interactive Mascot Floating Entity */}
          <g className={reducedMotion ? '' : 'lumi-mascot-float'}>
            {/* Soft shadow below body */}
            <ellipse
              cx="300"
              cy="460"
              fill="#818CF8"
              filter="url(#lumiGlow)"
              opacity="0.15"
              rx={isPoked ? 105 : 90}
              ry="18"
              style={{ transition: 'all 200ms ease' }}
            />

            {/* Mascot Antenna / Spark */}
            <path
              d={
                isCurious
                  ? 'M300 170 Q308 128 312 115'
                  : 'M300 170 Q300 130 300 115'
              }
              stroke="#C4B5FD"
              strokeLinecap="round"
              strokeWidth="5"
              style={{ transition: 'all 250ms ease' }}
            />
            <g
              className={reducedMotion ? '' : 'lumi-spark-twinkle'}
              style={{
                transformOrigin: isCurious ? '312px 105px' : '300px 105px',
                animationDuration: isThinking || isCelebrate ? '1.2s' : '2.5s',
              }}
            >
              <path
                d={
                  isCurious
                    ? 'M312 90 L316 102 L328 105 L316 108 L312 120 L308 108 L296 105 L308 102 Z'
                    : 'M300 90 L304 102 L316 105 L304 108 L300 120 L296 108 L284 105 L296 102 Z'
                }
                fill={isCelebrate ? '#EC4899' : 'url(#lumiSparkGrad)'}
                filter="url(#lumiGlow)"
              />
              <circle
                cx={isCurious ? 312 : 300}
                cy="105"
                fill="#FFFFFF"
                r={isThinking ? 6 : 4}
              />
            </g>

            {/* Main Body Pill / Jelly Blob */}
            <rect
              fill="url(#lumiMascotBody)"
              filter="url(#lumiGlow)"
              height="250"
              rx="120"
              stroke={isCelebrate ? '#C084FC' : '#DDD6FE'}
              strokeWidth="3"
              width="240"
              x="180"
              y="160"
            />

            {/* Inner Soft Visor Screen / Face Plate */}
            <rect
              fill="#181829"
              height="135"
              opacity="0.94"
              rx="68"
              width="190"
              x="205"
              y="210"
            />
            <rect
              fill="none"
              height="131"
              opacity="0.6"
              rx="66"
              stroke={
                isPrivacy
                  ? '#34D399'
                  : isThinking
                  ? '#F59E0B'
                  : isCelebrate
                  ? '#EC4899'
                  : '#6366F1'
              }
              strokeWidth={isThinking ? '2' : '1.5'}
              width="186"
              x="207"
              y="212"
              style={{ transition: 'stroke 300ms ease' }}
            />

            {/* Eyes: Privacy mode closes/shields eyes, normal mode renders glowing cyan eyes with cursor tracking */}
            {isPrivacy ? (
              <>
                <path
                  d="M242 272 Q260 258 278 272"
                  fill="none"
                  stroke="#34D399"
                  strokeLinecap="round"
                  strokeWidth="4.5"
                />
                <path
                  d="M322 272 Q340 258 358 272"
                  fill="none"
                  stroke="#34D399"
                  strokeLinecap="round"
                  strokeWidth="4.5"
                />
              </>
            ) : isCelebrate ? (
              // Joyful curved squint eyes
              <>
                <path
                  d="M244 274 Q260 252 276 274"
                  fill="none"
                  stroke="#38BDF8"
                  filter="url(#lumiGlow)"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
                <path
                  d="M324 274 Q340 252 356 274"
                  fill="none"
                  stroke="#38BDF8"
                  filter="url(#lumiGlow)"
                  strokeLinecap="round"
                  strokeWidth="4"
                />
              </>
            ) : isThinking ? (
              // Concentrated pulsating thinking eyes
              <>
                <g style={{ transformOrigin: '260px 270px' }}>
                  <circle
                    cx="260"
                    cy="270"
                    fill="#38BDF8"
                    filter="url(#lumiGlow)"
                    r="14"
                  />
                  <circle cx="260" cy="270" fill="#FEF08A" r="8" />
                  <circle cx="260" cy="270" fill="#FFFFFF" r="4" />
                </g>
                <g style={{ transformOrigin: '340px 270px' }}>
                  <circle
                    cx="340"
                    cy="270"
                    fill="#38BDF8"
                    filter="url(#lumiGlow)"
                    r="14"
                  />
                  <circle cx="340" cy="270" fill="#FEF08A" r="8" />
                  <circle cx="340" cy="270" fill="#FFFFFF" r="4" />
                </g>
              </>
            ) : (
              // Dynamic Glowing Cyan Eyes with Cursor Following
              <>
                <g
                  className={reducedMotion ? '' : 'lumi-eye-blink'}
                  style={{
                    transformOrigin: '260px 270px',
                    transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                    transition: 'transform 80ms ease-out',
                  }}
                >
                  <ellipse
                    cx={isCurious ? 263 : 260}
                    cy="270"
                    fill="#38BDF8"
                    filter="url(#lumiGlow)"
                    rx="15"
                    ry={isSpeaking ? 22 : 20}
                  />
                  <ellipse
                    cx={isCurious ? 263 : 260}
                    cy="270"
                    fill="#E0F2FE"
                    rx="11"
                    ry={isSpeaking ? 18 : 16}
                  />
                  <circle
                    cx={isCurious ? 267 : 264}
                    cy="265"
                    fill="#FFFFFF"
                    r="5"
                  />
                </g>
                <g
                  className={reducedMotion ? '' : 'lumi-eye-blink'}
                  style={{
                    transformOrigin: '340px 270px',
                    transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                    transition: 'transform 80ms ease-out',
                  }}
                >
                  <ellipse
                    cx={isCurious ? 343 : 340}
                    cy="270"
                    fill="#38BDF8"
                    filter="url(#lumiGlow)"
                    rx="15"
                    ry={isSpeaking ? 22 : 20}
                  />
                  <ellipse
                    cx={isCurious ? 343 : 340}
                    cy="270"
                    fill="#E0F2FE"
                    rx="11"
                    ry={isSpeaking ? 18 : 16}
                  />
                  <circle
                    cx={isCurious ? 347 : 344}
                    cy="265"
                    fill="#FFFFFF"
                    r="5"
                  />
                </g>
              </>
            )}

            {/* Cute Blush Marks */}
            <ellipse
              cx="236"
              cy="305"
              fill="#F472B6"
              filter="url(#lumiGlow)"
              opacity={isCelebrate || isCurious ? 0.95 : 0.75}
              rx={isCelebrate ? 12 : 10}
              ry={isCelebrate ? 7 : 5}
            />
            <ellipse
              cx="364"
              cy="305"
              fill="#F472B6"
              filter="url(#lumiGlow)"
              opacity={isCelebrate || isCurious ? 0.95 : 0.75}
              rx={isCelebrate ? 12 : 10}
              ry={isCelebrate ? 7 : 5}
            />

            {/* Dynamic Mouth Expression */}
            {isSpeaking ? (
              // Animated Talking Visor Wave
              <g>
                <ellipse
                  cx="300"
                  cy="302"
                  rx="12"
                  ry="8"
                  fill="#38BDF8"
                  filter="url(#lumiGlow)"
                />
                <ellipse cx="300" cy="302" rx="7" ry="4" fill="#0C4A6E" />
              </g>
            ) : isCelebrate ? (
              // Big happy smile
              <path
                d="M284 296 Q300 318 316 296"
                fill="none"
                filter="url(#lumiGlow)"
                stroke="#38BDF8"
                strokeLinecap="round"
                strokeWidth="4"
              />
            ) : isThinking ? (
              // Thinking gentle straight wave
              <path
                d="M288 302 L312 302"
                fill="none"
                filter="url(#lumiGlow)"
                stroke="#F59E0B"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            ) : (
              // Default cheerful smile
              <path
                d="M288 298 Q300 312 312 298"
                fill="none"
                filter="url(#lumiGlow)"
                stroke={isPrivacy ? '#34D399' : '#38BDF8'}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            )}

            {/* Mascot Little Floating Hands (reactive to moods & poke) */}
            <ellipse
              cx={isPrivacy ? 215 : isCelebrate ? 150 : 160}
              cy={isPrivacy ? 275 : isCelebrate ? 260 : 290}
              fill="#FFFFFF"
              rx="22"
              ry="28"
              stroke="#DDD6FE"
              strokeWidth="2"
              transform={
                isPrivacy
                  ? 'rotate(20 215 275)'
                  : isCelebrate
                  ? 'rotate(-35 150 260)'
                  : 'rotate(-15 160 290)'
              }
              style={{ transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />
            <ellipse
              cx={isPrivacy ? 385 : isCelebrate ? 450 : 440}
              cy={isPrivacy ? 275 : isCelebrate ? 260 : 290}
              fill="#FFFFFF"
              rx="22"
              ry="28"
              stroke="#DDD6FE"
              strokeWidth="2"
              transform={
                isPrivacy
                  ? 'rotate(-20 385 275)'
                  : isCelebrate
                  ? 'rotate(35 450 260)'
                  : 'rotate(15 440 290)'
              }
              style={{ transition: 'all 240ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            />

            {/* Belly Holographic Emblem */}
            <circle
              cx="300"
              cy="365"
              fill="#EEF2FF"
              r="16"
              stroke="#C7D2FE"
              strokeWidth="2"
            />
            <path
              d="M300 357 L302 363 L308 365 L302 367 L300 373 L298 367 L292 365 L298 363 Z"
              fill={isCelebrate ? '#EC4899' : '#8B5CF6'}
            />
          </g>
        </svg>
      </div>

      {/* Floating State Pill Badge with live feedback */}
      <div className="mt-1 flex items-center gap-2 px-4 py-1.5 bg-surface-container-lowest/90 backdrop-blur-md rounded-full shadow-[0_4px_16px_rgba(92,76,179,0.12)] border border-outline-variant/30 transition-all hover:scale-105">
        <span
          className={`w-2 h-2 rounded-full ${
            isSpeaking
              ? 'bg-primary animate-ping'
              : isThinking
              ? 'bg-amber-500 animate-pulse'
              : isPrivacy
              ? 'bg-secondary'
              : 'bg-secondary animate-ping'
          }`}
        />
        <span className="text-xs font-medium text-on-surface">
          {statusText ||
            (isSpeaking
              ? 'Speaking...'
              : isThinking
              ? 'Thinking...'
              : isPrivacy
              ? 'Private'
              : isHovered
              ? 'Poke me ✨'
              : 'Online')}
        </span>
      </div>
    </div>
  );
});
