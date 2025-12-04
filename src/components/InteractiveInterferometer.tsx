import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Play,
  Pause,
  RotateCcw,
  Camera,
  Trash2,
  Info,
  Zap,
  Atom,
  Sparkles,
} from "lucide-react";

// Physical constants
const hbar = 1.054571817e-34;
const amu = 1.66053906660e-27;

const masses: Record<string, number> = {
  Rb87: 86.90918 * amu,
  Cs133: 132.905452 * amu,
  Sr88: 87.905612 * amu,
  Li7: 7.016004 * amu,
};

const speciesData: Record<string, { label: string; wavelength: number; color: string }> = {
  Rb87: { label: "Rb-87 (780 nm)", wavelength: 780, color: "#ff6b6b" },
  Cs133: { label: "Cs-133 (852 nm)", wavelength: 852, color: "#845ef7" },
  Sr88: { label: "Sr-88 (461 nm)", wavelength: 461, color: "#339af0" },
  Li7: { label: "Li-7 (671 nm)", wavelength: 671, color: "#ff922b" },
};

// Preset configurations for interesting demonstrations
const presets = [
  { name: "Earth Gravity", species: "Rb87", T: 0.1, accel: 9.81, phiL: 0, nhk: 2 },
  { name: "Moon Gravity", species: "Rb87", T: 0.1, accel: 1.62, phiL: 0, nhk: 2 },
  { name: "High Precision", species: "Sr88", T: 0.2, accel: 9.81, phiL: 0, nhk: 10 },
  { name: "Zero-G Test", species: "Cs133", T: 0.15, accel: 0, phiL: 0, nhk: 4 },
  { name: "Phase Sweep", species: "Rb87", T: 0.1, accel: 9.81, phiL: 1.57, nhk: 2 },
];

interface Particle {
  id: number;
  progress: number;
  path: "A" | "B";
  opacity: number;
}

interface Snapshot {
  id: number;
  pathData: { A: string; B: string };
  color: string;
}

export const InteractiveInterferometer = () => {
  // Parameters state
  const [species, setSpecies] = useState("Rb87");
  const [lambda, setLambda] = useState(780);
  const [T, setT] = useState(0.1);
  const [accel, setAccel] = useState(9.81);
  const [phiL, setPhiL] = useState(0);
  const [nhk, setNhk] = useState(2);

  // Animation state
  const [isPlaying, setIsPlaying] = useState(true);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [laserPulsePhase, setLaserPulsePhase] = useState(0);
  const [autoDemo, setAutoDemo] = useState(false);
  const [autoDemoPhase, setAutoDemoPhase] = useState(0);
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);

  const animationRef = useRef<number>();
  const particleIdRef = useRef(0);
  const snapshotIdRef = useRef(0);

  // Compute derived values
  const computed = useMemo(() => {
    const lam = lambda * 1e-9;
    const keff = (4 * Math.PI) / lam;
    const dphi = keff * accel * T * T + phiL;
    const m = masses[species];
    const k = (2 * Math.PI) / lam;
    const v_r = (hbar * k * nhk) / m;
    const P = 0.5 * (1 + Math.cos(dphi));
    return { lam, keff, dphi, v_r, P };
  }, [lambda, T, accel, phiL, nhk, species]);

  // Format number for display
  const fmt = (x: number) => {
    if (!isFinite(x)) return "—";
    const ax = Math.abs(x);
    if (ax === 0) return "0";
    if (ax >= 1e3 || ax < 1e-2) return x.toExponential(2);
    return x.toFixed(3);
  };

  // Generate path data for SVG
  const getPathData = useCallback(() => {
    const W = 540,
      y0 = 50,
      y1 = 180,
      y2 = 310;
    const centerX = W / 2;
    const sep = Math.min(180, 30 + 1.2e6 * computed.v_r * T);

    const pathA = `M ${centerX},${y0} C ${centerX - sep * 0.6},${(y0 + y1) / 2} ${centerX - sep},${y1} ${centerX - sep},${y1} C ${centerX - sep},${y1} ${centerX - sep * 0.6},${(y1 + y2) / 2} ${centerX},${y2}`;
    const pathB = `M ${centerX},${y0} C ${centerX + sep * 0.6},${(y0 + y1) / 2} ${centerX + sep},${y1} ${centerX + sep},${y1} C ${centerX + sep},${y1} ${centerX + sep * 0.6},${(y1 + y2) / 2} ${centerX},${y2}`;

    return { A: pathA, B: pathB, sep };
  }, [computed.v_r, T]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) return;

    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const dt = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Update laser pulse phase
      setLaserPulsePhase((prev) => (prev + dt * 3) % (Math.PI * 2));

      // Update particles
      setParticles((prev) => {
        const updated = prev
          .map((p) => ({
            ...p,
            progress: p.progress + dt * 0.4,
            opacity: p.progress > 0.9 ? Math.max(0, 1 - (p.progress - 0.9) * 10) : 1,
          }))
          .filter((p) => p.progress < 1.1);

        // Add new particles randomly
        if (Math.random() < dt * 3) {
          updated.push({
            id: particleIdRef.current++,
            progress: 0,
            path: Math.random() > 0.5 ? "A" : "B",
            opacity: 1,
          });
        }

        return updated;
      });

      // Auto demo mode
      if (autoDemo) {
        setAutoDemoPhase((prev) => {
          const newPhase = prev + dt * 0.5;
          if (newPhase > 2 * Math.PI) return 0;
          return newPhase;
        });
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, autoDemo]);

  // Auto demo effect - sweep parameters
  useEffect(() => {
    if (autoDemo) {
      setPhiL(Math.sin(autoDemoPhase) * Math.PI);
      setT(0.1 + 0.05 * Math.sin(autoDemoPhase * 0.7));
    }
  }, [autoDemo, autoDemoPhase]);

  // Species change updates wavelength
  useEffect(() => {
    setLambda(speciesData[species].wavelength);
  }, [species]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      switch (e.key) {
        case " ":
          e.preventDefault();
          setIsPlaying((p) => !p);
          break;
        case "r":
          handleReset();
          break;
        case "s":
          handleSnapshot();
          break;
        case "d":
          setAutoDemo((d) => !d);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleReset = () => {
    setSpecies("Rb87");
    setLambda(780);
    setT(0.1);
    setAccel(9.81);
    setPhiL(0);
    setNhk(2);
    setSnapshots([]);
    setAutoDemo(false);
  };

  const handleSnapshot = () => {
    const colors = ["#fdbb2d", "#ff6b6b", "#845ef7", "#20c997", "#ff922b"];
    setSnapshots((prev) => [
      ...prev,
      {
        id: snapshotIdRef.current++,
        pathData: getPathData(),
        color: colors[prev.length % colors.length],
      },
    ]);
  };

  const applyPreset = (preset: (typeof presets)[0]) => {
    setSpecies(preset.species);
    setT(preset.T);
    setAccel(preset.accel);
    setPhiL(preset.phiL);
    setNhk(preset.nhk);
    setAutoDemo(false);
  };

  const pathData = getPathData();

  // Calculate particle positions along path
  const getParticlePosition = (progress: number, path: "A" | "B") => {
    const W = 540,
      y0 = 50,
      y1 = 180,
      y2 = 310;
    const centerX = W / 2;
    const sep = pathData.sep;
    const dir = path === "A" ? -1 : 1;

    // Simplified bezier interpolation
    const t = progress;
    let x, y;

    if (t < 0.5) {
      const t2 = t * 2;
      x = centerX + dir * sep * t2 * Math.sin(t2 * Math.PI * 0.5);
      y = y0 + (y1 - y0) * t2;
    } else {
      const t2 = (t - 0.5) * 2;
      x = centerX + dir * sep * (1 - t2) * Math.cos(t2 * Math.PI * 0.5);
      y = y1 + (y2 - y1) * t2;
    }

    return { x, y };
  };

  return (
    <section className="py-20 bg-gradient-to-b from-background to-card/30">
      <div className="container mx-auto px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Atom className="h-4 w-4 text-primary animate-pulse-glow" />
              <span className="text-sm font-medium text-primary">
                Interactive Visualization
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold">
              Atom Interferometer Concept Diagram
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore how laser pulses split and recombine atomic matter waves.
              Adjust parameters to see how phase and output probability change.
            </p>
          </div>

          {/* Keyboard shortcuts hint */}
          <div className="flex justify-center gap-4 text-xs text-muted-foreground">
            <span className="px-2 py-1 rounded bg-muted/50">
              <kbd className="font-mono">Space</kbd> Play/Pause
            </span>
            <span className="px-2 py-1 rounded bg-muted/50">
              <kbd className="font-mono">R</kbd> Reset
            </span>
            <span className="px-2 py-1 rounded bg-muted/50">
              <kbd className="font-mono">S</kbd> Snapshot
            </span>
            <span className="px-2 py-1 rounded bg-muted/50">
              <kbd className="font-mono">D</kbd> Demo Mode
            </span>
          </div>

          <div className="grid lg:grid-cols-[380px_1fr] gap-6">
            {/* Controls Panel */}
            <Card className="p-6 space-y-6 shadow-card border-border/50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  Parameters
                </h3>
                <div className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setIsPlaying(!isPlaying)}
                      >
                        {isPlaying ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {isPlaying ? "Pause animation" : "Play animation"}
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" size="icon" onClick={handleReset}>
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Reset all parameters</TooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Presets */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <Button
                      key={preset.name}
                      variant="secondary"
                      size="sm"
                      className="text-xs"
                      onClick={() => applyPreset(preset)}
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Auto Demo Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border/50">
                <span className="text-sm font-medium">Auto Demo Mode</span>
                <Button
                  variant={autoDemo ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAutoDemo(!autoDemo)}
                  className={autoDemo ? "animate-pulse" : ""}
                >
                  {autoDemo ? "Running" : "Start Demo"}
                </Button>
              </div>

              {/* Species Selection */}
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground flex items-center gap-1">
                  Atom Species
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-3 w-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      Different atomic species have different masses and
                      transition wavelengths, affecting the interferometer's
                      sensitivity.
                    </TooltipContent>
                  </Tooltip>
                </label>
                <Select value={species} onValueChange={setSpecies}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(speciesData).map(([key, data]) => (
                      <SelectItem key={key} value={key}>
                        <span className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: data.color }}
                          />
                          {data.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Pulse Spacing T */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    Pulse Spacing T
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        Time between laser pulses in the pi/2 - pi - pi/2
                        sequence. Longer T increases sensitivity but requires
                        more stable conditions.
                      </TooltipContent>
                    </Tooltip>
                  </span>
                  <span className="font-mono text-primary">{T.toFixed(3)} s</span>
                </div>
                <Slider
                  value={[T]}
                  onValueChange={([v]) => setT(v)}
                  min={0.01}
                  max={0.25}
                  step={0.005}
                  disabled={autoDemo}
                />
              </div>

              {/* Acceleration */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    Acceleration a
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        The acceleration being measured (e.g., gravity). Earth's
                        gravity is ~9.81 m/s^2.
                      </TooltipContent>
                    </Tooltip>
                  </span>
                  <span className="font-mono text-primary">
                    {accel.toFixed(2)} m/s²
                  </span>
                </div>
                <Slider
                  value={[accel]}
                  onValueChange={([v]) => setAccel(v)}
                  min={-15}
                  max={15}
                  step={0.05}
                />
              </div>

              {/* Laser Phase Bias */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    Laser Phase Bias phi_L
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        Additional phase imprinted by the laser. Used for phase
                        modulation and systematic error correction.
                      </TooltipContent>
                    </Tooltip>
                  </span>
                  <span className="font-mono text-primary">
                    {phiL.toFixed(2)} rad
                  </span>
                </div>
                <Slider
                  value={[phiL]}
                  onValueChange={([v]) => setPhiL(v)}
                  min={-Math.PI}
                  max={Math.PI}
                  step={0.01}
                  disabled={autoDemo}
                />
              </div>

              {/* Momentum Splitting */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center gap-1">
                    Momentum Splitting (n*hbar*k)
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="h-3 w-3" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        Number of photon recoils transferred. Higher n means
                        larger path separation and increased sensitivity.
                      </TooltipContent>
                    </Tooltip>
                  </span>
                  <span className="font-mono text-primary">{nhk}</span>
                </div>
                <Slider
                  value={[nhk]}
                  onValueChange={([v]) => setNhk(v)}
                  min={1}
                  max={20}
                  step={1}
                />
              </div>

              {/* Snapshot Controls */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleSnapshot}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Snapshot
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSnapshots([])}
                  disabled={snapshots.length === 0}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Results Display */}
              <div className="grid grid-cols-2 gap-3">
                <div
                  className="p-3 rounded-lg bg-muted/50 border border-border/50 transition-all duration-300"
                  onMouseEnter={() => setHoveredElement("keff")}
                  onMouseLeave={() => setHoveredElement(null)}
                  style={{
                    boxShadow:
                      hoveredElement === "keff"
                        ? "0 0 20px hsl(var(--primary) / 0.3)"
                        : "none",
                  }}
                >
                  <div className="text-xs text-muted-foreground">
                    Effective k_eff
                  </div>
                  <div className="font-mono text-lg text-foreground">
                    {fmt(computed.keff)}
                  </div>
                  <div className="text-xs text-muted-foreground">m^-1</div>
                </div>
                <div
                  className="p-3 rounded-lg bg-muted/50 border border-border/50 transition-all duration-300"
                  onMouseEnter={() => setHoveredElement("dphi")}
                  onMouseLeave={() => setHoveredElement(null)}
                  style={{
                    boxShadow:
                      hoveredElement === "dphi"
                        ? "0 0 20px hsl(var(--accent) / 0.3)"
                        : "none",
                  }}
                >
                  <div className="text-xs text-muted-foreground">
                    Phase Delta_phi
                  </div>
                  <div className="font-mono text-lg text-accent">
                    {fmt(computed.dphi)}
                  </div>
                  <div className="text-xs text-muted-foreground">rad</div>
                </div>
                <div
                  className="p-3 rounded-lg border transition-all duration-500 col-span-2"
                  style={{
                    background: `linear-gradient(90deg, hsl(var(--primary) / ${computed.P * 0.3}) 0%, hsl(var(--accent) / ${(1 - computed.P) * 0.3}) 100%)`,
                    borderColor: `hsl(var(--primary) / ${0.3 + computed.P * 0.4})`,
                  }}
                >
                  <div className="text-xs text-muted-foreground">
                    Output Probability P
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-mono text-2xl font-bold text-foreground">
                      {(computed.P * 100).toFixed(1)}%
                    </div>
                    <div className="flex-1 h-3 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-quantum transition-all duration-300"
                        style={{ width: `${computed.P * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Visualization Panel */}
            <div className="space-y-6">
              {/* Legend */}
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="w-4 h-1 rounded bg-[#4da3ff]" />
                  Laser Pulses
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-4 h-1 rounded bg-[#5be37a]" />
                  Path A
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-4 h-1 rounded bg-[#b6f5c3]" />
                  Path B
                </span>
                {snapshots.length > 0 && (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-1 rounded bg-[#fdbb2d]" />
                    Snapshots ({snapshots.length})
                  </span>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {/* Spacetime Diagram */}
                <Card className="p-4 shadow-card border-border/50 overflow-hidden">
                  <h4 className="text-sm font-medium mb-3 text-muted-foreground">
                    Spacetime Diagram
                  </h4>
                  <div className="relative rounded-lg overflow-hidden bg-[#0a1121]">
                    <svg
                      viewBox="0 0 540 360"
                      className="w-full h-auto"
                      style={{ minHeight: 280 }}
                    >
                      {/* Grid */}
                      <defs>
                        <pattern
                          id="grid"
                          width="60"
                          height="30"
                          patternUnits="userSpaceOnUse"
                        >
                          <path
                            d="M 60 0 L 0 0 0 30"
                            fill="none"
                            stroke="#253049"
                            strokeWidth="1"
                          />
                        </pattern>
                        <linearGradient
                          id="laserGlow"
                          x1="0%"
                          y1="0%"
                          x2="100%"
                          y2="0%"
                        >
                          <stop offset="0%" stopColor="#4da3ff" stopOpacity="0" />
                          <stop
                            offset="50%"
                            stopColor="#4da3ff"
                            stopOpacity={0.5 + 0.5 * Math.sin(laserPulsePhase)}
                          />
                          <stop
                            offset="100%"
                            stopColor="#4da3ff"
                            stopOpacity="0"
                          />
                        </linearGradient>
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>

                      <rect width="540" height="360" fill="url(#grid)" />

                      {/* Axis labels */}
                      <text x="10" y="16" fill="#9fb3d1" fontSize="12">
                        time
                      </text>
                      <text x="460" y="350" fill="#9fb3d1" fontSize="12">
                        position
                      </text>

                      {/* Snapshots (rendered first, behind current paths) */}
                      {snapshots.map((snap) => (
                        <g key={snap.id} opacity="0.35">
                          <path
                            d={snap.pathData.A}
                            fill="none"
                            stroke={snap.color}
                            strokeWidth="2"
                          />
                          <path
                            d={snap.pathData.B}
                            fill="none"
                            stroke={snap.color}
                            strokeWidth="2"
                          />
                        </g>
                      ))}

                      {/* Laser pulses with glow effect */}
                      {[50, 180, 310].map((y, i) => (
                        <g key={y}>
                          <line
                            x1="30"
                            y1={y}
                            x2="510"
                            y2={y}
                            stroke="url(#laserGlow)"
                            strokeWidth="8"
                            opacity={0.6}
                          />
                          <line
                            x1="30"
                            y1={y}
                            x2="510"
                            y2={y}
                            stroke="#4da3ff"
                            strokeWidth="3"
                            filter="url(#glow)"
                            style={{
                              opacity:
                                0.7 +
                                0.3 * Math.sin(laserPulsePhase + i * 0.5),
                            }}
                          />
                          <text
                            x="515"
                            y={y + 4}
                            fill="#4da3ff"
                            fontSize="10"
                          >
                            {i === 0 ? "pi/2" : i === 1 ? "pi" : "pi/2"}
                          </text>
                        </g>
                      ))}

                      {/* Atom paths with glow */}
                      <path
                        d={pathData.A}
                        fill="none"
                        stroke="#5be37a"
                        strokeWidth="3"
                        filter="url(#glow)"
                        className="transition-all duration-300"
                      />
                      <path
                        d={pathData.B}
                        fill="none"
                        stroke="#b6f5c3"
                        strokeWidth="3"
                        filter="url(#glow)"
                        className="transition-all duration-300"
                      />

                      {/* Animated particles */}
                      {particles.map((p) => {
                        const pos = getParticlePosition(p.progress, p.path);
                        return (
                          <g key={p.id}>
                            <circle
                              cx={pos.x}
                              cy={pos.y}
                              r="8"
                              fill={p.path === "A" ? "#5be37a" : "#b6f5c3"}
                              opacity={p.opacity * 0.3}
                            />
                            <circle
                              cx={pos.x}
                              cy={pos.y}
                              r="4"
                              fill={p.path === "A" ? "#5be37a" : "#b6f5c3"}
                              opacity={p.opacity}
                              filter="url(#glow)"
                            />
                          </g>
                        );
                      })}

                      {/* Phase label at recombination */}
                      <rect
                        x="200"
                        y="318"
                        width="140"
                        height="24"
                        rx="4"
                        fill="#0f182b"
                        opacity="0.9"
                      />
                      <text
                        x="270"
                        y="335"
                        fill="#e7eefc"
                        fontSize="12"
                        textAnchor="middle"
                      >
                        Delta_phi = {fmt(computed.dphi)} rad
                      </text>

                      {/* Interference indicator at output */}
                      <circle
                        cx="270"
                        cy="310"
                        r={8 + computed.P * 8}
                        fill="none"
                        stroke={speciesData[species].color}
                        strokeWidth="2"
                        opacity={0.5 + computed.P * 0.5}
                        className="transition-all duration-300"
                      >
                        <animate
                          attributeName="r"
                          values={`${8 + computed.P * 8};${12 + computed.P * 8};${8 + computed.P * 8}`}
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                        <animate
                          attributeName="opacity"
                          values={`${0.5 + computed.P * 0.5};${0.8 + computed.P * 0.2};${0.5 + computed.P * 0.5}`}
                          dur="1.5s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    </svg>
                  </div>
                </Card>

                {/* Interference Fringe */}
                <Card className="p-4 shadow-card border-border/50 overflow-hidden">
                  <h4 className="text-sm font-medium mb-3 text-muted-foreground">
                    Interference Fringe
                  </h4>
                  <div className="relative rounded-lg overflow-hidden bg-[#0a1121]">
                    <svg
                      viewBox="0 0 540 360"
                      className="w-full h-auto"
                      style={{ minHeight: 280 }}
                    >
                      {/* Axes */}
                      <rect
                        x="60"
                        y="30"
                        width="450"
                        height="280"
                        fill="none"
                        stroke="#253049"
                        strokeWidth="1"
                      />

                      {/* Grid lines */}
                      {[0.25, 0.5, 0.75, 1].map((f) => (
                        <g key={f}>
                          <line
                            x1="60"
                            y1={30 + 280 * (1 - f)}
                            x2="510"
                            y2={30 + 280 * (1 - f)}
                            stroke="#253049"
                            strokeWidth="1"
                            strokeDasharray="4,4"
                          />
                          <text
                            x="50"
                            y={30 + 280 * (1 - f) + 4}
                            fill="#9fb3d1"
                            fontSize="10"
                            textAnchor="end"
                          >
                            {f.toFixed(2)}
                          </text>
                        </g>
                      ))}

                      {/* X-axis labels */}
                      {[-Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI].map(
                        (v, i) => (
                          <text
                            key={i}
                            x={60 + ((v + Math.PI) / (2 * Math.PI)) * 450}
                            y="325"
                            fill="#9fb3d1"
                            fontSize="10"
                            textAnchor="middle"
                          >
                            {v === 0
                              ? "0"
                              : v === Math.PI
                                ? "pi"
                                : v === -Math.PI
                                  ? "-pi"
                                  : v > 0
                                    ? "pi/2"
                                    : "-pi/2"}
                          </text>
                        )
                      )}

                      {/* Fringe curve */}
                      <path
                        d={(() => {
                          const points: string[] = [];
                          for (let i = 0; i <= 400; i++) {
                            const x = -Math.PI + (2 * Math.PI * i) / 400;
                            const dphi =
                              computed.keff * accel * T * T + x;
                            const P = 0.5 * (1 + Math.cos(dphi));
                            const X = 60 + ((x + Math.PI) / (2 * Math.PI)) * 450;
                            const Y = 30 + 280 * (1 - P * 0.95 - 0.025);
                            points.push(
                              i === 0 ? `M ${X},${Y}` : `L ${X},${Y}`
                            );
                          }
                          return points.join(" ");
                        })()}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="2"
                        className="transition-all duration-300"
                      />

                      {/* Current position cursor */}
                      <line
                        x1={60 + ((phiL + Math.PI) / (2 * Math.PI)) * 450}
                        y1="30"
                        x2={60 + ((phiL + Math.PI) / (2 * Math.PI)) * 450}
                        y2="310"
                        stroke="#ff9f43"
                        strokeWidth="2"
                        strokeDasharray="6,3"
                      />

                      {/* Current point marker */}
                      <circle
                        cx={60 + ((phiL + Math.PI) / (2 * Math.PI)) * 450}
                        cy={30 + 280 * (1 - computed.P * 0.95 - 0.025)}
                        r="6"
                        fill="#ff9f43"
                        filter="url(#glow)"
                      >
                        <animate
                          attributeName="r"
                          values="6;8;6"
                          dur="1s"
                          repeatCount="indefinite"
                        />
                      </circle>

                      {/* Labels */}
                      <text x="270" y="350" fill="#9fb3d1" fontSize="12" textAnchor="middle">
                        Laser Phase phi_L (rad)
                      </text>
                      <text
                        x="25"
                        y="180"
                        fill="#9fb3d1"
                        fontSize="12"
                        textAnchor="middle"
                        transform="rotate(-90, 25, 180)"
                      >
                        Probability P
                      </text>
                    </svg>
                  </div>
                </Card>
              </div>

              {/* Formula Reference */}
              <Card className="p-4 shadow-card border-border/50">
                <div className="flex flex-wrap gap-6 text-sm text-muted-foreground justify-center">
                  <div className="text-center">
                    <div className="font-mono text-foreground">
                      k_eff = 4*pi/lambda
                    </div>
                    <div className="text-xs">Effective wavevector (Raman)</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-foreground">
                      Delta_phi = k_eff * a * T^2 + phi_L
                    </div>
                    <div className="text-xs">Accumulated phase</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono text-foreground">
                      P = 1/2 [1 + cos(Delta_phi)]
                    </div>
                    <div className="text-xs">Output probability</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
