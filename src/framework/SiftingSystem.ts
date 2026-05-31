import type { FrameworkConfig, SiftingResult, ParticleDistribution } from './types';
import { DEFAULT_CONFIG } from './types';

export class SiftingSystem {
  private config: FrameworkConfig;

  constructor(config?: Partial<FrameworkConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  calculate(
    waterFlow: number,
    effectiveMeshSize: number,
    nominalMeshSize: number,
    sieveAngle: number,
    sieveSwingSpeed: number,
    blockageFactor: number
  ): SiftingResult {
    const retentionTime = this.calculateRetentionTime(sieveAngle);
    const flowFactor = this.calculateFlowFactor(waterFlow);
    const meshFactor = this.calculateMeshFactor(effectiveMeshSize);
    const retentionFactor = this.calculateRetentionFactor(retentionTime);

    const sieveEfficiency = this.calculateSieveEfficiency(
      flowFactor,
      meshFactor,
      retentionFactor,
      blockageFactor
    );

    const flourFineness = this.calculateFlourFineness(
      effectiveMeshSize,
      sieveSwingSpeed,
      blockageFactor
    );

    return {
      sieveEfficiency,
      flourFineness,
      retentionTime,
      effectiveFlowFactor: flowFactor,
    };
  }

  calculateRetentionTime(sieveAngle: number): number {
    const angleRadians = (sieveAngle * Math.PI) / 180;
    const angleFactor = Math.cos(angleRadians);
    return this.config.baseRetentionTime * angleFactor + 0.5;
  }

  private calculateFlowFactor(waterFlow: number): number {
    return Math.min(waterFlow / 100, 1);
  }

  private calculateMeshFactor(effectiveMeshSize: number): number {
    return Math.max(0.2, 1 - effectiveMeshSize / 200);
  }

  private calculateRetentionFactor(retentionTime: number): number {
    return Math.min(1, retentionTime / this.config.baseRetentionTime);
  }

  private calculateSieveEfficiency(
    flowFactor: number,
    meshFactor: number,
    retentionFactor: number,
    blockageFactor: number
  ): number {
    const baseEfficiency = flowFactor * meshFactor * retentionFactor * blockageFactor;
    return Math.max(0.05, Math.min(0.95, baseEfficiency));
  }

  private calculateFlourFineness(
    effectiveMeshSize: number,
    sieveSwingSpeed: number,
    blockageFactor: number
  ): number {
    const baseFineness = 200 - effectiveMeshSize + sieveSwingSpeed * 10;
    const fineness = baseFineness * (1 - (1 - blockageFactor) * 0.25);
    return Math.max(20, fineness);
  }

  calculateParticleDistribution(
    fineness: number,
    efficiency: number,
    effectiveMesh: number
  ): ParticleDistribution {
    const finenessRatio = fineness / 200;

    let veryCoarse = Math.max(0, (1 - finenessRatio) * 0.3 * (1 - efficiency));
    let coarse = Math.max(0, 0.35 - finenessRatio * 0.2) * (1 - efficiency * 0.5);
    let medium = 0.35 + finenessRatio * 0.2;
    let fine = 0.3 + finenessRatio * 0.4 * efficiency;

    const total = veryCoarse + coarse + medium + fine;
    veryCoarse = (veryCoarse / total) * 100;
    coarse = (coarse / total) * 100;
    medium = (medium / total) * 100;
    fine = (fine / total) * 100;

    return {
      fine: Math.round(fine * 10) / 10,
      medium: Math.round(medium * 10) / 10,
      coarse: Math.round(coarse * 10) / 10,
      veryCoarse: Math.round(veryCoarse * 10) / 10,
    };
  }

  getAngleEfficiencyCorrelation(sieveAngle: number, baseEfficiency: number): number {
    const angleRadians = (sieveAngle * Math.PI) / 180;
    const angleFactor = Math.cos(angleRadians);
    return baseEfficiency * (0.5 + 0.5 * angleFactor);
  }
}
