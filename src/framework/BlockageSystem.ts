import type { FrameworkConfig, BlockageResult } from './types';
import { DEFAULT_CONFIG } from './types';

export type CleaningUrgency = 'low' | 'medium' | 'high' | 'critical';

export class BlockageSystem {
  private config: FrameworkConfig;
  private accumulatedParticles: number = 0;
  private lastCleanTime: number = 0;

  constructor(config?: Partial<FrameworkConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  calculate(usageTime: number, nominalMeshSize: number): BlockageResult {
    const blockageRate = this.calculateBlockageRate(usageTime);
    const effectiveMeshSize = this.calculateEffectiveMeshSize(nominalMeshSize, blockageRate);
    const cleaningUrgency = this.determineCleaningUrgency(blockageRate);

    return {
      blockageRate,
      effectiveMeshSize,
      cleaningUrgency,
    };
  }

  private calculateBlockageRate(usageTime: number): number {
    const timeConstant = 180;
    return this.config.maxBlockageRate * (1 - Math.exp(-usageTime / timeConstant));
  }

  private calculateEffectiveMeshSize(nominalMeshSize: number, blockageRate: number): number {
    const meshReductionFactor = 0.4;
    return nominalMeshSize * (1 - blockageRate * meshReductionFactor);
  }

  private determineCleaningUrgency(blockageRate: number): CleaningUrgency {
    if (blockageRate >= 0.5) return 'critical';
    if (blockageRate >= 0.35) return 'high';
    if (blockageRate >= 0.2) return 'medium';
    return 'low';
  }

  getBlockageFactor(blockageRate: number): number {
    return 1 - blockageRate * 0.6;
  }

  simulateCleaning(): void {
    this.accumulatedParticles = 0;
    this.lastCleanTime = Date.now();
  }

  getCleaningRecommendation(blockageRate: number): string {
    const urgency = this.determineCleaningUrgency(blockageRate);
    switch (urgency) {
      case 'critical':
        return '立即清洗筛网 - 堵塞严重影响效率';
      case 'high':
        return '建议尽快清洗 - 效率明显下降';
      case 'medium':
        return '可安排清洗 - 效率开始下降';
      default:
        return '运行正常 - 无需清洗';
    }
  }

  getTimeUntilCleaning(usageTime: number, targetBlockage: number = 0.35): number {
    const timeConstant = 180;
    const currentBlockage = this.calculateBlockageRate(usageTime);
    if (currentBlockage >= targetBlockage) return 0;

    const ratio = targetBlockage / this.config.maxBlockageRate;
    const targetTime = -timeConstant * Math.log(1 - ratio);
    return Math.max(0, targetTime - usageTime);
  }
}
