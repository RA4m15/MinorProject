import React, { useEffect, useState, useRef, memo, useCallback } from 'react';

interface SpatialBackgroundProps {
  reducedMotion?: boolean;
  isSpeaking?: boolean;
  onBlockInteract?: (name: string, action: string) => void;
  onLaunchApp?: (appId: string) => void;
}

export type ItemCategory = 'glass' | 'minecraft-block' | 'minecraft-tool' | 'medical' | 'reception-app';

export interface InteractiveItem {
  id: string;
  name: string;
  category: ItemCategory;
  defaultX: number;
  defaultY: number;
  width: number;
  height: number;
  description: string;
}

// 3D Glass aesthetic objects + Authentic Minecraft Blocks/Tools + Medikit, Backpack & Receptionist Apps
const INITIAL_ITEMS: InteractiveItem[] = [
  // 1. Emergency Medikit / First Aid
  {
    id: 'med-kit',
    name: 'Emergency Medikit',
    category: 'medical',
    defaultX: 75,
    defaultY: 95,
    width: 96,
    height: 96,
    description: 'Portable trauma medikit with antiseptics, sterile gauze, and biometric sensors.',
  },
  // 2. Tactical Care Backpack / Medic Rucksack
  {
    id: 'med-backpack',
    name: 'Care Companion Backpack',
    category: 'medical',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 180 : 1100,
    defaultY: 95,
    width: 95,
    height: 105,
    description: 'Field backpack holding diagnostic gear, cold-pack medicines, and relief supplies.',
  },
  // 3. Receptionist Application: Patient Queue & Registry
  {
    id: 'app-queue',
    name: 'Patient Queue App',
    category: 'reception-app',
    defaultX: 70,
    defaultY: 230,
    width: 96,
    height: 96,
    description: 'Receptionist desk console tracking patient check-ins, tokens, and triage priority.',
  },
  // 4. Receptionist Application: Vitals Monitor Tablet
  {
    id: 'app-vitals',
    name: 'Vitals Monitor Console',
    category: 'reception-app',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 185 : 1095,
    defaultY: 235,
    width: 96,
    height: 96,
    description: 'Live telemetry telemetry app for heart rate, SpO2, and temperature readings.',
  },
  // 5. Minecraft Grass Block
  {
    id: 'mc-grass',
    name: 'Grass Block',
    category: 'minecraft-block',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 210 : 1070,
    defaultY: 365,
    width: 88,
    height: 88,
    description: 'A classic Minecraft Grass Block with lush green top and rich dirt texture.',
  },
  // 6. Minecraft Diamond Ore Block
  {
    id: 'mc-diamond-ore',
    name: 'Diamond Ore',
    category: 'minecraft-block',
    defaultX: 75,
    defaultY: 365,
    width: 88,
    height: 88,
    description: 'Deepslate Diamond Ore sparkling with rare bright cyan gems.',
  },
  // 7. Minecraft TNT Block
  {
    id: 'mc-tnt',
    name: 'TNT Block',
    category: 'minecraft-block',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 225 : 1055,
    defaultY: 485,
    width: 84,
    height: 84,
    description: 'Explosive TNT block with fuse. Click to trigger sound & wobble!',
  },
  // 8. Minecraft Crafting Table
  {
    id: 'mc-crafting',
    name: 'Crafting Table',
    category: 'minecraft-block',
    defaultX: 68,
    defaultY: 495,
    width: 84,
    height: 84,
    description: 'Oak Crafting Table with tools carved on the sides.',
  },
  // 9. Minecraft Diamond Sword
  {
    id: 'mc-diamond-sword',
    name: 'Diamond Sword',
    category: 'minecraft-tool',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 180 : 1100,
    defaultY: 600,
    width: 92,
    height: 92,
    description: 'Legendary Diamond Sword (+7 Attack Damage). Drag or swing it around!',
  },
  // 10. Minecraft Diamond Pickaxe
  {
    id: 'mc-diamond-pickaxe',
    name: 'Diamond Pickaxe',
    category: 'minecraft-tool',
    defaultX: 75,
    defaultY: 615,
    width: 92,
    height: 92,
    description: 'Fast mining Diamond Pickaxe. Perfect for harvesting obsidian and ores.',
  },
];

export const SpatialBackground: React.FC<SpatialBackgroundProps> = memo(
  function SpatialBackground({ reducedMotion = false, isSpeaking = false, onBlockInteract, onLaunchApp }) {
    const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
    const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(() => {
      const initial: Record<string, { x: number; y: number }> = {};
      INITIAL_ITEMS.forEach((it) => {
        initial[it.id] = { x: it.defaultX, y: it.defaultY };
      });
      return initial;
    });

    const [activeTool, setActiveTool] = useState<string | null>(null);
    const [interactionToast, setInteractionToast] = useState<string | null>(null);
    const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Dragging ref state to avoid excessive re-renders during drag (Vercel React Best Practices)
    const dragRef = useRef<{
      activeId: string | null;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      hasMoved: boolean;
    }>({
      activeId: null,
      startX: 0,
      startY: 0,
      origX: 0,
      origY: 0,
      hasMoved: false,
    });

    // Parallax background cursor effect (passive listener)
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

    // Show temporary feedback toast when interacting
    const showToast = useCallback((msg: string) => {
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
      setInteractionToast(msg);
      toastTimeoutRef.current = setTimeout(() => {
        setInteractionToast(null);
      }, 2600);
    }, []);

    // Pointer Down (Start Dragging or prepare click)
    const handlePointerDown = (id: string, e: React.PointerEvent) => {
      e.stopPropagation();
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);

      const curPos = positions[id] || { x: 0, y: 0 };
      dragRef.current = {
        activeId: id,
        startX: e.clientX,
        startY: e.clientY,
        origX: curPos.x,
        origY: curPos.y,
        hasMoved: false,
      };
    };

    // Pointer Move (Dragging)
    const handlePointerMove = (e: React.PointerEvent) => {
      const { activeId, startX, startY, origX, origY } = dragRef.current;
      if (!activeId) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragRef.current.hasMoved = true;
      }

      setPositions((prev) => ({
        ...prev,
        [activeId]: {
          x: Math.max(10, Math.min(window.innerWidth - 100, origX + dx)),
          y: Math.max(10, Math.min(window.innerHeight - 100, origY + dy)),
        },
      }));
    };

    // Pointer Up (End Dragging or Trigger Click Interaction)
    const handlePointerUp = (id: string, e: React.PointerEvent) => {
      const { activeId, hasMoved } = dragRef.current;
      if (activeId === id) {
        dragRef.current.activeId = null;

        if (!hasMoved) {
          handleItemClick(id);
        }
      }
    };

    // Synthesize interactive audio feedback with Web Audio API
    const playInteractionSound = (type: 'medikit' | 'backpack' | 'app' | 'dirt' | 'stone' | 'anvil' | 'sword' | 'tnt') => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();

        if (type === 'medikit') {
          // Double medical ping / heart chime
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
          osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.22);
        } else if (type === 'backpack') {
          // Zipper / buckle snap
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(260, ctx.currentTime);
          osc.frequency.linearRampToValueAtTime(480, ctx.currentTime + 0.08);
          gain.gain.setValueAtTime(0.25, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.16);
        } else if (type === 'app') {
          // Digital tablet UI beep
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.22, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.14);
        } else if (type === 'dirt') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(120, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.12);
          gain.gain.setValueAtTime(0.3, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.12);
        } else if (type === 'sword') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(540, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.16);
          gain.gain.setValueAtTime(0.25, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.16);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.16);
        } else if (type === 'stone' || type === 'anvil') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.18);
          gain.gain.setValueAtTime(0.28, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.18);
        } else if (type === 'tnt') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(320, ctx.currentTime);
          osc.frequency.linearRampToValueAtTime(650, ctx.currentTime + 0.14);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.14);
        }
      } catch (err) {
        console.warn('Web Audio error:', err);
      }
    };

    const handleItemClick = (id: string) => {
      const item = INITIAL_ITEMS.find((it) => it.id === id);
      if (!item) return;

      if (id === 'med-kit') {
        playInteractionSound('medikit');
        showToast('🩹 Emergency Medikit Opened: Bandages, antiseptic & burn gel ready.');
        onBlockInteract?.('Emergency Medikit', 'opened');
      } else if (id === 'med-backpack') {
        playInteractionSound('backpack');
        showToast('🎒 Companion Backpack Unzipped: Oxygen canister & thermal blankets checked.');
        onBlockInteract?.('Care Backpack', 'unzipped');
      } else if (id === 'app-queue') {
        playInteractionSound('app');
        showToast('📋 Reception Queue App: 4 patients waiting • Next Token #A-14.');
        onBlockInteract?.('Patient Queue App', 'opened');
        onLaunchApp?.('queue');
      } else if (id === 'app-vitals') {
        playInteractionSound('app');
        showToast('💓 Vitals Telemetry Console: Pulse 74 bpm • SpO2 99% • Normal.');
        onBlockInteract?.('Vitals Monitor App', 'opened');
        onLaunchApp?.('vitals');
      } else if (id === 'mc-grass') {
        playInteractionSound('dirt');
        showToast('🌱 Grass Block harvested! (+1 Dirt)');
        onBlockInteract?.('Grass Block', 'harvested');
      } else if (id === 'mc-diamond-ore') {
        playInteractionSound('stone');
        showToast('💎 Diamond Ore mined! (+1 Shiny Diamond)');
        onBlockInteract?.('Diamond Ore', 'mined');
      } else if (id === 'mc-tnt') {
        playInteractionSound('tnt');
        showToast('💥 TNT Activated! *sssssss* ... BOOM!');
        onBlockInteract?.('TNT Block', 'ignited');
      } else if (id === 'mc-crafting') {
        playInteractionSound('dirt');
        showToast('🛠️ Opened Crafting Table (3x3 grid)');
        onBlockInteract?.('Crafting Table', 'opened');
      } else if (id === 'mc-diamond-sword') {
        playInteractionSound('sword');
        setActiveTool('sword');
        showToast('⚔️ Equipped Diamond Sword! Critical hit ready.');
        onBlockInteract?.('Diamond Sword', 'equipped');
      } else if (id === 'mc-diamond-pickaxe') {
        playInteractionSound('anvil');
        setActiveTool('pickaxe');
        showToast('⛏️ Equipped Diamond Pickaxe! Efficiency V activated.');
        onBlockInteract?.('Diamond Pickaxe', 'equipped');
      }
    };

    // Reset layout button
    const handleResetPositions = () => {
      const reset: Record<string, { x: number; y: number }> = {};
      INITIAL_ITEMS.forEach((it) => {
        reset[it.id] = { x: it.defaultX, y: it.defaultY };
      });
      setPositions(reset);
      showToast('🔄 Reset all objects to default floating positions.');
    };

    const { x, y } = mouseOffset;

    return (
      <div
        aria-hidden="false"
        className="fixed inset-0 overflow-hidden z-0 select-none pointer-events-auto"
        style={{ perspective: '1200px' }}
        onPointerMove={handlePointerMove}
      >
        {/* Subtle Ambient Depth Grid */}
        <div
          className="absolute inset-0 opacity-[0.35] transition-transform duration-700 ease-out pointer-events-none"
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

        {/* Top Controls / Reset Pill */}
        <div className="fixed top-16 right-6 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetPositions}
            title="Reset positions of all movable items"
            className="px-2.5 py-1 rounded-full bg-surface-container-lowest/80 backdrop-blur-md border border-primary/20 text-[11px] font-semibold text-primary hover:bg-primary hover:text-white transition-all shadow-sm flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[13px]">restart_alt</span>
            <span>Reset Objects</span>
          </button>
        </div>

        {/* Interactive Notification / Toast */}
        {interactionToast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 bg-surface-container-lowest/95 backdrop-blur-md border border-primary/25 px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-bold text-on-surface animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-secondary animate-ping" />
            <span>{interactionToast}</span>
          </div>
        )}

        {/* ========================================================
            MOVABLE 3D ITEMS: MEDIKIT, BACKPACK, APPS, MINECRAFT
           ======================================================== */}
        {INITIAL_ITEMS.map((item) => {
          const pos = positions[item.id] || { x: item.defaultX, y: item.defaultY };
          const isSelectedTool = activeTool && item.id.includes(activeTool);

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              aria-label={`${item.name} - Drag to move or click to interact`}
              onPointerDown={(e) => handlePointerDown(item.id, e)}
              onPointerUp={(e) => handlePointerUp(item.id, e)}
              className={`absolute cursor-grab active:cursor-grabbing touch-none transition-transform duration-75 select-none group z-10 ${
                isSelectedTool ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface' : ''
              }`}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                width: `${item.width}px`,
                height: `${item.height}px`,
                transform: `translate3d(${x * 6}px, ${y * 6}px, 0)`,
              }}
              title={`${item.name} (Drag me anywhere or click to interact)`}
            >
              {/* ---------------- 1. EMERGENCY MEDIKIT (3D Case with Cross) ---------------- */}
              {item.id === 'med-kit' && (
                <div className="w-full h-full drop-shadow-[0_16px_32px_rgba(239,68,68,0.35)] group-hover:scale-110 active:scale-95 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <defs>
                      <linearGradient id="medikitBody" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#f3f4f6" />
                      </linearGradient>
                      <linearGradient id="medikitCross" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="100%" stopColor="#dc2626" />
                      </linearGradient>
                      <linearGradient id="medikitHandle" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#d1d5db" />
                        <stop offset="100%" stopColor="#9ca3af" />
                      </linearGradient>
                    </defs>

                    {/* Carry Handle on top */}
                    <path
                      d="M 36 24 C 36 14, 64 14, 64 24"
                      fill="none"
                      stroke="url(#medikitHandle)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />

                    {/* Case Body */}
                    <rect
                      x="14"
                      y="24"
                      width="72"
                      height="58"
                      rx="14"
                      fill="url(#medikitBody)"
                      stroke="#e5e7eb"
                      strokeWidth="2.5"
                    />

                    {/* Red Accent Trim Strip */}
                    <rect x="14" y="50" width="72" height="6" fill="#fee2e2" />

                    {/* Latches */}
                    <rect x="26" y="47" width="8" height="12" rx="2" fill="#9ca3af" />
                    <rect x="66" y="47" width="8" height="12" rx="2" fill="#9ca3af" />

                    {/* Center Medical Cross Symbol */}
                    <rect x="44" y="32" width="12" height="42" rx="3" fill="url(#medikitCross)" />
                    <rect x="29" y="47" width="42" height="12" rx="3" fill="url(#medikitCross)" />

                    {/* Inner Cross Highlight */}
                    <circle cx="50" cy="53" r="3" fill="#ffffff" opacity="0.9" />
                  </svg>
                </div>
              )}

              {/* ---------------- 2. CARE COMPANION BACKPACK (3D Rucksack) ---------------- */}
              {item.id === 'med-backpack' && (
                <div className="w-full h-full drop-shadow-[0_16px_32px_rgba(92,76,179,0.32)] group-hover:scale-110 active:scale-95 transition-transform">
                  <svg viewBox="0 0 100 110" width="100%" height="100%">
                    <defs>
                      <linearGradient id="packMain" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#4f46e5" />
                      </linearGradient>
                      <linearGradient id="packPocket" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                      <linearGradient id="packStrap" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#312e81" />
                        <stop offset="100%" stopColor="#4338ca" />
                      </linearGradient>
                    </defs>

                    {/* Top Loop Handle */}
                    <path
                      d="M 38 18 C 38 8, 62 8, 62 18"
                      fill="none"
                      stroke="#312e81"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />

                    {/* Main Body */}
                    <rect
                      x="18"
                      y="18"
                      width="64"
                      height="74"
                      rx="18"
                      fill="url(#packMain)"
                      stroke="#4338ca"
                      strokeWidth="2"
                    />

                    {/* Top Flap Cover */}
                    <path
                      d="M 22 22 Q 50 36 78 22 L 78 36 Q 50 48 22 36 Z"
                      fill="#4338ca"
                      opacity="0.9"
                    />

                    {/* Front Zipper Pocket */}
                    <rect
                      x="26"
                      y="46"
                      width="48"
                      height="38"
                      rx="10"
                      fill="url(#packPocket)"
                      stroke="#a5b4fc"
                      strokeWidth="1.5"
                    />

                    {/* Metallic Zipper Pull */}
                    <line x1="32" y1="50" x2="68" y2="50" stroke="#e0e7ff" strokeWidth="2" strokeDasharray="3 2" />
                    <circle cx="50" cy="50" r="3" fill="#fbbf24" />

                    {/* Medical / Care Badge on front pocket */}
                    <circle cx="50" cy="67" r="8" fill="#ffffff" />
                    <rect x="48" y="62" width="4" height="10" rx="1" fill="#ef4444" />
                    <rect x="45" y="65" width="10" height="4" rx="1" fill="#ef4444" />

                    {/* Side Bottle / Sensor Mesh Pockets */}
                    <rect x="12" y="52" width="7" height="26" rx="3" fill="#3730a3" opacity="0.8" />
                    <rect x="81" y="52" width="7" height="26" rx="3" fill="#3730a3" opacity="0.8" />
                  </svg>
                </div>
              )}

              {/* ---------------- 3. RECEPTIONIST APP: PATIENT QUEUE & REGISTRY TABLET ---------------- */}
              {item.id === 'app-queue' && (
                <div className="w-full h-full drop-shadow-[0_16px_32px_rgba(6,107,87,0.32)] group-hover:scale-110 active:scale-95 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <defs>
                      <linearGradient id="tabBezel" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1e293b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                      <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#047857" />
                        <stop offset="100%" stopColor="#065f46" />
                      </linearGradient>
                    </defs>

                    {/* Tablet Outer Body */}
                    <rect
                      x="10"
                      y="14"
                      width="80"
                      height="72"
                      rx="12"
                      fill="url(#tabBezel)"
                      stroke="#334155"
                      strokeWidth="2"
                    />

                    {/* Display Screen */}
                    <rect
                      x="16"
                      y="20"
                      width="68"
                      height="60"
                      rx="8"
                      fill="url(#screenGrad)"
                    />

                    {/* Top Status Bar on Tablet */}
                    <rect x="20" y="24" width="22" height="4" rx="2" fill="#a7f3d0" opacity="0.9" />
                    <circle cx="78" cy="26" r="2.5" fill="#34d399" />

                    {/* Queue Token Badge */}
                    <rect x="20" y="32" width="28" height="14" rx="4" fill="#064e3b" />
                    <text x="24" y="42" fill="#6ee7b7" fontSize="8" fontWeight="bold" fontFamily="monospace">
                      #A-14
                    </text>

                    {/* Patient Rows UI List */}
                    <rect x="20" y="50" width="60" height="6" rx="2" fill="#10b981" opacity="0.6" />
                    <rect x="20" y="59" width="46" height="6" rx="2" fill="#10b981" opacity="0.4" />
                    <rect x="20" y="68" width="54" height="6" rx="2" fill="#10b981" opacity="0.3" />

                    {/* Live Pulse Indicator */}
                    <circle cx="74" cy="39" r="3.5" fill="#34d399" className="animate-pulse" />
                  </svg>
                </div>
              )}

              {/* ---------------- 4. RECEPTIONIST APP: VITALS TELEMETRY CONSOLE ---------------- */}
              {item.id === 'app-vitals' && (
                <div className="w-full h-full drop-shadow-[0_16px_32px_rgba(244,63,94,0.32)] group-hover:scale-110 active:scale-95 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <defs>
                      <linearGradient id="vitalsBezel" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#18181b" />
                        <stop offset="100%" stopColor="#09090b" />
                      </linearGradient>
                      <linearGradient id="vitalsScreen" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1e1b4b" />
                        <stop offset="100%" stopColor="#0f172a" />
                      </linearGradient>
                    </defs>

                    {/* Monitor Outer Shell */}
                    <rect
                      x="10"
                      y="14"
                      width="80"
                      height="72"
                      rx="12"
                      fill="url(#vitalsBezel)"
                      stroke="#27272a"
                      strokeWidth="2"
                    />

                    {/* LCD Screen */}
                    <rect
                      x="16"
                      y="20"
                      width="68"
                      height="60"
                      rx="8"
                      fill="url(#vitalsScreen)"
                    />

                    {/* Heart Rate Metric */}
                    <text x="20" y="32" fill="#fb7185" fontSize="8" fontWeight="bold">
                      HR: 74 bpm
                    </text>
                    <text x="56" y="32" fill="#38bdf8" fontSize="8" fontWeight="bold">
                      SpO2: 99%
                    </text>

                    {/* Animated ECG Heartbeat Graph Line */}
                    <path
                      d="M 18 52 L 32 52 L 36 42 L 40 64 L 45 34 L 50 56 L 54 52 L 80 52"
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Mini Grid in Screen */}
                    <line x1="16" y1="42" x2="84" y2="42" stroke="#312e81" strokeWidth="0.8" strokeDasharray="2 3" />
                    <line x1="16" y1="62" x2="84" y2="62" stroke="#312e81" strokeWidth="0.8" strokeDasharray="2 3" />

                    {/* Normal Status Tag */}
                    <rect x="20" y="68" width="30" height="7" rx="3" fill="#065f46" />
                    <text x="24" y="74" fill="#a7f3d0" fontSize="6" fontWeight="bold">
                      STABLE
                    </text>
                  </svg>
                </div>
              )}

              {/* ---------------- 5. MINECRAFT GRASS BLOCK ---------------- */}
              {item.id === 'mc-grass' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(56,128,45,0.4)] group-hover:scale-110 active:rotate-3 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <polygon points="50,12 88,32 50,52 12,32" fill="#5b8731" stroke="#3d5e1e" strokeWidth="1.5" />
                    <polygon points="50,22 62,28 50,34 38,28" fill="#74a838" />
                    <polygon points="68,26 78,31 72,34 62,29" fill="#84bd3f" />
                    <polygon points="26,27 36,32 30,35 20,30" fill="#4d7329" />

                    <polygon points="12,32 50,52 50,92 12,72" fill="#866043" stroke="#5a3d28" strokeWidth="1.5" />
                    <polygon points="12,32 50,52 50,59 40,54 36,60 28,52 20,58 12,50" fill="#4d7329" />
                    <rect x="22" y="66" width="6" height="5" fill="#5a3d28" />
                    <rect x="36" y="74" width="7" height="6" fill="#a07452" />

                    <polygon points="50,52 88,32 88,72 50,92" fill="#6d4c33" stroke="#482e1d" strokeWidth="1.5" />
                    <polygon points="50,52 88,32 88,48 80,54 74,48 66,57 58,52 50,59" fill="#3d5e1e" />
                    <rect x="62" y="68" width="6" height="5" fill="#482e1d" />
                    <rect x="74" y="60" width="7" height="6" fill="#866043" />
                  </svg>
                </div>
              )}

              {/* ---------------- 6. MINECRAFT DIAMOND ORE BLOCK ---------------- */}
              {item.id === 'mc-diamond-ore' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(45,212,191,0.45)] group-hover:scale-110 active:-rotate-3 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <polygon points="50,12 88,32 50,52 12,32" fill="#757575" stroke="#424242" strokeWidth="1.5" />
                    <polygon points="46,26 56,31 50,34 40,29" fill="#2dd4bf" />
                    <polygon points="68,26 76,30 72,33 64,29" fill="#5eead4" />

                    <polygon points="12,32 50,52 50,92 12,72" fill="#616161" stroke="#424242" strokeWidth="1.5" />
                    <polygon points="24,48 38,55 34,64 20,57" fill="#14b8a6" />
                    <polygon points="26,50 34,54 32,60 24,56" fill="#ccfbf1" />
                    <rect x="36" y="72" width="7" height="8" fill="#2dd4bf" />

                    <polygon points="50,52 88,32 88,72 50,92" fill="#424242" stroke="#212121" strokeWidth="1.5" />
                    <polygon points="62,50 76,43 80,51 66,58" fill="#0d9488" />
                    <polygon points="64,52 72,48 76,53 68,57" fill="#99f6e4" />
                    <rect x="58" y="70" width="8" height="7" fill="#2dd4bf" />
                  </svg>
                </div>
              )}

              {/* ---------------- 7. MINECRAFT TNT BLOCK ---------------- */}
              {item.id === 'mc-tnt' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(239,68,68,0.45)] group-hover:scale-110 active:scale-125 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <polygon points="50,12 88,32 50,52 12,32" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
                    <polygon points="46,28 54,32 50,36 42,32" fill="#e5e7eb" />
                    <circle cx="48" cy="27" r="3" fill="#1f2937" />
                    <line x1="48" y1="27" x2="48" y2="18" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />

                    <polygon points="12,32 50,52 50,92 12,72" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
                    <polygon points="12,48 50,68 50,78 12,58" fill="#ffffff" />
                    <text x="22" y="68" fill="#000000" fontSize="10" fontWeight="900" fontFamily="monospace" transform="skewY(27)">
                      TNT
                    </text>

                    <polygon points="50,52 88,32 88,72 50,92" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1.5" />
                    <polygon points="50,68 88,48 88,58 50,78" fill="#e5e7eb" />
                    <text x="56" y="94" fill="#000000" fontSize="10" fontWeight="900" fontFamily="monospace" transform="skewY(-27)">
                      TNT
                    </text>
                  </svg>
                </div>
              )}

              {/* ---------------- 8. MINECRAFT CRAFTING TABLE ---------------- */}
              {item.id === 'mc-crafting' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(180,83,9,0.4)] group-hover:scale-110 active:rotate-2 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <polygon points="50,12 88,32 50,52 12,32" fill="#a16207" stroke="#713f12" strokeWidth="1.5" />
                    <line x1="37" y1="25" x2="75" y2="45" stroke="#713f12" strokeWidth="1" />
                    <line x1="25" y1="39" x2="63" y2="19" stroke="#713f12" strokeWidth="1" />
                    <polygon points="50,18 78,33 50,47 22,33" fill="none" stroke="#ca8a04" strokeWidth="1.5" />

                    <polygon points="12,32 50,52 50,92 12,72" fill="#854d0e" stroke="#583107" strokeWidth="1.5" />
                    <rect x="22" y="52" width="16" height="22" fill="#713f12" opacity="0.6" />
                    <line x1="24" y1="56" x2="36" y2="68" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />

                    <polygon points="50,52 88,32 88,72 50,92" fill="#713f12" stroke="#451a03" strokeWidth="1.5" />
                    <rect x="60" y="52" width="16" height="22" fill="#583107" opacity="0.6" />
                    <circle cx="68" cy="63" r="4" fill="#d1d5db" />
                  </svg>
                </div>
              )}

              {/* ---------------- 9. MINECRAFT DIAMOND SWORD ---------------- */}
              {item.id === 'mc-diamond-sword' && (
                <div className="w-full h-full drop-shadow-[0_14px_28px_rgba(45,212,191,0.5)] group-hover:scale-115 active:rotate-45 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <rect x="80" y="12" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="72" y="20" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="64" y="28" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="56" y="36" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="48" y="44" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />

                    <rect x="76" y="16" width="4" height="4" fill="#ffffff" />
                    <rect x="68" y="24" width="4" height="4" fill="#ffffff" />
                    <rect x="60" y="32" width="4" height="4" fill="#ffffff" />

                    <rect x="40" y="52" width="8" height="8" fill="#0d9488" stroke="#115e59" strokeWidth="1" />
                    <rect x="48" y="52" width="8" height="8" fill="#14b8a6" stroke="#115e59" strokeWidth="1" />
                    <rect x="40" y="44" width="8" height="8" fill="#14b8a6" stroke="#115e59" strokeWidth="1" />
                    <rect x="32" y="60" width="8" height="8" fill="#0f766e" />
                    <rect x="56" y="36" width="8" height="8" fill="#0f766e" />

                    <rect x="32" y="60" width="8" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="1" />
                    <rect x="24" y="68" width="8" height="8" fill="#a16207" stroke="#451a03" strokeWidth="1" />

                    <rect x="16" y="76" width="8" height="8" fill="#0d9488" stroke="#115e59" strokeWidth="1" />
                  </svg>
                </div>
              )}

              {/* ---------------- 10. MINECRAFT DIAMOND PICKAXE ---------------- */}
              {item.id === 'mc-diamond-pickaxe' && (
                <div className="w-full h-full drop-shadow-[0_14px_28px_rgba(45,212,191,0.5)] group-hover:scale-115 active:-rotate-45 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    <rect x="76" y="12" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="68" y="16" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="60" y="24" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="52" y="32" width="8" height="8" fill="#14b8a6" stroke="#0f766e" strokeWidth="1" />
                    <rect x="80" y="20" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="84" y="28" width="8" height="8" fill="#0d9488" stroke="#0f766e" strokeWidth="1" />
                    <rect x="44" y="36" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="36" y="40" width="8" height="8" fill="#0d9488" stroke="#0f766e" strokeWidth="1" />

                    <rect x="48" y="44" width="8" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="1" />
                    <rect x="40" y="52" width="8" height="8" fill="#a16207" stroke="#451a03" strokeWidth="1" />
                    <rect x="32" y="60" width="8" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="1" />
                    <rect x="24" y="68" width="8" height="8" fill="#a16207" stroke="#451a03" strokeWidth="1" />
                    <rect x="16" y="76" width="8" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="1" />
                  </svg>
                </div>
              )}

              {/* Hover Badge with item name */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap bg-surface-container-lowest/90 border border-primary/20 px-2 py-0.5 rounded-lg text-[10px] font-bold text-on-surface shadow-md">
                {item.name}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);
