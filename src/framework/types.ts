export interface ProcessingParams {
  waterFlow: number;
  wheelRadius: number;
  wheelEfficiency: number;
  meshSize: number;
  swingAmplitude: number;
  sieveAngle: number;
  usageTime: number;
}

export interface TransmissionResult {
  wheelRotationSpeed: number;
  sieveSwingSpeed: number;
  powerOutput: number;
  gearRatio: number;
  transmissionEfficiency: number;
}

export interface SiftingResult {
  sieveEfficiency: number;
  flourFineness: number;
  retentionTime: number;
  effectiveFlowFactor: number;
}

export interface BlockageResult {
  blockageRate: number;
  effectiveMeshSize: number;
  cleaningUrgency: 'low' | 'medium' | 'high' | 'critical';
}

export interface ParticleDistribution {
  fine: number;
  medium: number;
  coarse: number;
  veryCoarse: number;
}

export interface ProcessingResult {
  transmission: TransmissionResult;
  sifting: SiftingResult;
  blockage: BlockageResult;
  particleDistribution: ParticleDistribution;
  timestamp: number;
}

export interface AngleEfficiencyMapping {
  angle: number;
  efficiency: number;
  finenessDistribution: ParticleDistribution;
  sampleCount: number;
}

export interface FrameworkConfig {
  waterDensity: number;
  gravity: number;
  maxBlockageRate: number;
  baseRetentionTime: number;
  gearTransmissionEfficiency: number;
}

export const DEFAULT_CONFIG: FrameworkConfig = {
  waterDensity: 1000,
  gravity: 9.81,
  maxBlockageRate: 0.7,
  baseRetentionTime: 2.5,
  gearTransmissionEfficiency: 0.85,
};
