import React, { useEffect, useState, useRef, memo, useCallback } from 'react';

interface SpatialBackgroundProps {
  reducedMotion?: boolean;
  isSpeaking?: boolean;
  onBlockInteract?: (name: string, action: string) => void;
}

export type ItemCategory = 'glass' | 'minecraft-block' | 'minecraft-tool';

export interface InteractiveItem {
  id: string;
  name: string;
  category: ItemCategory;
  defaultX: number; // percentage or px
  defaultY: number;
  width: number;
  height: number;
  soundEffect?: string;
  description: string;
}

// Pre-defined set of 3D Glass aesthetic objects + Authentic Minecraft Blocks & Tools
const INITIAL_ITEMS: InteractiveItem[] = [
  // Glass Aesthetic 3D Objects
  {
    id: 'torus',
    name: 'Holographic Torus',
    category: 'glass',
    defaultX: 80,
    defaultY: 90,
    width: 140,
    height: 140,
    description: 'A smooth glass torus resonating with Lumi\'s neural frequency.',
  },
  {
    id: 'crystal',
    name: 'Emerald Crystal',
    category: 'glass',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 180 : 1100,
    defaultY: 100,
    width: 130,
    height: 130,
    description: 'Iridescent geometric prism refracting ambient light.',
  },
  // Minecraft Blocks
  {
    id: 'mc-grass',
    name: 'Grass Block',
    category: 'minecraft-block',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 220 : 1060,
    defaultY: 260,
    width: 90,
    height: 90,
    description: 'A classic Minecraft Grass Block with lush green top and rich dirt texture.',
  },
  {
    id: 'mc-diamond-ore',
    name: 'Diamond Ore',
    category: 'minecraft-block',
    defaultX: 85,
    defaultY: 260,
    width: 90,
    height: 90,
    description: 'Deepslate Diamond Ore sparkling with rare bright cyan gems.',
  },
  {
    id: 'mc-tnt',
    name: 'TNT Block',
    category: 'minecraft-block',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 240 : 1040,
    defaultY: 400,
    width: 88,
    height: 88,
    description: 'Explosive TNT block with fuse. Click to trigger sound & wobble!',
  },
  {
    id: 'mc-crafting',
    name: 'Crafting Table',
    category: 'minecraft-block',
    defaultX: 70,
    defaultY: 410,
    width: 88,
    height: 88,
    description: 'Oak Crafting Table with tools carved on the sides.',
  },
  // Minecraft Tools
  {
    id: 'mc-diamond-sword',
    name: 'Diamond Sword',
    category: 'minecraft-tool',
    defaultX: typeof window !== 'undefined' ? window.innerWidth - 190 : 1090,
    defaultY: 530,
    width: 95,
    height: 95,
    description: 'Legendary Diamond Sword (+7 Attack Damage). Drag or swing it around!',
  },
  {
    id: 'mc-diamond-pickaxe',
    name: 'Diamond Pickaxe',
    category: 'minecraft-tool',
    defaultX: 80,
    defaultY: 540,
    width: 95,
    height: 95,
    description: 'Fast mining Diamond Pickaxe. Perfect for harvesting obsidian and ores.',
  },
];

export const SpatialBackground: React.FC<SpatialBackgroundProps> = memo(
  function SpatialBackground({ reducedMotion = false, isSpeaking = false, onBlockInteract }) {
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

    // Show temporary feedback toast when interacting with Minecraft blocks/tools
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

        // If it was a quick tap/click rather than a drag
        if (!hasMoved) {
          handleItemClick(id);
        }
      }
    };

    // Audio click synthesizer for Minecraft block sounds using Web Audio API
    const playMinecraftSound = (type: 'dirt' | 'stone' | 'anvil' | 'sword' | 'tnt') => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();

        if (type === 'dirt') {
          // Soft thud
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
          // Sword swing swoosh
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
          // Crisp chime / pickaxe clink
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
          // TNT fuse hiss & pop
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

      if (id === 'mc-grass') {
        playMinecraftSound('dirt');
        showToast('🌱 Grass Block harvested! (+1 Dirt)');
        onBlockInteract?.('Grass Block', 'harvested');
      } else if (id === 'mc-diamond-ore') {
        playMinecraftSound('stone');
        showToast('💎 Diamond Ore mined! (+1 Shiny Diamond)');
        onBlockInteract?.('Diamond Ore', 'mined');
      } else if (id === 'mc-tnt') {
        playMinecraftSound('tnt');
        showToast('💥 TNT Activated! *sssssss* ... BOOM!');
        onBlockInteract?.('TNT Block', 'ignited');
      } else if (id === 'mc-crafting') {
        playMinecraftSound('dirt');
        showToast('🛠️ Opened Crafting Table (3x3 grid)');
        onBlockInteract?.('Crafting Table', 'opened');
      } else if (id === 'mc-diamond-sword') {
        playMinecraftSound('sword');
        setActiveTool('sword');
        showToast('⚔️ Equipped Diamond Sword! Critical hit ready.');
        onBlockInteract?.('Diamond Sword', 'equipped');
      } else if (id === 'mc-diamond-pickaxe') {
        playMinecraftSound('anvil');
        setActiveTool('pickaxe');
        showToast('⛏️ Equipped Diamond Pickaxe! Efficiency V activated.');
        onBlockInteract?.('Diamond Pickaxe', 'equipped');
      } else if (id === 'torus') {
        playMinecraftSound('stone');
        showToast('🔮 Holographic Torus pulsating with Lumi sync.');
      } else if (id === 'crystal') {
        playMinecraftSound('stone');
        showToast('✨ Emerald Prism energized.');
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
        {/* Subtle Ambient Depth Grid (Backdrop) */}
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

        {/* Top Controls / Tooltips Pill */}
        <div className="fixed top-16 right-6 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetPositions}
            title="Reset positions of all movable 3D & Minecraft items"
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
            MOVABLE 3D ITEMS & MINECRAFT BLOCKS / TOOLS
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
              {/* Item Render by Type */}
              {item.id === 'torus' && (
                <div className="w-full h-full drop-shadow-[0_16px_30px_rgba(92,76,179,0.35)] group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 200 200" width="100%" height="100%">
                    <defs>
                      <linearGradient id="bgTorusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.95" />
                        <stop offset="50%" stopColor="#C4B5FD" stopOpacity="0.75" />
                        <stop offset="100%" stopColor="#6366F1" stopOpacity="0.95" />
                      </linearGradient>
                      <radialGradient id="bgTorusShine" cx="30%" cy="25%" r="70%">
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#E0E7FF" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <circle cx="100" cy="100" r="76" fill="url(#bgTorusGrad)" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.85" />
                    <circle cx="100" cy="100" r="76" fill="url(#bgTorusShine)" />
                    <circle cx="100" cy="100" r="40" fill="rgba(250, 249, 254, 0.85)" stroke="#8B5CF6" strokeWidth="2.5" strokeOpacity="0.6" />
                    <path d="M 55 42 A 72 72 0 0 1 145 42" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeOpacity="0.9" />
                  </svg>
                </div>
              )}

              {item.id === 'crystal' && (
                <div className="w-full h-full drop-shadow-[0_16px_30px_rgba(6,107,87,0.3)] group-hover:scale-105 transition-transform">
                  <svg viewBox="0 0 160 160" width="100%" height="100%">
                    <defs>
                      <linearGradient id="bgFacetTop" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#059669" stopOpacity="0.75" />
                      </linearGradient>
                      <linearGradient id="bgFacetLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#0284C7" stopOpacity="0.65" />
                      </linearGradient>
                      <linearGradient id="bgFacetRight" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#C084FC" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.7" />
                      </linearGradient>
                      <linearGradient id="bgFacetBottom" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#047857" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.45" />
                      </linearGradient>
                    </defs>
                    <polygon points="80,12 140,70 80,98" fill="url(#bgFacetRight)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
                    <polygon points="80,12 20,70 80,98" fill="url(#bgFacetTop)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
                    <polygon points="20,70 80,98 80,150" fill="url(#bgFacetLeft)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.75" />
                    <polygon points="140,70 80,98 80,150" fill="url(#bgFacetBottom)" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.75" />
                    <circle cx="80" cy="98" r="4.5" fill="#FFFFFF" opacity="0.95" />
                  </svg>
                </div>
              )}

              {/* Minecraft 1: Grass Block (Isometric 3D Pixelated Voxel) */}
              {item.id === 'mc-grass' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(56,128,45,0.4)] group-hover:scale-110 active:rotate-3 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Top Grass Face (Isometric diamond) */}
                    <polygon points="50,12 88,32 50,52 12,32" fill="#5b8731" stroke="#3d5e1e" strokeWidth="1.5" />
                    {/* Top Grass pixel texture highlights */}
                    <polygon points="50,22 62,28 50,34 38,28" fill="#74a838" />
                    <polygon points="68,26 78,31 72,34 62,29" fill="#84bd3f" />
                    <polygon points="26,27 36,32 30,35 20,30" fill="#4d7329" />

                    {/* Left Dirt Face */}
                    <polygon points="12,32 50,52 50,92 12,72" fill="#866043" stroke="#5a3d28" strokeWidth="1.5" />
                    {/* Left Grass overhang drip */}
                    <polygon points="12,32 50,52 50,59 40,54 36,60 28,52 20,58 12,50" fill="#4d7329" />
                    {/* Left Dirt stones */}
                    <rect x="22" y="66" width="6" height="5" fill="#5a3d28" />
                    <rect x="36" y="74" width="7" height="6" fill="#a07452" />

                    {/* Right Dirt Face (Shadowed) */}
                    <polygon points="50,52 88,32 88,72 50,92" fill="#6d4c33" stroke="#482e1d" strokeWidth="1.5" />
                    {/* Right Grass overhang drip */}
                    <polygon points="50,52 88,32 88,48 80,54 74,48 66,57 58,52 50,59" fill="#3d5e1e" />
                    {/* Right Dirt stones */}
                    <rect x="62" y="68" width="6" height="5" fill="#482e1d" />
                    <rect x="74" y="60" width="7" height="6" fill="#866043" />
                  </svg>
                </div>
              )}

              {/* Minecraft 2: Diamond Ore Block */}
              {item.id === 'mc-diamond-ore' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(45,212,191,0.45)] group-hover:scale-110 active:-rotate-3 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Top Stone Face */}
                    <polygon points="50,12 88,32 50,52 12,32" fill="#757575" stroke="#424242" strokeWidth="1.5" />
                    {/* Top Diamond Flecks */}
                    <polygon points="46,26 56,31 50,34 40,29" fill="#2dd4bf" />
                    <polygon points="68,26 76,30 72,33 64,29" fill="#5eead4" />

                    {/* Left Stone Face */}
                    <polygon points="12,32 50,52 50,92 12,72" fill="#616161" stroke="#424242" strokeWidth="1.5" />
                    {/* Left Diamond Gems with glow */}
                    <polygon points="24,48 38,55 34,64 20,57" fill="#14b8a6" />
                    <polygon points="26,50 34,54 32,60 24,56" fill="#ccfbf1" />
                    <rect x="36" y="72" width="7" height="8" fill="#2dd4bf" />

                    {/* Right Stone Face (Darker) */}
                    <polygon points="50,52 88,32 88,72 50,92" fill="#424242" stroke="#212121" strokeWidth="1.5" />
                    {/* Right Diamond Gems */}
                    <polygon points="62,50 76,43 80,51 66,58" fill="#0d9488" />
                    <polygon points="64,52 72,48 76,53 68,57" fill="#99f6e4" />
                    <rect x="58" y="70" width="8" height="7" fill="#2dd4bf" />
                  </svg>
                </div>
              )}

              {/* Minecraft 3: TNT Block */}
              {item.id === 'mc-tnt' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(239,68,68,0.45)] group-hover:scale-110 active:scale-125 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Top Face */}
                    <polygon points="50,12 88,32 50,52 12,32" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="1.5" />
                    {/* Fuse & Center Cap */}
                    <polygon points="46,28 54,32 50,36 42,32" fill="#e5e7eb" />
                    <circle cx="48" cy="27" r="3" fill="#1f2937" />
                    <line x1="48" y1="27" x2="48" y2="18" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />

                    {/* Left Face */}
                    <polygon points="12,32 50,52 50,92 12,72" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
                    {/* TNT White Banner */}
                    <polygon points="12,48 50,68 50,78 12,58" fill="#ffffff" />
                    <text x="22" y="68" fill="#000000" fontSize="10" fontWeight="900" fontFamily="monospace" transform="skewY(27)">
                      TNT
                    </text>

                    {/* Right Face (Darker) */}
                    <polygon points="50,52 88,32 88,72 50,92" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1.5" />
                    {/* Right TNT White Banner */}
                    <polygon points="50,68 88,48 88,58 50,78" fill="#e5e7eb" />
                    <text x="56" y="94" fill="#000000" fontSize="10" fontWeight="900" fontFamily="monospace" transform="skewY(-27)">
                      TNT
                    </text>
                  </svg>
                </div>
              )}

              {/* Minecraft 4: Crafting Table Block */}
              {item.id === 'mc-crafting' && (
                <div className="w-full h-full drop-shadow-[0_12px_24px_rgba(180,83,9,0.4)] group-hover:scale-110 active:rotate-2 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Top 3x3 Crafting Grid */}
                    <polygon points="50,12 88,32 50,52 12,32" fill="#a16207" stroke="#713f12" strokeWidth="1.5" />
                    {/* 3x3 Grid pattern lines */}
                    <line x1="37" y1="25" x2="75" y2="45" stroke="#713f12" strokeWidth="1" />
                    <line x1="25" y1="39" x2="63" y2="19" stroke="#713f12" strokeWidth="1" />
                    {/* Grid border */}
                    <polygon points="50,18 78,33 50,47 22,33" fill="none" stroke="#ca8a04" strokeWidth="1.5" />

                    {/* Left Oak Side with Saw / Hammer icon */}
                    <polygon points="12,32 50,52 50,92 12,72" fill="#854d0e" stroke="#583107" strokeWidth="1.5" />
                    <rect x="22" y="52" width="16" height="22" fill="#713f12" opacity="0.6" />
                    <line x1="24" y1="56" x2="36" y2="68" stroke="#facc15" strokeWidth="2" strokeLinecap="round" />

                    {/* Right Oak Side with Shears / Tongs */}
                    <polygon points="50,52 88,32 88,72 50,92" fill="#713f12" stroke="#451a03" strokeWidth="1.5" />
                    <rect x="60" y="52" width="16" height="22" fill="#583107" opacity="0.6" />
                    <circle cx="68" cy="63" r="4" fill="#d1d5db" />
                  </svg>
                </div>
              )}

              {/* Minecraft 5: Diamond Sword */}
              {item.id === 'mc-diamond-sword' && (
                <div className="w-full h-full drop-shadow-[0_14px_28px_rgba(45,212,191,0.5)] group-hover:scale-115 active:rotate-45 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Blade angled 45 degrees from bottom-left to top-right */}
                    {/* Blade Tip */}
                    <rect x="80" y="12" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="72" y="20" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="64" y="28" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="56" y="36" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="48" y="44" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    {/* Blade Core Shimmer */}
                    <rect x="76" y="16" width="4" height="4" fill="#ffffff" />
                    <rect x="68" y="24" width="4" height="4" fill="#ffffff" />
                    <rect x="60" y="32" width="4" height="4" fill="#ffffff" />

                    {/* Crossguard (Hilt) */}
                    <rect x="40" y="52" width="8" height="8" fill="#0d9488" stroke="#115e59" strokeWidth="1" />
                    <rect x="48" y="52" width="8" height="8" fill="#14b8a6" stroke="#115e59" strokeWidth="1" />
                    <rect x="40" y="44" width="8" height="8" fill="#14b8a6" stroke="#115e59" strokeWidth="1" />
                    <rect x="32" y="60" width="8" height="8" fill="#0f766e" />
                    <rect x="56" y="36" width="8" height="8" fill="#0f766e" />

                    {/* Wooden Grip */}
                    <rect x="32" y="60" width="8" height="8" fill="#854d0e" stroke="#451a03" strokeWidth="1" />
                    <rect x="24" y="68" width="8" height="8" fill="#a16207" stroke="#451a03" strokeWidth="1" />

                    {/* Pommel */}
                    <rect x="16" y="76" width="8" height="8" fill="#0d9488" stroke="#115e59" strokeWidth="1" />
                  </svg>
                </div>
              )}

              {/* Minecraft 6: Diamond Pickaxe */}
              {item.id === 'mc-diamond-pickaxe' && (
                <div className="w-full h-full drop-shadow-[0_14px_28px_rgba(45,212,191,0.5)] group-hover:scale-115 active:-rotate-45 transition-transform">
                  <svg viewBox="0 0 100 100" width="100%" height="100%" shapeRendering="crispEdges">
                    {/* Curved Pickaxe Head */}
                    <rect x="76" y="12" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="68" y="16" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="60" y="24" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="52" y="32" width="8" height="8" fill="#14b8a6" stroke="#0f766e" strokeWidth="1" />
                    <rect x="80" y="20" width="8" height="8" fill="#2dd4bf" stroke="#0f766e" strokeWidth="1" />
                    <rect x="84" y="28" width="8" height="8" fill="#0d9488" stroke="#0f766e" strokeWidth="1" />
                    <rect x="44" y="36" width="8" height="8" fill="#5eead4" stroke="#0f766e" strokeWidth="1" />
                    <rect x="36" y="40" width="8" height="8" fill="#0d9488" stroke="#0f766e" strokeWidth="1" />

                    {/* Wooden Shaft / Handle (Diagonal) */}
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
