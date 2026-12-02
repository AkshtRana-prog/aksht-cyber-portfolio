// Device capability detection and graphics quality management.
export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualitySettings {
  level: QualityLevel;
  shadowMap: boolean;
  antialias: boolean;
  particleCount: number;
  fogDensity: number;
  waterSegments: number;
  vegetationCount: number;
  dpr: number;
}

function detectQuality(): QualityLevel {
  if (typeof navigator === 'undefined') return 'medium';
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (isMobile || memory <= 2 || cores <= 2) return 'low';
  if (memory <= 4 || cores <= 4) return 'medium';
  return 'high';
}

const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1;

const PRESETS: Record<QualityLevel, QualitySettings> = {
  low: { level: 'low', shadowMap: false, antialias: false, particleCount: 20, fogDensity: 0.05, waterSegments: 16, vegetationCount: 30, dpr: Math.min(dpr, 1.5) },
  medium: { level: 'medium', shadowMap: true, antialias: true, particleCount: 60, fogDensity: 0.04, waterSegments: 32, vegetationCount: 70, dpr: Math.min(dpr, 2) },
  high: { level: 'high', shadowMap: true, antialias: true, particleCount: 150, fogDensity: 0.035, waterSegments: 64, vegetationCount: 150, dpr: Math.min(dpr, 2) },
};

class PerformanceManagerClass {
  private quality: QualityLevel;
  private listeners: Set<(s: QualitySettings) => void> = new Set();

  constructor() { this.quality = detectQuality(); }

  get settings(): QualitySettings { return PRESETS[this.quality]; }
  get level(): QualityLevel { return this.quality; }

  setQuality(level: QualityLevel) {
    this.quality = level;
    for (const fn of this.listeners) fn(this.settings);
  }

  subscribe(fn: (s: QualitySettings) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const PerformanceManager = new PerformanceManagerClass();
