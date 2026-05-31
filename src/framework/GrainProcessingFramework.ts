import { TransmissionSystem } from './TransmissionSystem';
import { SiftingSystem } from './SiftingSystem';
import { BlockageSystem } from './BlockageSystem';
import { AngleEfficiencyStore, angleEfficiencyStore } from './AngleEfficiencyStore';
import type {
  ProcessingParams,
  ProcessingResult,
  FrameworkConfig,
  ParticleDistribution,
} from './types';
import { DEFAULT_CONFIG } from './types';

export class GrainProcessingFramework {
  private transmission: TransmissionSystem;
  private sifting: SiftingSystem;
  private blockage: BlockageSystem;
  private angleStore: AngleEfficiencyStore;
  private config: FrameworkConfig;
  private processingHistory: ProcessingResult[] = [];

  constructor(config?: Partial<FrameworkConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.transmission = new TransmissionSystem(this.config);
    this.sifting = new SiftingSystem(this.config);
    this.blockage = new BlockageSystem(this.config);
    this.angleStore = angleEfficiencyStore;
  }

  process(params: ProcessingParams): ProcessingResult {
    const transmissionResult = this.transmission.calculate(
      params.waterFlow,
      params.wheelRadius,
      params.wheelEfficiency
    );

    const blockageResult = this.blockage.calculate(
      params.usageTime,
      params.meshSize
    );

    const blockageFactor = this.blockage.getBlockageFactor(blockageResult.blockageRate);

    const siftingResult = this.sifting.calculate(
      params.waterFlow,
      blockageResult.effectiveMeshSize,
      params.meshSize,
      params.sieveAngle,
      transmissionResult.sieveSwingSpeed,
      blockageFactor
    );

    const particleDistribution = this.sifting.calculateParticleDistribution(
      siftingResult.flourFineness,
      siftingResult.sieveEfficiency,
      blockageResult.effectiveMeshSize
    );

    const result: ProcessingResult = {
      transmission: transmissionResult,
      sifting: siftingResult,
      blockage: blockageResult,
      particleDistribution,
      timestamp: Date.now(),
    };

    this.processingHistory.push(result);
    if (this.processingHistory.length > 1000) {
      this.processingHistory.shift();
    }

    this.angleStore.addMapping(
      params.sieveAngle,
      siftingResult.sieveEfficiency,
      particleDistribution
    );

    return result;
  }

  getTransmissionSystem(): TransmissionSystem {
    return this.transmission;
  }

  getSiftingSystem(): SiftingSystem {
    return this.sifting;
  }

  getBlockageSystem(): BlockageSystem {
    return this.blockage;
  }

  getAngleEfficiencyStore(): AngleEfficiencyStore {
    return this.angleStore;
  }

  getProcessingHistory(): ProcessingResult[] {
    return [...this.processingHistory];
  }

  clearHistory(): void {
    this.processingHistory = [];
  }

  simulateCleaning(): void {
    this.blockage.simulateCleaning();
  }

  getCleaningRecommendation(blockageRate: number): string {
    return this.blockage.getCleaningRecommendation(blockageRate);
  }

  getTimeUntilCleaning(usageTime: number, targetBlockage?: number): number {
    return this.blockage.getTimeUntilCleaning(usageTime, targetBlockage);
  }

  getRetentionTime(sieveAngle: number): number {
    return this.sifting.calculateRetentionTime(sieveAngle);
  }

  getStoredEfficiency(angle: number): number | null {
    return this.angleStore.getInterpolatedEfficiency(angle);
  }

  getStoredDistribution(angle: number): ParticleDistribution | null {
    return this.angleStore.getInterpolatedDistribution(angle);
  }

  getAnalyticsReport() {
    const storeReport = this.angleStore.generateAnalyticsReport();

    const avgEfficiency = this.processingHistory.length > 0
      ? this.processingHistory.reduce((sum, r) => sum + r.sifting.sieveEfficiency, 0) / this.processingHistory.length
      : 0;

    const avgBlockage = this.processingHistory.length > 0
      ? this.processingHistory.reduce((sum, r) => sum + r.blockage.blockageRate, 0) / this.processingHistory.length
      : 0;

    return {
      ...storeReport,
      averageEfficiency: avgEfficiency,
      averageBlockage: avgBlockage,
      totalProcessings: this.processingHistory.length,
    };
  }

  exportMappings(): string {
    return this.angleStore.exportToJSON();
  }

  importMappings(json: string): void {
    this.angleStore.importFromJSON(json);
  }

  clearMappings(): void {
    this.angleStore.clear();
  }
}

export const grainProcessingFramework = new GrainProcessingFramework();
