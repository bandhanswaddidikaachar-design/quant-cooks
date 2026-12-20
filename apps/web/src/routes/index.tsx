import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { QuantIdAuthControl } from "../components/auth/QuantIdAuthControl";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

// --- CRISP INLINE GEOMETRIC SVG ICONS (ZERO EMOJIS, HIGH-DPI) ---

function FlameMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="flameGrad" x1="6" y1="2" x2="22" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFA07A" />
          <stop offset="40%" stopColor="#FF6B35" />
          <stop offset="100%" stopColor="#D9381E" />
        </linearGradient>
        <linearGradient id="flameCore" x1="14" y1="12" x2="14" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFA07A" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      {/* Precision Cut Flame Geometry */}
      <path
        d="M14 2.5C14 2.5 17.5 7.5 17.5 11C17.5 12.3 17 13.5 16.2 14.4C18.8 14 21.5 16.2 21.5 19C21.5 22.8 18.2 25.5 14 25.5C9.8 25.5 6.5 22.8 6.5 19C6.5 15 9.7 11.5 11.4 8.7C12.5 6.9 14 4.8 14 2.5Z"
        fill="url(#flameGrad)"
      />
      <path
        d="M14 13C14.8 14.5 16.2 16.5 16.2 18.5C16.2 19.8 15.2 20.8 14 20.8C12.8 20.8 11.8 19.8 11.8 18.5C11.8 16.5 13.2 14.5 14 13Z"
        fill="url(#flameCore)"
      />
    </svg>
  );
}

function ChevronRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3.5L10.5 8L6 12.5" />
    </svg>
  );
}

function PlayIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 2.5V13.5L13.5 8L4 2.5Z" />
    </svg>
  );
}

function PauseIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 3H6.5V13H4V3ZM9.5 3H12V13H9.5V3Z" />
    </svg>
  );
}

function FilmIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="2.18" ry="2.18" />
      <line x1="7" x2="7" y1="2" y2="22" />
      <line x1="17" x2="17" y1="2" y2="22" />
      <line x1="2" x2="22" y1="12" y2="12" />
      <line x1="2" x2="7" y1="7" y2="7" />
      <line x1="2" x2="7" y1="17" y2="17" />
      <line x1="17" x2="22" y1="17" y2="17" />
      <line x1="17" x2="22" y1="7" y2="7" />
    </svg>
  );
}

function LayersIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function CpuIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="16" height="16" x="4" y="4" rx="2" />
      <rect width="6" height="6" x="9" y="9" rx="1" />
      <path d="M15 2v2M9 2v2M20 15h2M20 9h2M9 20v2M15 20v2M2 9h2M2 15h2" />
    </svg>
  );
}

function AudioIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10v4M6 7v10M9 4v16M12 2v20M15 5v14M18 8v8M21 11v2" />
    </svg>
  );
}

function ShieldCheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CodeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  );
}

function SubtitlesIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="15" x="2" y="4.5" rx="2" />
      <path d="M7 15h4M15 15h2M7 11h10" />
    </svg>
  );
}

function ScissorsIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <line x1="20" x2="8.12" y1="4" y2="15.88" />
      <line x1="14.47" x2="20" y1="14.48" y2="20" />
      <line x1="8.12" x2="12" y1="8.12" y2="12" />
    </svg>
  );
}

// --- DATA STRUCTURES ---

interface TemplatePreset {
  id: string;
  name: string;
  badge: string;
  resolution: string;
  fps: string;
  aspectRatio: string;
  accent: string;
  description: string;
  features: string[];
}

const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "shorts_9_16",
    name: "TikTok / Reels 9:16 Shorts",
    badge: "Mobile Native",
    resolution: "1080x1920",
    fps: "60 fps",
    aspectRatio: "9:16 Vertical",
    accent: "#FF6B35",
    description: "Vertical frame geometry with safe-zone overlays, speech-to-text kinetic captions, dynamic zoom cuts, and high-engagement subtitle animations.",
    features: [
      "1080x1920 9:16 Portrait Safe Zones",
      "60fps Fluid Framerate Pipeline",
      "On-Device Kinetic Subtitles & Pop-ins",
      "Instant MP4/WebM Export (< 5 sec)"
    ]
  },
  {
    id: "youtube_16_9",
    name: "YouTube 16:9 Cinema",
    badge: "UHD Production",
    resolution: "3840x2160 (4K)",
    fps: "60 fps / 24 fps",
    aspectRatio: "16:9 Cinema",
    accent: "#1D9BF0",
    description: "Ultra-high-definition widescreen timeline with multi-cam sync, 3D LUT photometric color transform, chapter markers, and cinema sound staging.",
    features: [
      "3840x2160 4K Rec.709 Photometric Grade",
      "Multi-Track Nested Video Sequences",
      "3D LUT Color Science & Wheels",
      "AV1 Hardware Encode Acceleration"
    ]
  },
  {
    id: "podcast_split",
    name: "Podcast Split Screen",
    badge: "Multi-Cam Audio",
    resolution: "1920x1080 / 4K",
    fps: "30 fps",
    aspectRatio: "Dynamic Split",
    accent: "#00BA7C",
    description: "Automated speaker layout switches, live reactive audio waveform visualizer, loudness normalization to -16 LUFS, and stereo dialogue mastering.",
    features: [
      "Automated Multi-Cam Speaker Switching",
      "Realtime Reactive Audio Waveforms",
      "Stereo Mastering & -16 LUFS Limiter",
      "Individual Host & Guest Audio Stems"
    ]
  },
  {
    id: "kinetic_captions",
    name: "Subtitles & Kinetic Captions",
    badge: "AI Transcription",
    resolution: "Universal Canvas",
    fps: "60 fps",
    aspectRatio: "Responsive",
    accent: "#C084FC",
    description: "On-device speech recognition generating frame-accurate SRT/VTT with customizable typography, pop-in transforms, and highlight keyframes.",
    features: [
      "Zero-Upload Local Whisper Model",
      "Word-by-Word Highlight Animation",
      "Custom Bezier Keyframe Curves",
      "Multi-Language Export (SRT / VTT)"
    ]
  }
];

type EngineCategory =
  | "ALL"
  | "TIMELINE_AUDIO"
  | "PHOTO_VECTOR_3D"
  | "DESIGN_CAD"
  | "DOCS_CRAFTER";

interface ArtCraftEngine {
  id: string;
  crate: string;
  name: string;
  role: string;
  category: Exclude<EngineCategory, "ALL">;
  memoryMb: number;
  description: string;
  capabilities: string[];
}

const ARTCRAFT_ENGINES: ArtCraftEngine[] = [
  {
    id: "quant-film",
    crate: "filmcraft-core",
    name: "Quant Film",
    role: "TIMELINE_CORE",
    category: "TIMELINE_AUDIO",
    memoryMb: 2048,
    description: "Multi-track frame compositing, optical flow re-timing, alpha blending, and 120,000 tick/second integer-time frame arithmetic.",
    capabilities: ["Multi-Track Blending", "120k Ticks/Sec Frame Math", "Optical Flow Interpolation"]
  },
  {
    id: "quant-motion",
    crate: "effectcraft-core",
    name: "Quant Motion",
    role: "VIDEO_EFFECT",
    category: "TIMELINE_AUDIO",
    memoryMb: 2048,
    description: "Procedural keyframe physics, spring kinematics, particle simulations, spatial warp, and GPU motion blur shaders.",
    capabilities: ["Spring Dynamics Engine", "GPU Compute Shader Effects", "Multi-Axis Motion Blur"]
  },
  {
    id: "quant-animate",
    crate: "anicraft-core",
    name: "Quant Animate",
    role: "VIDEO_EFFECT",
    category: "TIMELINE_AUDIO",
    memoryMb: 1024,
    description: "Skeletal 2D deformation, inverse kinematics, vector tweening, morph targets, and native Lottie JSON runtime playback.",
    capabilities: ["Skeletal 2D Deformation", "Inverse Kinematics", "Lottie Vector Runtime"]
  },
  {
    id: "quant-sound",
    crate: "soundcraft-core",
    name: "Quant Sound",
    role: "AUDIO_DSP",
    category: "TIMELINE_AUDIO",
    memoryMb: 1024,
    description: "32-bit float audio DSP, 8-band parametric EQ, multi-band lookahead limiter, pitch-preserved speed retiming, and EBU R128 LUFS metering.",
    capabilities: ["32-Bit Float Audio Worklet", "8-Band Parametric EQ", "LUFS Loudness Normalization"]
  },
  {
    id: "quant-loop",
    crate: "loopcraft-core",
    name: "Quant Loop",
    role: "AUDIO_DSP",
    category: "TIMELINE_AUDIO",
    memoryMb: 1024,
    description: "Pattern beat maker, polyrhythmic step sequencer, sample slicing, and low-latency Rust music production studio.",
    capabilities: ["Step Sequencer Matrix", "Sample Slice & Stretch", "Stem Export to Timeline"]
  },
  {
    id: "quant-photo",
    crate: "photocraft-core",
    name: "Quant Photo",
    role: "GRAPHIC_OVERLAY",
    category: "PHOTO_VECTOR_3D",
    memoryMb: 1024,
    description: "High-bit-depth raster manipulation, RAW demosaicing, frequency separation, and nondestructive overlay masking.",
    capabilities: ["16-bit Float Raster Engine", "Nondestructive Layer Masks", "Healing & Brush Tools"]
  },
  {
    id: "quant-light",
    crate: "lightcraft-core",
    name: "Quant Light",
    role: "COLOR_PIPELINE",
    category: "PHOTO_VECTOR_3D",
    memoryMb: 1024,
    description: "Photometric color grading, 3D LUT (.cube) tetrahedral interpolation, ASC-CDL, HDR curves, and ACES color science.",
    capabilities: ["3D LUT Tetrahedral Interpolation", "Lift / Gamma / Gain Wheels", "ACES Color Space"]
  },
  {
    id: "quant-vector",
    crate: "vectorcraft-core",
    name: "Quant Vector",
    role: "GRAPHIC_OVERLAY",
    category: "PHOTO_VECTOR_3D",
    memoryMb: 512,
    description: "Infinite-resolution cubic Bezier geometry, boolean path operations, SVG rasterization, and kinetic title extrusion.",
    capabilities: ["Cubic Bezier Math", "Boolean Path Operations", "Hardware SVG Rasterizer"]
  },
  {
    id: "quant-texture",
    crate: "texturecraft-core",
    name: "Quant Texture",
    role: "MATERIAL_3D",
    category: "PHOTO_VECTOR_3D",
    memoryMb: 2048,
    description: "Real-time 3D mesh texture painting, multi-channel PBR brush projections, and seamless UV tile synthesis.",
    capabilities: ["3D PBR Brush Painting", "Normal & Roughness Channels", "UDIM Tile Pipeline"]
  },
  {
    id: "quant-material",
    crate: "materialcraft-core",
    name: "Quant Material",
    role: "MATERIAL_3D",
    category: "PHOTO_VECTOR_3D",
    memoryMb: 1024,
    description: "Node-based procedural 3D material graph designer compiling deterministic PBR shader maps for scene overlays.",
    capabilities: ["Procedural Node Graph", "Physically Based Shaders", "4K PBR Map Baking"]
  },
  {
    id: "quant-design",
    crate: "figcraft-core",
    name: "Quant Design",
    role: "GRAPHIC_OVERLAY",
    category: "DESIGN_CAD",
    memoryMb: 512,
    description: "Design token compilation, auto-layout constraints, responsive lower-thirds, and dynamic branding card generators.",
    capabilities: ["Obsidian Design Tokens", "Auto-Layout Framing", "Dynamic Lower-Thirds"]
  },
  {
    id: "quant-publish",
    crate: "designcraft-core",
    name: "Quant Publish",
    role: "GRAPHIC_OVERLAY",
    category: "DESIGN_CAD",
    memoryMb: 768,
    description: "Page layout and editorial composition, multi-aspect-ratio matrix delivery (16:9, 9:16, 1:1, 4:5), and print/video titles.",
    capabilities: ["Editorial Page Layout", "Multi-Aspect Matrix Delivery", "Hardware WebCodecs Export"]
  },
  {
    id: "quant-cad",
    crate: "cadcraft-core",
    name: "Quant CAD",
    role: "GRAPHIC_OVERLAY",
    category: "DESIGN_CAD",
    memoryMb: 2048,
    description: "Parametric boundary representations, geometric constraints, STEP/STL 3D overlays, and depth-buffer compositing.",
    capabilities: ["Parametric B-Rep Solids", "STEP / STL Mesh Parsing", "Depth-Buffer Video Blending"]
  },
  {
    id: "quant-craft",
    crate: "craft-anything-core",
    name: "Quant Craft",
    role: "APP_CRAFTER",
    category: "DOCS_CRAFTER",
    memoryMb: 1024,
    description: "Universal software architecture analyzer and interactive app crafter for building custom creative plug-ins and workflows.",
    capabilities: ["Codebase Architecture Map", "Custom Plugin Scaffolding", "Zero-Cloud Sandbox"]
  },
  {
    id: "quant-pdf",
    crate: "pdfcraft-core",
    name: "Quant PDF",
    role: "DOCUMENT_ENGINE",
    category: "DOCS_CRAFTER",
    memoryMb: 768,
    description: "Pure Rust PDF reader, vector page extractor, redaction engine, and script/storyboard annotation workspace.",
    capabilities: ["Pure Rust PDF Parser", "Vector Asset Extraction", "Storyboard Annotations"]
  },
  {
    id: "quant-word",
    crate: "wordcraft-core",
    name: "Quant Word",
    role: "DOCUMENT_ENGINE",
    category: "DOCS_CRAFTER",
    memoryMb: 512,
    description: "Clean-room rich-text word processor for video scripts, cue sheets, voiceover copy, and production briefs.",
    capabilities: ["Script & Cue Formatting", "Offline DOCX Interop", "Zero Telemetry Editing"]
  },
  {
    id: "quant-sheets",
    crate: "gridcraft-core",
    name: "Quant Sheets",
    role: "DOCUMENT_ENGINE",
    category: "DOCS_CRAFTER",
    memoryMb: 512,
    description: "Clean-room formula spreadsheet engine for shot lists, EDL timecode logs, render budgets, and production schedules.",
    capabilities: ["Deterministic Formula Engine", "Shot List & EDL Tables", "CSV / XLSX Export"]
  },
  {
    id: "quant-slides",
    crate: "deckcraft-core",
    name: "Quant Slides",
    role: "DOCUMENT_ENGINE",
    category: "DOCS_CRAFTER",
    memoryMb: 768,
    description: "Clean-room presentation and pitch deck composer exporting vector slides directly into video timeline chapters.",
    capabilities: ["Slide Deck Compositor", "Vector Transitions", "Direct Timeline Import"]
  }
];

// --- MAIN LANDING PAGE COMPONENT ---

function LandingPage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("shorts_9_16");
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentFrame, setCurrentFrame] = useState<number>(5058); // 00:01:24:18
  const [activeInspectorTab, setActiveInspectorTab] = useState<"color" | "transform" | "audio">("color");
  const [selectedEngineCategory, setSelectedEngineCategory] = useState<EngineCategory>("ALL");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showAllTemplates, setShowAllTemplates] = useState<boolean>(false);
  const [showAllApps, setShowAllApps] = useState<boolean>(false);

  // Playhead auto-scrub loop for interactive preview
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev >= 6400 ? 4600 : prev + 2));
    }, 33);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const formattedTimecode = useMemo(() => {
    const fps = 60;
    const totalSeconds = Math.floor(currentFrame / fps);
    const frames = currentFrame % fps;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}:${frames.toString().padStart(2, "0")}`;
  }, [currentFrame]);

  const filteredEngines = useMemo(() => {
    if (selectedEngineCategory === "ALL") return ARTCRAFT_ENGINES;
    return ARTCRAFT_ENGINES.filter((e) => e.category === selectedEngineCategory);
  }, [selectedEngineCategory]);

  return (
    <div className="min-h-screen bg-[#000000] text-[#EFF3F4] selection:bg-[#FF6B35] selection:text-white font-sans overflow-x-clip">
      {/* BACKGROUND LUXURY AMBIENCE */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-[#FF6B35]/12 via-[#1D9BF0]/5 to-transparent blur-3xl opacity-75" />
        <div className="absolute top-[800px] right-0 w-[600px] h-[600px] bg-[#1D9BF0]/5 blur-3xl rounded-full" />
        <div className="absolute top-[1600px] left-0 w-[700px] h-[700px] bg-[#FF6B35]/5 blur-3xl rounded-full" />
      </div>

      {/* --- 1. HEADER BAR --- */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#000000]/90 border-b border-[#2F3336]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-2 relative">
          {/* Brand Mark + Title */}
          <Link to="/" className="flex min-h-11 min-w-11 items-center gap-2 sm:gap-3 group shrink-0" onClick={() => setMobileMenuOpen(false)}>
            <div className="p-1 rounded-lg bg-[#16181C] border border-[#2F3336] group-hover:border-[#FF6B35]/60 transition-colors shadow-[0_0_15px_rgba(255,107,53,0.15)] shrink-0">
              <FlameMark className="w-6 h-6" />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-heading font-black tracking-tight text-base sm:text-lg text-[#EFF3F4] group-hover:text-white transition-colors whitespace-nowrap">
                  QuantCooks
                </span>
                <span className="hidden sm:inline px-1.5 py-0.5 rounded text-xs font-mono tracking-wider bg-[#16181C] border border-[#2F3336] text-[#9BA1A6]">
                  v0.3.0
                </span>
              </div>
              <span className="text-xs text-[#9BA1A6] font-mono -mt-1 hidden md:inline">
                Sovereign NLE Studio
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#9BA1A6]">
            <Link to="/projects" className="inline-flex min-h-11 items-center text-[#EFF3F4] hover:text-[#FF6B35] transition-colors">
              Projects
            </Link>
            <Link to="/create" className="inline-flex min-h-11 items-center text-[#EFF3F4] hover:text-[#FF6B35] transition-colors">
              AI Studio
            </Link>
            <a href="#features" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">
              Features
            </a>
            <a href="#templates" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">
              Templates
            </a>
            <a href="#engines" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">
              Quant Apps
            </a>
            <a href="#export-pipeline" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">
              Export
            </a>
          </nav>

          {/* Action / Primary Pill */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <QuantIdAuthControl />
            <Link
              to="/create"
              className="hidden lg:inline-flex min-h-11 items-center px-3.5 py-2 rounded-full bg-[#16181C] border border-[#2F3336] hover:border-[#FF6B35]/60 text-[#EFF3F4] text-xs font-medium transition-colors"
            >
              AI Studio
            </Link>

            <Link
              to="/editor"
              className="hidden md:inline-flex min-h-11 items-center gap-2 px-4 py-2 rounded-full bg-[#FF6B35] hover:bg-[#ff7b4b] text-[#0B0D0E] text-xs font-semibold shadow-[0_0_20px_rgba(255,107,53,0.35)] transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Open Editor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className="md:hidden inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[#16181C] border border-[#2F3336] text-[#EFF3F4] hover:border-[#FF6B35]/60 transition-colors"
            >
              {mobileMenuOpen ? (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile Menu Panel */}
          {mobileMenuOpen && (
            <div
              id="mobile-menu"
              className="md:hidden absolute left-0 right-0 top-full bg-[#0B0D0E] border-b border-[#2F3336] shadow-[0_20px_50px_rgba(0,0,0,0.8)] px-4 pt-2 pb-4 max-h-[calc(100vh-3.5rem)] overflow-y-auto"
            >
              <nav className="flex flex-col" aria-label="Mobile navigation">
                <Link to="/projects" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  Projects
                </Link>
                <Link to="/create" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  AI Studio
                </Link>
                <Link to="/editor" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  Open Editor
                </Link>
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  Features
                </a>
                <a href="#templates" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  Templates
                </a>
                <a href="#engines" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center px-2 rounded-lg text-sm font-medium text-[#EFF3F4] hover:bg-[#16181C] hover:text-[#FF6B35] transition-colors">
                  Quant Apps
                </a>
                <div className="mt-2 pt-3 border-t border-[#2F3336]">
                  <QuantIdAuthControl />
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* --- 2. HERO SECTION --- */}
      <section className="relative z-10 pt-8 pb-10 md:pt-20 md:pb-24 px-4 sm:px-6 lg:px-8 text-center max-w-7xl mx-auto">
        {/* Release Pill Badge */}
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 max-w-full px-3.5 py-1.5 rounded-full bg-[#16181C] border border-[#2F3336] shadow-inner mb-5 md:mb-8 text-xs font-mono text-[#EFF3F4] animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-[#FF6B35] animate-pulse shrink-0" />
          <span className="text-[#EFF3F4]">Quantrinity Creative Suite</span>
          <span className="text-[#9BA1A6] hidden sm:inline">·</span>
          <span className="text-[#FF6B35] font-semibold">Sovereign Video Editor v0.3.0</span>
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#EFF3F4] max-w-5xl mx-auto leading-[1.08] mb-4 md:mb-6 font-heading">
          Edit, Grade &amp; Render{" "}
          <span className="bg-gradient-to-r from-[#FF6B35] via-[#FF854D] to-[#FFA07A] bg-clip-text text-transparent">
            Without Limits.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="text-sm sm:text-xl text-[#9BA1A6] max-w-3xl mx-auto leading-relaxed mb-6 md:mb-10 font-normal">
          Professional multi-track timeline, WebCodecs hardware acceleration, 18 QuantCooks Rust/WASM applications, and zero cloud lock-in.
        </p>

        {/* Primary CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-2xl mx-auto mb-8 md:mb-16">
          <Link
            to="/editor"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FF6B35] hover:bg-[#ff7b4b] text-[#0B0D0E] text-sm font-semibold shadow-[0_0_30px_rgba(255,107,53,0.4)] transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlayIcon className="w-4 h-4 fill-current" />
            <span>Launch Editor</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>

          <Link
            to="/create"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#16181C] hover:bg-[#202327] border border-[#2F3336] hover:border-[#FF6B35] text-[#EFF3F4] text-sm font-medium transition-all"
          >
            <span>AI Studio</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            to="/projects"
            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#16181C] hover:bg-[#202327] border border-[#2F3336] hover:border-[#1D9BF0] text-[#EFF3F4] text-sm font-medium transition-all"
          >
            <LayersIcon className="w-4 h-4 text-[#1D9BF0]" />
            <span>Projects &amp; Blueprints</span>
          </Link>
        </div>

        {/* Metrics & Architecture Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-4xl mx-auto pt-5 md:pt-6 border-t border-[#2F3336]/60 text-left">
          <div className="p-3 sm:p-3.5 rounded-xl bg-[#16181C]/60 border border-[#2F3336]/70 min-w-0">
            <div className="text-[#FF6B35] font-mono text-xs font-semibold">Frame-Exact Sync</div>
            <div className="text-[#EFF3F4] text-sm font-medium">Pro-Grade Precision</div>
            <div className="text-xs text-[#9BA1A6]">Audio and video locked to the frame</div>
          </div>
          <div className="p-3 sm:p-3.5 rounded-xl bg-[#16181C]/60 border border-[#2F3336]/70 min-w-0">
            <div className="text-[#1D9BF0] font-mono text-xs font-semibold">WebCodecs GPU</div>
            <div className="text-[#EFF3F4] text-sm font-medium">Smooth 4K Playback</div>
            <div className="text-xs text-[#9BA1A6]">Hardware AV1, VP9 &amp; H.264 preview</div>
          </div>
          <div className="hidden sm:block p-3 sm:p-3.5 rounded-xl bg-[#16181C]/60 border border-[#2F3336]/70 min-w-0">
            <div className="text-[#00BA7C] font-mono text-xs font-semibold">18 Local Apps</div>
            <div className="text-[#EFF3F4] text-sm font-medium">Own Your Edits</div>
            <div className="text-xs text-[#9BA1A6]">No watermark, no cloud lock-in</div>
          </div>
          <div className="hidden sm:block p-3 sm:p-3.5 rounded-xl bg-[#16181C]/60 border border-[#2F3336]/70 min-w-0">
            <div className="text-[#A855F7] font-mono text-xs font-semibold">Yours to Keep</div>
            <div className="text-[#EFF3F4] text-sm font-medium">Permissive License</div>
            <div className="text-xs text-[#9BA1A6]">MIT &amp; LGPL-2.1, no GPL codec taint</div>
          </div>
        </div>
      </section>

      {/* --- 3. QUICK START TEMPLATE SELECTOR (INTERACTIVE CARDS) --- */}
      <section id="templates" className="relative z-10 scroll-mt-20 py-10 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-7 md:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16181C] border border-[#2F3336] text-xs font-mono text-[#1D9BF0] mb-3">
            <LayersIcon className="w-3.5 h-3.5" />
            <span>Instant Production Workflows</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#EFF3F4] font-heading">
            Quick Start Template Selector
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9BA1A6]">
            Tap any production blueprint to launch the editor with pre-configured timelines, canvas bounds, framerates, and color transforms.
          </p>
        </div>

        {/* 4 Interactive Template Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
          {TEMPLATE_PRESETS.map((tmpl, tmplIdx) => {
            const isSelected = selectedTemplate === tmpl.id;
            return (
              <div
                key={tmpl.id}
                onClick={() => setSelectedTemplate(tmpl.id)}
                className={`group min-w-0 flex-col justify-between p-4 sm:p-5 rounded-2xl bg-[#16181C] border transition-all duration-300 cursor-pointer relative overflow-hidden ${
                  tmplIdx >= 2 && !showAllTemplates ? "hidden md:flex" : "flex"
                } ${
                  isSelected
                    ? "border-[#FF6B35] shadow-[0_0_25px_rgba(255,107,53,0.2)] bg-[#16181C]"
                    : "border-[#2F3336] hover:border-[#3E4247] hover:bg-[#1a1d22]"
                }`}
              >
                {/* Accent top gradient stripe */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 transition-opacity"
                  style={{ backgroundColor: tmpl.accent, opacity: isSelected ? 1 : 0.4 }}
                />

                <div>
                  {/* Top Bar of Card */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span
                      className="px-2 py-0.5 rounded text-xs font-mono uppercase font-semibold"
                      style={{ backgroundColor: `${tmpl.accent}18`, color: tmpl.accent }}
                    >
                      {tmpl.badge}
                    </span>
                    <span className="text-xs font-mono text-[#9BA1A6]">{tmpl.aspectRatio}</span>
                  </div>

                  {/* Title & Resolution */}
                  <h3 className="text-lg font-bold text-[#EFF3F4] group-hover:text-white transition-colors mb-1 font-heading">
                    {tmpl.name}
                  </h3>
                  <div className="flex items-center gap-2 mb-3 text-xs font-mono text-[#9BA1A6]">
                    <span className="text-[#EFF3F4] font-medium">{tmpl.resolution}</span>
                    <span>·</span>
                    <span style={{ color: tmpl.accent }}>{tmpl.fps}</span>
                  </div>

                  <p className="text-xs text-[#9BA1A6] leading-relaxed mb-5">
                    {tmpl.description}
                  </p>

                  {/* Feature checklist */}
                  <div className="space-y-1.5 mb-6 pt-3 border-t border-[#2F3336]/60">
                    {tmpl.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-[#EFF3F4]/90">
                        <div
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: tmpl.accent }}
                        />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Direct Launch Button */}
                <Link
                  to="/editor"
                  search={{ template: tmpl.id } as any}
                  className={`w-full min-h-11 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    isSelected
                      ? "bg-[#FF6B35] text-[#0B0D0E] shadow-[0_0_15px_rgba(255,107,53,0.3)] hover:bg-[#ff7b4b]"
                      : "bg-[#202327] text-[#EFF3F4] hover:bg-[#26292E] border border-[#2F3336]"
                  }`}
                >
                  <span>Launch Preset</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
        <div className="md:hidden mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllTemplates((v) => !v)}
            className="inline-flex min-h-11 items-center justify-center px-5 rounded-full bg-[#16181C] border border-[#2F3336] text-[#EFF3F4] text-xs font-medium"
          >
            {showAllTemplates ? "Show fewer templates" : "Show all 4 templates"}
          </button>
        </div>
      </section>

      {/* --- 4. INTERACTIVE 4-PANEL PREVIEW SHOWCASE --- */}
      <section id="timeline-showcase" className="relative z-10 scroll-mt-20 py-10 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16181C] border border-[#2F3336] text-xs font-mono text-[#FF6B35] mb-3">
            <FilmIcon className="w-3.5 h-3.5" />
            <span>Studio Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#EFF3F4] font-heading">
            The Sovereign 4-Panel NLE Editor
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9BA1A6]">
            Interactive mock of the production editing studio: Media Browser, 4K Viewport, Color/DSP Inspector, and Multi-Track Timeline.
          </p>
        </div>

        {/* Compact mobile preview (desktop editor mock is hidden on small screens) */}
        <div className="md:hidden rounded-2xl bg-[#16181C] border border-[#2F3336] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-[#F91880]/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#00BA7C]/80" />
            </div>
            <FlameMark className="w-4 h-4 shrink-0" />
            <span className="text-xs font-mono font-semibold text-[#EFF3F4] truncate">QuantCooks Studio</span>
            <span className="ml-auto text-xs font-mono text-[#FF6B35] font-semibold">{formattedTimecode}</span>
          </div>
          <div className="rounded-xl bg-[#0B0D0E] border border-[#2F3336] p-4 text-center mb-3">
            <div className="text-xs font-mono text-[#FF6B35] mb-1">4-Panel NLE Workspace</div>
            <div className="text-base font-bold text-[#EFF3F4] font-heading mb-1">Media · 4K Viewport · Inspector · Timeline</div>
            <div className="text-xs text-[#9BA1A6]">Multi-track editing with hardware WebCodecs preview.</div>
          </div>
          <Link
            to="/editor"
            className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B35] hover:bg-[#ff7b4b] text-[#0B0D0E] text-sm font-semibold"
          >
            <PlayIcon className="w-4 h-4" />
            <span>Open Editor</span>
          </Link>
        </div>

        {/* THE 4-PANEL WORKSPACE CONTAINER */}
        <div className="hidden md:block rounded-2xl bg-[#000000] border border-[#2F3336] shadow-[0_20px_50px_rgba(0,0,0,0.8)] overflow-hidden min-w-0">
          {/* Top Window Bar */}
          <div className="min-h-10 bg-[#16181C] border-b border-[#2F3336] px-3 sm:px-4 py-2 sm:py-0 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-[#F91880]/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#00BA7C]/80" />
              </div>
              <div className="h-4 w-px bg-[#2F3336] shrink-0" />
              <div className="flex items-center gap-2 text-xs font-mono text-[#EFF3F4] min-w-0">
                <FlameMark className="w-4 h-4 shrink-0" />
                <span className="font-semibold shrink-0">QuantCooks Studio</span>
                <span className="text-[#9BA1A6] hidden sm:inline">·</span>
                <span className="text-[#9BA1A6] truncate hidden sm:inline">Sovereign_Commercial_4K_Cut.qproj</span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
              <div className="hidden sm:flex items-center gap-2 px-2 py-0.5 rounded bg-[#202327] border border-[#2F3336] text-xs font-mono text-[#00BA7C]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00BA7C] animate-pulse" />
                <span>WebCodecs AV1 HW-ACCEL</span>
              </div>
              <div className="text-xs font-mono text-[#FF6B35] font-semibold">
                {formattedTimecode}
              </div>
              <Link
                to="/editor"
                className="inline-flex min-h-11 items-center px-3 rounded bg-[#FF6B35] hover:bg-[#ff7b4b] text-[#0B0D0E] text-xs font-medium transition-colors whitespace-nowrap"
              >
                <span className="sm:hidden">Open Editor</span>
                <span className="hidden sm:inline">Enter Fullscreen Editor</span>
              </Link>
            </div>
          </div>

          {/* Top Half: 3 Column Panels (Browser, Preview, Inspector) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-[#2F3336] min-h-[380px]">
            {/* PANEL 1: BROWSER (3 cols) */}
            <div className="lg:col-span-3 min-w-0 bg-[#16181C] border-b lg:border-b-0 lg:border-r border-[#2F3336] p-3 flex flex-col justify-between">
              <div className="min-w-0">
                <div className="flex items-center justify-between pb-2 border-b border-[#2F3336]/60 mb-3">
                  <span className="text-xs font-semibold text-[#EFF3F4] uppercase tracking-wider font-mono">
                    Media Browser
                  </span>
                  <span className="text-xs text-[#9BA1A6] font-mono">6 Assets</span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-[#202327] text-xs font-mono text-[#EFF3F4] border border-[#2F3336]">
                    All Files
                  </button>
                  <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-transparent text-xs font-mono text-[#9BA1A6] hover:text-[#EFF3F4]">
                    4K Video
                  </button>
                  <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-transparent text-xs font-mono text-[#9BA1A6] hover:text-[#EFF3F4]">
                    Audio
                  </button>
                </div>

                {/* Media Item Rows */}
                <div className="space-y-1.5">
                  <div className="p-2 rounded-lg bg-[#202327]/80 border border-[#2F3336] flex items-center justify-between gap-2 hover:border-[#1D9BF0] transition-colors min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded bg-[#1D9BF0]/20 flex items-center justify-center text-[#1D9BF0] shrink-0">
                        <FilmIcon className="w-4 h-4" />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-xs font-medium text-[#EFF3F4] truncate">A-Roll_01_Cinematic.mov</div>
                        <div className="text-xs text-[#9BA1A6] font-mono truncate">3840x2160 · 60fps · ProRes 422</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#9BA1A6] shrink-0">02:14</span>
                  </div>

                  <div className="p-2 rounded-lg bg-[#202327]/50 border border-[#2F3336] flex items-center justify-between gap-2 hover:border-[#1D9BF0] transition-colors min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded bg-[#1D9BF0]/20 flex items-center justify-center text-[#1D9BF0] shrink-0">
                        <FilmIcon className="w-4 h-4" />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-xs font-medium text-[#EFF3F4] truncate">B-Roll_Drone_Volcano.mp4</div>
                        <div className="text-xs text-[#9BA1A6] font-mono truncate">3840x2160 · 60fps · AV1</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#9BA1A6] shrink-0">00:48</span>
                  </div>

                  <div className="p-2 rounded-lg bg-[#202327]/50 border border-[#2F3336] flex items-center justify-between gap-2 hover:border-[#00BA7C] transition-colors min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded bg-[#00BA7C]/20 flex items-center justify-center text-[#00BA7C] shrink-0">
                        <AudioIcon className="w-4 h-4" />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-xs font-medium text-[#EFF3F4] truncate">Host_Mic_Boom.wav</div>
                        <div className="text-xs text-[#9BA1A6] font-mono truncate">48 kHz · 24-bit · Mono</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#9BA1A6] shrink-0">03:10</span>
                  </div>

                  <div className="p-2 rounded-lg bg-[#202327]/50 border border-[#2F3336] flex items-center justify-between gap-2 hover:border-[#FF6B35] transition-colors min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded bg-[#FF6B35]/20 flex items-center justify-center text-[#FF6B35] shrink-0">
                        <SubtitlesIcon className="w-4 h-4" />
                      </div>
                      <div className="text-left min-w-0">
                        <div className="text-xs font-medium text-[#EFF3F4] truncate">Auto_Captions_En.srt</div>
                        <div className="text-xs text-[#9BA1A6] font-mono truncate">Whisper On-Device · 142 Tokens</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-[#9BA1A6] shrink-0">02:14</span>
                  </div>
                </div>
              </div>

              {/* Import Action */}
              <div className="pt-3 border-t border-[#2F3336]/60">
                <button className="w-full min-h-11 py-1.5 px-3 rounded-lg bg-[#202327] hover:bg-[#26292E] border border-[#2F3336] text-xs font-mono text-[#EFF3F4] flex items-center justify-center gap-2">
                  <span>+ Import Local Files</span>
                </button>
              </div>
            </div>

            {/* PANEL 2: PREVIEW MONITOR (6 cols) */}
            <div className="lg:col-span-6 min-w-0 bg-[#000000] p-3 sm:p-4 flex flex-col justify-between items-center relative">
              {/* Monitor Top Toolbar */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9BA1A6] pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#EFF3F4] font-semibold">VIEWPORT 1</span>
                  <span className="text-[#2F3336]">|</span>
                  <span>3840 x 2160 (16:9)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#00BA7C]">60.00 FPS</span>
                  <span>·</span>
                  <span>100% Fit</span>
                </div>
              </div>

              {/* Screen Canvas Area */}
              <div className="w-full aspect-video rounded-xl bg-[#0B0D0E] border border-[#2F3336] relative flex flex-col items-center justify-center overflow-hidden shadow-inner group">
                {/* Visual Viewport Mockup Content */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#16181C] via-[#0D1117] to-[#1F2937] flex items-center justify-center">
                  {/* Rule of Thirds subtle lines */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-20">
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-r border-b border-white/40" />
                    <div className="border-b border-white/40" />
                    <div className="border-r border-white/40" />
                    <div className="border-r border-white/40" />
                    <div />
                  </div>

                  {/* Dynamic Visual Mock Graphic */}
                  <div className="text-center z-10 p-4 sm:p-6 max-w-full">
                    <div className="inline-block px-3 py-1 rounded-full bg-[#000000]/70 border border-[#FF6B35]/50 backdrop-blur-md text-xs sm:text-xs font-mono text-[#FF6B35] mb-2 sm:mb-3">
                      Sovereign Creative Engine Active
                    </div>
                    <div className="text-lg sm:text-3xl font-black text-white tracking-tight font-heading">
                      SOVEREIGN HORIZON 4K
                    </div>
                    <div className="text-xs sm:text-xs text-[#1D9BF0] font-mono mt-1">
                      Graded with Quant Light · Composite by Quant Film
                    </div>
                  </div>

                  {/* Kinetic Subtitle Overlay Mockup */}
                  <div className="absolute bottom-3 sm:bottom-6 max-w-[92%] px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg bg-black/80 border border-[#2F3336] text-xs sm:text-xs font-semibold text-[#EFF3F4] tracking-wide truncate">
                    <span className="text-[#FF6B35]">"</span>Edit, grade, and render without cloud limits.
                    <span className="text-[#FF6B35]">"</span>
                  </div>
                </div>

                {/* Interactive Play Overlay Button on Hover */}
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="absolute p-4 rounded-full bg-[#FF6B35]/90 hover:bg-[#ff7b4b] text-[#0B0D0E] shadow-[0_0_30px_rgba(255,107,53,0.5)] transition-all transform hover:scale-110 z-20"
                  aria-label={isPlaying ? "Pause Preview" : "Play Preview"}
                >
                  {isPlaying ? <PauseIcon className="w-6 h-6" /> : <PlayIcon className="w-6 h-6 ml-0.5" />}
                </button>
              </div>

              {/* Monitor Bottom Playback Controls */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentFrame((f) => Math.max(0, f - 60))}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center p-1.5 rounded hover:bg-[#202327] text-[#9BA1A6] hover:text-[#EFF3F4]"
                    title="Back 1 Second"
                  >
                    -1s
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center p-1.5 rounded bg-[#202327] hover:bg-[#2F3336] text-[#EFF3F4]"
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? <PauseIcon className="w-4 h-4" /> : <PlayIcon className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setCurrentFrame((f) => f + 60)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center p-1.5 rounded hover:bg-[#202327] text-[#9BA1A6] hover:text-[#EFF3F4]"
                    title="Forward 1 Second"
                  >
                    +1s
                  </button>
                </div>

                <div className="font-mono text-xs text-[#EFF3F4] bg-[#16181C] px-3 py-1 rounded border border-[#2F3336]">
                  {formattedTimecode}
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-[#9BA1A6]">
                  <span>Rec.709</span>
                  <span>·</span>
                  <span className="text-[#FF6B35]">WebCodecs</span>
                </div>
              </div>
            </div>

            {/* PANEL 3: INSPECTOR (3 cols) */}
            <div className="lg:col-span-3 min-w-0 bg-[#16181C] border-t lg:border-t-0 lg:border-l border-[#2F3336] p-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-[#2F3336]/60 mb-3">
                  <span className="text-xs font-semibold text-[#EFF3F4] uppercase tracking-wider font-mono">
                    Inspector
                  </span>
                  <span className="text-xs text-[#00BA7C] font-mono">Quant Light</span>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-1 mb-4">
                  <button
                    onClick={() => setActiveInspectorTab("color")}
                    className={`min-h-11 py-1 rounded text-xs font-mono font-medium transition-colors ${
                      activeInspectorTab === "color"
                        ? "bg-[#202327] text-[#FF6B35] border border-[#2F3336]"
                        : "text-[#9BA1A6] hover:text-[#EFF3F4]"
                    }`}
                  >
                    Color
                  </button>
                  <button
                    onClick={() => setActiveInspectorTab("transform")}
                    className={`min-h-11 py-1 rounded text-xs font-mono font-medium transition-colors ${
                      activeInspectorTab === "transform"
                        ? "bg-[#202327] text-[#1D9BF0] border border-[#2F3336]"
                        : "text-[#9BA1A6] hover:text-[#EFF3F4]"
                    }`}
                  >
                    Transform
                  </button>
                  <button
                    onClick={() => setActiveInspectorTab("audio")}
                    className={`min-h-11 py-1 rounded text-xs font-mono font-medium transition-colors ${
                      activeInspectorTab === "audio"
                        ? "bg-[#202327] text-[#00BA7C] border border-[#2F3336]"
                        : "text-[#9BA1A6] hover:text-[#EFF3F4]"
                    }`}
                  >
                    Audio
                  </button>
                </div>

                {/* Inspector Tab Content */}
                {activeInspectorTab === "color" && (
                  <div className="space-y-3">
                    <div className="text-xs font-mono text-[#9BA1A6] flex justify-between">
                      <span>3D LUT Grading</span>
                      <span className="text-[#FF6B35]">Rec.709 Standard</span>
                    </div>

                    {/* Color Wheels Mockup */}
                    <div className="grid grid-cols-3 gap-2 py-2">
                      <div className="flex flex-col items-center">
                        <div className="w-14 h-14 rounded-full border border-[#2F3336] bg-[#000000] relative flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-[#1D9BF0] shadow-[0_0_8px_#1D9BF0]" />
                        </div>
                        <span className="text-xs font-mono text-[#9BA1A6] mt-1">Lift (Shadows)</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-14 h-14 rounded-full border border-[#2F3336] bg-[#000000] relative flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-[#EFF3F4] shadow-[0_0_8px_#EFF3F4]" />
                        </div>
                        <span className="text-xs font-mono text-[#9BA1A6] mt-1">Gamma (Mids)</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-14 h-14 rounded-full border border-[#2F3336] bg-[#000000] relative flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-[#FF6B35] shadow-[0_0_8px_#FF6B35]" />
                        </div>
                        <span className="text-xs font-mono text-[#9BA1A6] mt-1">Gain (Highs)</span>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#2F3336]/60">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-[#9BA1A6]">Temperature</span>
                        <span className="text-[#EFF3F4]">5600 K</span>
                      </div>
                      <div className="w-full bg-[#202327] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#FF6B35] h-full w-[65%]" />
                      </div>

                      <div className="flex justify-between text-xs font-mono pt-1">
                        <span className="text-[#9BA1A6]">Saturation</span>
                        <span className="text-[#EFF3F4]">108%</span>
                      </div>
                      <div className="w-full bg-[#202327] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#1D9BF0] h-full w-[54%]" />
                      </div>
                    </div>
                  </div>
                )}

                {activeInspectorTab === "transform" && (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-lg bg-[#202327]/60 border border-[#2F3336] space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Scale</span>
                        <span className="text-[#EFF3F4]">100.0%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Position X / Y</span>
                        <span className="text-[#EFF3F4]">0.0 px / 0.0 px</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Rotation</span>
                        <span className="text-[#EFF3F4]">0.00 deg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Opacity</span>
                        <span className="text-[#00BA7C]">100%</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeInspectorTab === "audio" && (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-lg bg-[#202327]/60 border border-[#2F3336] space-y-2 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Master Output</span>
                        <span className="text-[#00BA7C]">-14.2 LUFS</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">True Peak</span>
                        <span className="text-[#EFF3F4]">-1.1 dBTP</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#9BA1A6]">Speed Pitch Lock</span>
                        <span className="text-[#1D9BF0]">Preserved</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Inspector Engine State Footer */}
              <div className="pt-3 border-t border-[#2F3336]/60 text-xs font-mono text-[#9BA1A6] flex justify-between">
                <span>WASM 1024 MB</span>
                <span className="text-[#00BA7C]">Ready</span>
              </div>
            </div>
          </div>

          {/* Bottom Half: PANEL 4 - MULTI-TRACK TIMELINE */}
          <div className="bg-[#16181C] p-3 sm:p-4 min-w-0">
            {/* Timeline Tools & Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2F3336] mb-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-[#202327] border border-[#2F3336] text-[#EFF3F4] hover:bg-[#26292E] gap-1.5">
                  <ScissorsIcon className="w-3.5 h-3.5 text-[#FF6B35]" />
                  <span>Split (C)</span>
                </button>
                <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-[#202327] border border-[#2F3336] text-[#EFF3F4] hover:bg-[#26292E]">
                  Ripple Edit
                </button>
                <button className="inline-flex min-h-11 items-center px-3 py-1 rounded bg-[#202327] border border-[#2F3336] text-[#EFF3F4] hover:bg-[#26292E]">
                  Snapping
                </button>
              </div>

              <div className="flex items-center gap-4 text-[#9BA1A6]">
                <div className="flex items-center gap-1.5">
                  <span>Zoom:</span>
                  <div className="w-20 bg-[#202327] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#FF6B35] h-full w-[45%]" />
                  </div>
                </div>
                <span>Tracks: 5</span>
              </div>
            </div>

            {/* Timeline Tracks Area */}
            <div className="relative bg-[#0E1012] rounded-xl border border-[#2F3336] overflow-x-auto select-none">
              <div className="min-w-[640px] p-3 relative">
              {/* Timeline Ruler Marks */}
              <div className="h-6 border-b border-[#2F3336] flex items-center text-xs font-mono text-[#9BA1A6] pl-20 relative">
                <span className="w-16">00:00:00</span>
                <span className="w-16">00:00:15</span>
                <span className="w-16">00:00:30</span>
                <span className="w-16">00:00:45</span>
                <span className="w-16">00:01:00</span>
                <span className="w-16">00:01:15</span>
                <span className="w-16 text-[#FF6B35] font-semibold">00:01:30</span>
                <span className="w-16">00:01:45</span>
                <span className="w-16">00:02:00</span>
              </div>

              {/* Dynamic Playhead Scrubber Line */}
              <div
                className="absolute top-0 bottom-0 z-30 pointer-events-none transition-all duration-75"
                style={{
                  left: `calc(80px + ${Math.min(90, Math.max(0, (currentFrame - 4600) / 20))}%)`
                }}
              >
                <div className="w-3 h-3 bg-[#FF6B35] -ml-1.5 rotate-45 rounded-xs shadow-[0_0_10px_#FF6B35]" />
                <div className="w-px h-full bg-[#FF6B35] shadow-[0_0_8px_#FF6B35]" />
              </div>

              {/* TRACK 1: MOTION & VFX (V2) */}
              <div className="flex items-center h-10 border-b border-[#2F3336]/40 text-xs font-mono">
                <div className="w-20 text-[#A855F7] font-semibold text-xs shrink-0">
                  V2 · Motion
                </div>
                <div className="flex-1 h-7 relative">
                  <div className="absolute left-[15%] w-[35%] h-full rounded-md bg-[#A855F7]/25 border border-[#A855F7]/60 flex items-center px-2 text-xs text-[#EFF3F4] overflow-hidden">
                    <span className="truncate">Kinetic Title · Bezier Pop-In</span>
                  </div>
                  <div className="absolute left-[55%] w-[25%] h-full rounded-md bg-[#A855F7]/25 border border-[#A855F7]/60 flex items-center px-2 text-xs text-[#EFF3F4] overflow-hidden">
                    <span className="truncate">Lower Third Overlay</span>
                  </div>
                </div>
              </div>

              {/* TRACK 2: MAIN VIDEO (V1) */}
              <div className="flex items-center h-11 border-b border-[#2F3336]/40 text-xs font-mono">
                <div className="w-20 text-[#1D9BF0] font-semibold text-xs shrink-0">
                  V1 · Video
                </div>
                <div className="flex-1 h-8 relative">
                  <div className="absolute left-0 w-[42%] h-full rounded-md bg-[#1D9BF0]/30 border border-[#1D9BF0] flex items-center justify-between px-2 text-xs text-white overflow-hidden shadow-sm">
                    <span className="font-medium truncate">A-Roll_01_Cinema_4K.mov</span>
                    <span className="text-xs font-mono text-[#1D9BF0] bg-black/40 px-1 rounded">Rec.709</span>
                  </div>
                  <div className="absolute left-[43%] w-[35%] h-full rounded-md bg-[#1D9BF0]/30 border border-[#1D9BF0] flex items-center justify-between px-2 text-xs text-white overflow-hidden shadow-sm">
                    <span className="font-medium truncate">B-Roll_Drone_Volcano.mp4</span>
                    <span className="text-xs font-mono text-[#1D9BF0] bg-black/40 px-1 rounded">60fps</span>
                  </div>
                  <div className="absolute left-[79%] w-[20%] h-full rounded-md bg-[#1D9BF0]/20 border border-[#1D9BF0]/60 flex items-center px-2 text-xs text-[#EFF3F4] overflow-hidden">
                    <span className="truncate">Outro_Logo_Resolve.mov</span>
                  </div>
                </div>
              </div>

              {/* TRACK 3: DIALOGUE AUDIO (A1) */}
              <div className="flex items-center h-10 border-b border-[#2F3336]/40 text-xs font-mono">
                <div className="w-20 text-[#00BA7C] font-semibold text-xs shrink-0">
                  A1 · Dialog
                </div>
                <div className="flex-1 h-7 relative">
                  <div className="absolute left-0 w-[78%] h-full rounded-md bg-[#00BA7C]/25 border border-[#00BA7C]/80 flex items-center px-2 overflow-hidden">
                    {/* Simulated SVG Audio Waveform */}
                    <div className="w-full flex items-center gap-[2px] h-4">
                      {Array.from({ length: 50 }).map((_, i) => {
                        const h = 4 + Math.sin(i * 0.4) * 8 + Math.cos(i * 0.7) * 4;
                        return (
                          <div
                            key={i}
                            className="w-1 bg-[#00BA7C] rounded-full shrink-0"
                            style={{ height: `${Math.max(2, h)}px`, opacity: 0.85 }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* TRACK 4: MUSIC & SFX (A2) */}
              <div className="flex items-center h-10 border-b border-[#2F3336]/40 text-xs font-mono">
                <div className="w-20 text-[#38BDF8] font-semibold text-xs shrink-0">
                  A2 · Music
                </div>
                <div className="flex-1 h-7 relative">
                  <div className="absolute left-[10%] w-[88%] h-full rounded-md bg-[#38BDF8]/20 border border-[#38BDF8]/60 flex items-center px-2 overflow-hidden">
                    <div className="w-full flex items-center gap-[3px] h-3">
                      {Array.from({ length: 45 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-1.5 bg-[#38BDF8] rounded-full shrink-0"
                          style={{ height: `${3 + Math.sin(i * 0.3) * 6}px`, opacity: 0.6 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* TRACK 5: KINETIC CAPTIONS (C1) */}
              <div className="flex items-center h-9 text-xs font-mono">
                <div className="w-20 text-[#FF6B35] font-semibold text-xs shrink-0">
                  C1 · Captions
                </div>
                <div className="flex-1 h-6 relative flex gap-2">
                  <div className="w-[20%] h-full rounded bg-[#FF6B35]/25 border border-[#FF6B35]/80 flex items-center px-2 text-xs text-[#EFF3F4] truncate">
                    "Sovereign Video..."
                  </div>
                  <div className="w-[24%] h-full rounded bg-[#FF6B35]/25 border border-[#FF6B35]/80 flex items-center px-2 text-xs text-[#EFF3F4] truncate">
                    "...Without Limits"
                  </div>
                  <div className="w-[30%] h-full rounded bg-[#FF6B35]/25 border border-[#FF6B35]/80 flex items-center px-2 text-xs text-[#EFF3F4] truncate">
                    "18 QuantCooks Apps"
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- 5. 18 QUANTCOOKS CREATIVE APPLICATIONS SHOWCASE --- */}
      <section id="engines" className="relative z-10 scroll-mt-20 py-10 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16181C] border border-[#2F3336] text-xs font-mono text-[#00BA7C] mb-3">
            <CpuIcon className="w-3.5 h-3.5" />
            <span>Apache-2.0 Rust / WebAssembly Suite</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#EFF3F4] font-heading">
            18 Sovereign QuantCooks Applications
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#9BA1A6]">
            Full Apache-2.0 creative and productivity suite (18 QuantCooks apps) running in isolated browser worker threads with zero cloud dependencies.
          </p>

          {/* App Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 md:mt-8">
            <button
              onClick={() => setSelectedEngineCategory("ALL")}
              className={`inline-flex min-h-11 items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                selectedEngineCategory === "ALL"
                  ? "bg-[#FF6B35] text-[#0B0D0E] font-semibold shadow-[0_0_15px_rgba(255,107,53,0.3)]"
                  : "bg-[#16181C] text-[#9BA1A6] hover:text-[#EFF3F4] border border-[#2F3336]"
              }`}
            >
              All 18 Apps
            </button>
            <button
              onClick={() => setSelectedEngineCategory("TIMELINE_AUDIO")}
              className={`inline-flex min-h-11 items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                selectedEngineCategory === "TIMELINE_AUDIO"
                  ? "bg-[#1D9BF0] text-[#04121E] font-semibold shadow-[0_0_15px_rgba(29,155,240,0.3)]"
                  : "bg-[#16181C] text-[#9BA1A6] hover:text-[#EFF3F4] border border-[#2F3336]"
              }`}
            >
              Timeline &amp; Audio
            </button>
            <button
              onClick={() => setSelectedEngineCategory("PHOTO_VECTOR_3D")}
              className={`inline-flex min-h-11 items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                selectedEngineCategory === "PHOTO_VECTOR_3D"
                  ? "bg-[#00BA7C] text-[#04130D] font-semibold shadow-[0_0_15px_rgba(0,186,124,0.3)]"
                  : "bg-[#16181C] text-[#9BA1A6] hover:text-[#EFF3F4] border border-[#2F3336]"
              }`}
            >
              Photo, Vector &amp; 3D
            </button>
            <button
              onClick={() => setSelectedEngineCategory("DESIGN_CAD")}
              className={`inline-flex min-h-11 items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                selectedEngineCategory === "DESIGN_CAD"
                  ? "bg-[#A855F7] text-[#0B0D0E] font-semibold shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                  : "bg-[#16181C] text-[#9BA1A6] hover:text-[#EFF3F4] border border-[#2F3336]"
              }`}
            >
              Design &amp; CAD
            </button>
            <button
              onClick={() => setSelectedEngineCategory("DOCS_CRAFTER")}
              className={`inline-flex min-h-11 items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors ${
                selectedEngineCategory === "DOCS_CRAFTER"
                  ? "bg-[#F59E0B] text-black font-semibold shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                  : "bg-[#16181C] text-[#9BA1A6] hover:text-[#EFF3F4] border border-[#2F3336]"
              }`}
            >
              Docs &amp; App Crafter
            </button>
          </div>
        </div>

        {/* 18 Apps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
          {filteredEngines.map((engine, engineIdx) => (
            <div
              key={engine.id}
              className={`min-w-0 p-4 sm:p-5 rounded-2xl bg-[#16181C] border border-[#2F3336] hover:border-[#FF6B35]/60 hover:bg-[#1a1d22] transition-all group flex-col justify-between ${
                engineIdx >= 4 && !showAllApps ? "hidden md:flex" : "flex"
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#202327] text-[#FF6B35] font-semibold border border-[#2F3336]">
                    {engine.role}
                  </span>
                  <span className="text-xs font-mono text-[#9BA1A6]">
                    {engine.memoryMb} MB
                  </span>
                </div>

                {/* Name & Crate */}
                <h3 className="text-base font-bold text-[#EFF3F4] group-hover:text-white transition-colors mb-1 font-heading">
                  {engine.name}
                </h3>
                <div className="text-xs font-mono text-[#9BA1A6] mb-3">
                  crate: {engine.crate}
                </div>

                <p className="text-xs text-[#9BA1A6] leading-relaxed mb-4">
                  {engine.description}
                </p>
              </div>

              {/* Capabilities */}
              <div className="pt-3 border-t border-[#2F3336]/60 space-y-1">
                {engine.capabilities.map((cap, i) => (
                  <div key={i} className="text-xs font-mono text-[#EFF3F4]/80 flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#1D9BF0]" />
                    <span className="truncate">{cap}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="md:hidden mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllApps((v) => !v)}
            className="inline-flex min-h-11 items-center justify-center px-5 rounded-full bg-[#16181C] border border-[#2F3336] text-[#EFF3F4] text-xs font-medium"
          >
            {showAllApps ? "Show fewer apps" : `Show all ${filteredEngines.length} apps`}
          </button>
        </div>
      </section>

      {/* --- 6. ARCHITECTURE & ZERO-CLOUD ADVANTAGE --- */}
      <section id="features" className="relative z-10 scroll-mt-20 py-10 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[#2F3336]/60">
        <div id="architecture" className="scroll-mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
          <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-[#16181C] border border-[#2F3336]">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center mb-5 border border-[#FF6B35]/30">
              <ShieldCheckIcon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#EFF3F4] mb-2 font-heading">Zero Cloud Lock-In</h3>
            <p className="text-xs text-[#9BA1A6] leading-relaxed">
              Your footage, audio waveforms, and edit cuts never leave your device. All media is held in your browser's private Origin Private File System (OPFS) and IndexedDB cache. No subscription walls, zero tracking telemetry.
            </p>
          </div>

          <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-[#16181C] border border-[#2F3336]">
            <div className="w-10 h-10 rounded-xl bg-[#1D9BF0]/15 text-[#1D9BF0] flex items-center justify-center mb-5 border border-[#1D9BF0]/30">
              <CpuIcon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#EFF3F4] mb-2 font-heading">WebCodecs GPU Acceleration</h3>
            <p className="text-xs text-[#9BA1A6] leading-relaxed">
              Native hardware video decode and encode. Scrub 4K 60fps AV1 and VP9 streams smoothly with direct-to-canvas zero-copy memory transfers, keeping CPU load minimal and laptop battery life intact.
            </p>
          </div>

          <div className="min-w-0 p-5 sm:p-6 rounded-2xl bg-[#16181C] border border-[#2F3336]">
            <div className="w-10 h-10 rounded-xl bg-[#00BA7C]/15 text-[#00BA7C] flex items-center justify-center mb-5 border border-[#00BA7C]/30">
              <CodeIcon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#EFF3F4] mb-2 font-heading">Strict Permissive License</h3>
            <p className="text-xs text-[#9BA1A6] leading-relaxed">
              QuantCooks is fully permissive under the MIT License, featuring an automated 4-layer dynamic LGPL-2.1 media harness firewall that strictly eliminates all GPL codec contamination.
            </p>
          </div>
        </div>

        {/* LGPL Export Pipeline */}
        <div
          id="export-pipeline"
          className="scroll-mt-20 mt-4 md:mt-8 p-5 sm:p-8 rounded-2xl bg-[#16181C] border border-[#2F3336] flex flex-col lg:flex-row lg:items-center justify-between gap-5 md:gap-6"
        >
          <div className="min-w-0 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#202327] border border-[#2F3336] text-xs font-mono text-[#00BA7C] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00BA7C]" />
              <span>LGPL-2.1 Export Pipeline</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#EFF3F4] font-heading">
              Hardware WebCodecs &amp; Permissive Codec Matrix
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#9BA1A6] leading-relaxed">
              Export 4K Rec.709 masters, 9:16 social cuts, or intermediate ProRes timelines with AV1, VP9, OpenH264, Opus, FLAC, and AAC-Free encoders—with zero GPL codec taint.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 font-mono text-xs">
            <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] px-3 py-2.5">
              <div className="text-[#FF6B35] font-semibold">YouTube 4K</div>
              <div className="text-[#9BA1A6] text-xs mt-0.5">VP9 / AV1 · Opus</div>
            </div>
            <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] px-3 py-2.5">
              <div className="text-[#1D9BF0] font-semibold">Shorts 9:16</div>
              <div className="text-[#9BA1A6] text-xs mt-0.5">OpenH264 · Opus</div>
            </div>
            <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] px-3 py-2.5">
              <div className="text-[#00BA7C] font-semibold">ProRes 422</div>
              <div className="text-[#9BA1A6] text-xs mt-0.5">1080p · FLAC</div>
            </div>
            <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] px-3 py-2.5">
              <div className="text-[#A855F7] font-semibold">Web MP4</div>
              <div className="text-[#9BA1A6] text-xs mt-0.5">H.264 · AAC</div>
            </div>
          </div>
        </div>
      </section>

      {/* --- 7. FOOTER SECTION --- */}
      <footer className="relative z-10 bg-[#000000] border-t border-[#2F3336] pt-10 md:pt-16 pb-8 md:pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Pre-Footer Action Banner */}
          <div className="p-5 sm:p-12 rounded-3xl bg-gradient-to-r from-[#16181C] via-[#202327] to-[#16181C] border border-[#2F3336] flex flex-col md:flex-row items-center justify-between gap-5 md:gap-6 mb-8 md:mb-16 shadow-[0_0_50px_rgba(255,107,53,0.06)]">
            <div className="text-center md:text-left">
              <div className="text-xs font-mono text-[#FF6B35] font-semibold mb-2">
                PRODUCTION READY · ZERO PREREQUISITES
              </div>
              <h3 className="text-xl sm:text-3xl font-extrabold text-[#EFF3F4] font-heading">
                Ready to Edit Sovereign Video?
              </h3>
              <p className="text-sm text-[#9BA1A6] mt-1">
                Open the editor and start cutting in your browser.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/editor"
                className="min-h-11 inline-flex items-center px-6 py-3 rounded-full bg-[#FF6B35] hover:bg-[#ff7b4b] text-[#0B0D0E] font-semibold text-xs transition-all shadow-[0_0_20px_rgba(255,107,53,0.3)]"
              >
                Launch QuantCooks Editor
              </Link>
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8 pb-8 md:pb-12 border-b border-[#2F3336]">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#EFF3F4] font-semibold mb-4">
                Studio
              </div>
              <ul className="space-y-2.5 text-xs text-[#9BA1A6]">
                <li><Link to="/editor" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Video Editor</Link></li>
                <li><a href="#templates" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Project Templates</a></li>
                <li><a href="#timeline-showcase" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Timeline Architecture</a></li>
                <li><span className="text-[#9BA1A6]">GPUI Desktop (Rust)</span></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#EFF3F4] font-semibold mb-4">
                QuantCooks WASM
              </div>
              <ul className="space-y-2.5 text-xs text-[#9BA1A6]">
                <li><a href="#engines" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Quant Film Core</a></li>
                <li><a href="#engines" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Quant Light 3D LUT</a></li>
                <li><a href="#engines" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Quant Sound DSP</a></li>
                <li><a href="#engines" className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors">Quant Motion VFX</a></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#EFF3F4] font-semibold mb-4">
                Technology
              </div>
              <ul className="space-y-2.5 text-xs text-[#9BA1A6]">
                <li><span className="text-[#EFF3F4]">WebCodecs (AV1 / VP9)</span></li>
                <li><span className="text-[#EFF3F4]">Origin Private File System</span></li>
                <li><span className="text-[#EFF3F4]">FFmpeg 8.1.3 LGPL Shared</span></li>
                <li><span className="text-[#EFF3F4]">Rust 2024 / WASM</span></li>
              </ul>
            </div>

            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#EFF3F4] font-semibold mb-4">
                Quantrinity Ecosystem
              </div>
              <ul className="space-y-2.5 text-xs text-[#9BA1A6]">
                <li>
                  <a
                    href="https://quantmail.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors"
                  >
                    QuantMail
                  </a>
                </li>
                <li>
                  <a
                    href="https://quanty.quantrinity.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors"
                  >
                    Quanty
                  </a>
                </li>
                <li>
                  <a
                    href="https://git.quantrinity.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors"
                  >
                    QuantGit
                  </a>
                </li>
                <li>
                  <a
                    href="https://quantzing.quantrinity.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors"
                  >
                    QuantZing
                  </a>
                </li>
                <li>
                  <a
                    href="https://cooks.quantrinity.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 min-w-11 items-center hover:text-[#EFF3F4] transition-colors"
                  >
                    QuantCooks
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal / System Status */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono text-[#9BA1A6]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00BA7C]" />
              <span className="text-[#EFF3F4]">QuantCooks Ready</span>
              <span>·</span>
              <span>MIT License</span>
            </div>

            <div>
              Copyright &copy; 2026 Quantrinity Lab. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
