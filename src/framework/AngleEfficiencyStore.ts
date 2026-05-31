import type { AngleEfficiencyMapping, ParticleDistribution } from './types';

const STORAGE_KEY = 'grain_processing_angle_mappings';

export class AngleEfficiencyStore {
  private mappings: Map<number, AngleEfficiencyMapping>;
  private persistToStorage: boolean;

  constructor(persistToStorage: boolean = true) {
    this.mappings = new Map();
    this.persistToStorage = persistToStorage;
    this.loadFromStorage();
  }

  addMapping(
    angle: number,
    efficiency: number,
    finenessDistribution: ParticleDistribution
  ): void {
    const normalizedAngle = Math.round(angle * 10) / 10;
    const existing = this.mappings.get(normalizedAngle);

    if (existing) {
      const totalSamples = existing.sampleCount + 1;
      existing.efficiency =
        (existing.efficiency * existing.sampleCount + efficiency) / totalSamples;
      existing.finenessDistribution = this.averageDistributions(
        existing.finenessDistribution,
        finenessDistribution,
        existing.sampleCount,
        1
      );
      existing.sampleCount = totalSamples;
    } else {
      this.mappings.set(normalizedAngle, {
        angle: normalizedAngle,
        efficiency,
        finenessDistribution: { ...finenessDistribution },
        sampleCount: 1,
      });
    }

    this.saveToStorage();
  }

  private averageDistributions(
    d1: ParticleDistribution,
    d2: ParticleDistribution,
    weight1: number,
    weight2: number
  ): ParticleDistribution {
    const totalWeight = weight1 + weight2;
    return {
      fine: (d1.fine * weight1 + d2.fine * weight2) / totalWeight,
      medium: (d1.medium * weight1 + d2.medium * weight2) / totalWeight,
      coarse: (d1.coarse * weight1 + d2.coarse * weight2) / totalWeight,
      veryCoarse: (d1.veryCoarse * weight1 + d2.veryCoarse * weight2) / totalWeight,
    };
  }

  getMapping(angle: number): AngleEfficiencyMapping | undefined {
    const normalizedAngle = Math.round(angle * 10) / 10;
    return this.mappings.get(normalizedAngle);
  }

  getInterpolatedEfficiency(angle: number): number | null {
    const sortedAngles = this.getSortedAngles();
    if (sortedAngles.length === 0) return null;

    if (angle <= sortedAngles[0]) {
      return this.mappings.get(sortedAngles[0])?.efficiency ?? null;
    }
    if (angle >= sortedAngles[sortedAngles.length - 1]) {
      return this.mappings.get(sortedAngles[sortedAngles.length - 1])?.efficiency ?? null;
    }

    for (let i = 0; i < sortedAngles.length - 1; i++) {
      if (angle >= sortedAngles[i] && angle <= sortedAngles[i + 1]) {
        const lower = this.mappings.get(sortedAngles[i]);
        const upper = this.mappings.get(sortedAngles[i + 1]);
        if (!lower || !upper) continue;

        const ratio = (angle - sortedAngles[i]) / (sortedAngles[i + 1] - sortedAngles[i]);
        return lower.efficiency * (1 - ratio) + upper.efficiency * ratio;
      }
    }

    return null;
  }

  getInterpolatedDistribution(angle: number): ParticleDistribution | null {
    const sortedAngles = this.getSortedAngles();
    if (sortedAngles.length === 0) return null;

    if (angle <= sortedAngles[0]) {
      return this.mappings.get(sortedAngles[0])?.finenessDistribution ?? null;
    }
    if (angle >= sortedAngles[sortedAngles.length - 1]) {
      return this.mappings.get(sortedAngles[sortedAngles.length - 1])?.finenessDistribution ?? null;
    }

    for (let i = 0; i < sortedAngles.length - 1; i++) {
      if (angle >= sortedAngles[i] && angle <= sortedAngles[i + 1]) {
        const lower = this.mappings.get(sortedAngles[i]);
        const upper = this.mappings.get(sortedAngles[i + 1]);
        if (!lower || !upper) continue;

        const ratio = (angle - sortedAngles[i]) / (sortedAngles[i + 1] - sortedAngles[i]);
        return {
          fine: lower.finenessDistribution.fine * (1 - ratio) + upper.finenessDistribution.fine * ratio,
          medium: lower.finenessDistribution.medium * (1 - ratio) + upper.finenessDistribution.medium * ratio,
          coarse: lower.finenessDistribution.coarse * (1 - ratio) + upper.finenessDistribution.coarse * ratio,
          veryCoarse: lower.finenessDistribution.veryCoarse * (1 - ratio) + upper.finenessDistribution.veryCoarse * ratio,
        };
      }
    }

    return null;
  }

  getSortedAngles(): number[] {
    return Array.from(this.mappings.keys()).sort((a, b) => a - b);
  }

  getAllMappings(): AngleEfficiencyMapping[] {
    return Array.from(this.mappings.values()).sort((a, b) => a.angle - b.angle);
  }

  clear(): void {
    this.mappings.clear();
    this.saveToStorage();
  }

  private saveToStorage(): void {
    if (!this.persistToStorage || typeof localStorage === 'undefined') return;

    try {
      const data = Array.from(this.mappings.entries());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save angle efficiency mappings:', e);
    }
  }

  private loadFromStorage(): void {
    if (!this.persistToStorage || typeof localStorage === 'undefined') return;

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const entries: [number, AngleEfficiencyMapping][] = JSON.parse(data);
        this.mappings = new Map(entries);
      }
    } catch (e) {
      console.warn('Failed to load angle efficiency mappings:', e);
    }
  }

  exportToJSON(): string {
    return JSON.stringify(this.getAllMappings(), null, 2);
  }

  importFromJSON(json: string): void {
    try {
      const mappings: AngleEfficiencyMapping[] = JSON.parse(json);
      this.mappings.clear();
      mappings.forEach((m) => this.mappings.set(m.angle, m));
      this.saveToStorage();
    } catch (e) {
      console.error('Failed to import angle efficiency mappings:', e);
    }
  }

  generateAnalyticsReport(): {
    totalSamples: number;
    angleRange: { min: number; max: number } | null;
    optimalAngle: number | null;
  } {
    const allMappings = this.getAllMappings();
    if (allMappings.length === 0) {
      return { totalSamples: 0, angleRange: null, optimalAngle: null };
    }

    const totalSamples = allMappings.reduce((sum, m) => sum + m.sampleCount, 0);
    const angles = allMappings.map((m) => m.angle);
    const angleRange = { min: Math.min(...angles), max: Math.max(...angles) };

    const optimalMapping = allMappings.reduce((best, current) =>
      current.efficiency > best.efficiency ? current : best
    );

    return {
      totalSamples,
      angleRange,
      optimalAngle: optimalMapping.angle,
    };
  }
}

export const angleEfficiencyStore = new AngleEfficiencyStore();
