import React, { useEffect, useState, memo } from 'react';

interface SpatialBackgroundProps {
  reducedMotion?: boolean;
  isSpeaking?: boolean;
}

export const SpatialBackground: React.FC<SpatialBackgroundProps> = memo(
  function SpatialBackground({ reducedMotion = false, isSpeaking = false }) {
    const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

    // Passive listener for smooth cursor parallax following Vercel client-passive-event-listeners rule
    useEffect(() => {
      if (reducedMotion || typeof window === 'undefined') return;

      let rafId: number;
      const handlePointerMove = (e: MouseEvent) => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const normX = (e.clientX / window.innerWidth - 0.5) * 2;
          const normY = (e.clientY / window.innerHeight - 0.5) * 2;
          setMouseOffset({ x: normX, y: normY });
        });
      };

      window.addEventListener('mousemove', handlePointerMove, { passive: true });
      return () => {
        window.removeEventListener('mousemove', handlePointerMove);
        cancelAnimationFrame(rafId);
      };
    }, [reducedMotion]);

    const { x, y } = mouseOffset;

    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
        style={{ perspective: '1200px' }}
      >
        {/* Subtle Ambient Depth Grid */}
        <div
          className="absolute inset-0 opacity-[0.35] transition-transform duration-700 ease-out"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(92, 76, 179, 0.28) 1.5px, transparent 1.5px)`,
            backgroundSize: '40px 40px',
            transform: `translate3d(${x * 8}px, ${y * 8}px, 0)`,
          }}
        />

        {/* Soft Multi-Tone Ambient Nebula Blobs */}
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full blur-[120px] pointer-events-none transition-all duration-1000 ${
            isSpeaking ? 'bg-primary/30 scale-110' : 'bg-primary/20 scale-100'
          }`}
          style={{
            transform: `translate3d(${x * -16}px, ${y * -16}px, 0)`,
          }}
        />
        <div
          className={`absolute top-1/4 -right-28 w-[500px] h-[500px] rounded-full blur-[110px] pointer-events-none transition-all duration-1000 ${
            isSpeaking ? 'bg-secondary-container/50' : 'bg-secondary-container/30'
          }`}
          style={{
            transform: `translate3d(${x * 18}px, ${y * 18}px, 0)`,
          }}
        />
        <div
          className="absolute -bottom-28 -left-20 w-[520px] h-[520px] rounded-full bg-tertiary-fixed/40 blur-[110px] pointer-events-none transition-transform duration-1000"
          style={{
            transform: `translate3d(${x * -12}px, ${y * -12}px, 0)`,
          }}
        />

        {/* ---------------- 3D OBJECT 1: Floating Holographic Glass Torus (Top Left) ---------------- */}
        <div
          className="absolute top-16 left-3 sm:left-8 xl:left-20 w-36 h-36 sm:w-44 sm:h-44 transition-transform duration-500 ease-out z-[1]"
          style={{
            transform: `translate3d(${x * 22}px, ${y * 18}px, 0)`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              animation: reducedMotion ? 'none' : 'float-torus 7s ease-in-out infinite',
            }}
          >
            <svg viewBox="0 0 200 200" width="100%" height="100%" className="drop-shadow-[0_18px_32px_rgba(92,76,179,0.32)]">
              <defs>
                <linearGradient id="torusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#C4B5FD" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="torusShine" cx="30%" cy="25%" r="70%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#E0E7FF" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Outer Ring */}
              <circle cx="100" cy="100" r="76" fill="url(#torusGrad)" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.85" />
              <circle cx="100" cy="100" r="76" fill="url(#torusShine)" />
              {/* Inner Ring Hole */}
              <circle cx="100" cy="100" r="40" fill="rgba(250, 249, 254, 0.85)" stroke="#8B5CF6" strokeWidth="2.5" strokeOpacity="0.6" />
              {/* Specular Highlight Arc */}
              <path
                d="M 55 42 A 72 72 0 0 1 145 42"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="6"
                strokeLinecap="round"
                strokeOpacity="0.9"
              />
            </svg>
          </div>
        </div>

        {/* ---------------- 3D OBJECT 2: Floating Iridescent Crystal Octahedron / Diamond (Top Right) ---------------- */}
        <div
          className="absolute top-20 right-3 sm:right-8 xl:right-24 w-32 h-32 sm:w-42 sm:h-42 transition-transform duration-500 ease-out z-[1]"
          style={{
            transform: `translate3d(${x * -20}px, ${y * -16}px, 0)`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              animation: reducedMotion ? 'none' : 'float-prism 6.5s ease-in-out infinite 1s',
            }}
          >
            <svg viewBox="0 0 160 160" width="100%" height="100%" className="drop-shadow-[0_16px_32px_rgba(6,107,87,0.28)]">
              <defs>
                <linearGradient id="facetTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
                </linearGradient>
                <linearGradient id="facetLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#0284C7" stopOpacity="0.65" />
                </linearGradient>
                <linearGradient id="facetRight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C084FC" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.7" />
                </linearGradient>
                <linearGradient id="facetBottom" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#047857" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              {/* 3D Crystal Facets */}
              <polygon points="80,12 140,70 80,98" fill="url(#facetRight)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
              <polygon points="80,12 20,70 80,98" fill="url(#facetTop)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
              <polygon points="20,70 80,98 80,150" fill="url(#facetLeft)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.75" />
              <polygon points="140,70 80,98 80,150" fill="url(#facetBottom)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.75" />
              {/* Center Vertex Sparkle */}
              <circle cx="80" cy="98" r="4.5" fill="#FFFFFF" opacity="0.95" />
            </svg>
          </div>
        </div>

        {/* ---------------- 3D OBJECT 3: Floating Isometric Glass Cube (Middle Left) ---------------- */}
        <div
          className="absolute top-1/2 -translate-y-1/2 left-2 sm:left-6 xl:left-16 w-28 h-28 sm:w-36 sm:h-36 transition-transform duration-500 ease-out z-[1]"
          style={{
            transform: `translate3d(${x * 16}px, ${y * -14}px, 0)`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              animation: reducedMotion ? 'none' : 'float-cube 8s ease-in-out infinite 0.5s',
            }}
          >
            <svg viewBox="0 0 160 160" width="100%" height="100%" className="drop-shadow-[0_16px_32px_rgba(92,76,179,0.26)]">
              <defs>
                <linearGradient id="cubeTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#DDD6FE" stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="cubeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0.75" />
                </linearGradient>
                <linearGradient id="cubeRight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.65" />
                </linearGradient>
              </defs>
              {/* Isometric Faces */}
              <polygon points="80,22 135,54 80,86 25,54" fill="url(#cubeTop)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.9" />
              <polygon points="25,54 80,86 80,144 25,112" fill="url(#cubeLeft)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.8" />
              <polygon points="80,86 135,54 135,112 80,144" fill="url(#cubeRight)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.8" />
              {/* Inner Floating Hologram Core */}
              <circle cx="80" cy="86" r="10" fill="#8B5CF6" opacity="0.95" filter="blur(3px)" />
              <circle cx="80" cy="86" r="5" fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        {/* ---------------- 3D OBJECT 4: Floating Capsule / Focus Module (Bottom Right) ---------------- */}
        <div
          className="absolute bottom-16 right-3 sm:right-8 xl:right-20 w-32 h-44 sm:w-38 sm:h-54 transition-transform duration-500 ease-out z-[1]"
          style={{
            transform: `translate3d(${x * -18}px, ${y * 14}px, 0)`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              animation: reducedMotion ? 'none' : 'float-capsule 7.5s ease-in-out infinite 2s',
            }}
          >
            <svg viewBox="0 0 120 180" width="100%" height="100%" className="drop-shadow-[0_18px_36px_rgba(6,107,87,0.25)]">
              <defs>
                <linearGradient id="pillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A0F3D9" stopOpacity="0.95" />
                  <stop offset="50%" stopColor="#C4B5FD" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#7565CE" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="pillGloss" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Main Rounded Capsule */}
              <rect x="25" y="18" width="70" height="144" rx="35" fill="url(#pillGrad)" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.85" />
              {/* Inner Gloss Streak */}
              <rect x="33" y="26" width="14" height="128" rx="7" fill="url(#pillGloss)" opacity="0.8" />
              {/* Center Waist Ring */}
              <ellipse cx="60" cy="90" rx="35" ry="9" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.75" />
            </svg>
          </div>
        </div>

        {/* ---------------- 3D OBJECT 5: Concentric Gyroscope Resonance Rings (Bottom Left) ---------------- */}
        <div
          className="absolute bottom-12 left-4 sm:left-8 xl:left-24 w-36 h-36 sm:w-44 sm:h-44 transition-transform duration-500 ease-out z-[1]"
          style={{
            transform: `translate3d(${x * 12}px, ${y * -10}px, 0)`,
          }}
        >
          <div
            className="w-full h-full"
            style={{
              animation: reducedMotion ? 'none' : 'spin-rings 20s linear infinite',
            }}
          >
            <svg viewBox="0 0 160 160" width="100%" height="100%" className="opacity-90 drop-shadow-[0_12px_24px_rgba(92,76,179,0.22)]">
              <defs>
                <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.7" />
                </linearGradient>
              </defs>
              <circle cx="80" cy="80" r="68" fill="none" stroke="url(#ringGrad)" strokeWidth="2.5" strokeDasharray="9 7" opacity="0.8" />
              <circle cx="80" cy="80" r="48" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeDasharray="5 5" opacity="0.85" />
              <circle cx="80" cy="80" r="30" fill="none" stroke="#38BDF8" strokeWidth="2.5" opacity="0.9" />
              <circle cx="80" cy="80" r="7" fill="#6366F1" opacity="0.95" />
            </svg>
          </div>
        </div>

        {/* Global Keyframes for organic 3D floating without JavaScript loops */}
        <style>
          {`
            @keyframes float-torus {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-16px) rotate(5deg); }
            }
            @keyframes float-prism {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-14px) rotate(-6deg); }
            }
            @keyframes float-cube {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-18px) rotate(4deg); }
            }
            @keyframes float-capsule {
              0%, 100% { transform: translateY(0px) rotate(-22deg); }
              50% { transform: translateY(-15px) rotate(-16deg); }
            }
            @keyframes spin-rings {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    );
  }
);
