import type { FrameworkConfig, TransmissionResult } from './types';
import { DEFAULT_CONFIG } from './types';

export class TransmissionSystem {
  private config: FrameworkConfig;
  private gearRatio: number = 3;

  constructor(config?: Partial<FrameworkConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  calculate(
    waterFlow: number, wheelRadius: number, wheelEfficiency: number): TransmissionResult {
    const powerOutput = this.calculatePowerOutput(waterFlow, wheelRadius, wheelEfficiency);
    const wheelRotationSpeed = this.calculateWheelRotationSpeed(powerOutput, wheelRadius);
    const sieveSwingSpeed = this.calculateSieveSwingSpeed(wheelRotationSpeed);

    return {
      wheelRotationSpeed,
      sieveSwingSpeed,
      powerOutput,
      gearRatio: this.gearRatio,
      transmissionEfficiency: this.config.gearTransmissionEfficiency,
    };
  }

  private calculatePowerOutput(
    waterFlow: number,
    wheelRadius: number,
    wheelEfficiency: number
  ): number {
    const { waterDensity, gravity } = this.config;
    return (waterDensity * gravity * waterFlow * wheelRadius * wheelEfficiency) / 1000;
  }

  private calculateWheelRotationSpeed(powerOutput: number, wheelRadius: number): number {
    return Math.sqrt(Math.max(powerOutput * 10, 0.1)) / wheelRadius;
  }

  private calculateSieveSwingSpeed(wheelRotationSpeed: number): number {
    return (wheelRotationSpeed / this.gearRatio) * this.config.gearTransmissionEfficiency;
  }

  setGearRatio(ratio: number): void {
    this.gearRatio = Math.max(1, Math.min(10, ratio));
  }

  getGearRatio(): number {
    return this.gearRatio;
  }
}
