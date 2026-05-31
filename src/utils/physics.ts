export interface SimulationParams {
  waterFlow: number;
  wheelRadius: number;
  efficiency: number;
  meshSize: number;
  swingAmplitude: number;
  sieveAngle: number;
  usageTime: number;
}

export interface ParticleSizeDistribution {
  fine: number;
  medium: number;
  coarse: number;
  veryCoarse: number;
}

export interface SimulationResult {
  wheelRotationSpeed: number;
  sieveSwingSpeed: number;
  sieveEfficiency: number;
  flourFineness: number;
  powerOutput: number;
  retentionTime: number;
  blockageRate: number;
  effectiveMeshSize: number;
  particleDistribution: ParticleSizeDistribution;
}

export function calculateSimulation(params: SimulationParams): SimulationResult {
  const { waterFlow, wheelRadius, efficiency, meshSize, swingAmplitude, sieveAngle, usageTime } = params;

  const waterDensity = 1000;
  const gravity = 9.81;
  const powerOutput = (waterDensity * gravity * waterFlow * wheelRadius * efficiency) / 1000;

  const wheelRotationSpeed = Math.sqrt(powerOutput * 10) / wheelRadius;

  const gearRatio = 3;
  const sieveSwingSpeed = wheelRotationSpeed / gearRatio;

  const angleRadians = (sieveAngle * Math.PI) / 180;
  const baseRetentionTime = 2.5;
  const angleFactor = Math.cos(angleRadians);
  const retentionTime = baseRetentionTime * angleFactor + 0.5;

  const maxBlockage = 0.7;
  const blockageRate = maxBlockage * (1 - Math.exp(-usageTime / 180));
  const effectiveMeshSize = meshSize * (1 - blockageRate * 0.4);

  const flowFactor = Math.min(waterFlow / 100, 1);
  const meshFactor = Math.max(0.2, 1 - effectiveMeshSize / 200);
  const retentionFactor = Math.min(1, retentionTime / baseRetentionTime);
  const blockageFactor = 1 - blockageRate * 0.6;

  const sieveEfficiency = Math.max(0.05, Math.min(0.95, flowFactor * meshFactor * retentionFactor * blockageFactor * efficiency));

  const baseFineness = 200 - effectiveMeshSize + sieveSwingSpeed * 10;
  const flourFineness = Math.max(20, baseFineness * (1 - blockageRate * 0.25));

  const particleDistribution = calculateParticleDistribution(flourFineness, sieveEfficiency, effectiveMeshSize);

  return {
    wheelRotationSpeed,
    sieveSwingSpeed,
    sieveEfficiency,
    flourFineness,
    powerOutput,
    retentionTime,
    blockageRate,
    effectiveMeshSize,
    particleDistribution,
  };
}

function calculateParticleDistribution(
  fineness: number,
  efficiency: number,
  effectiveMesh: number
): ParticleSizeDistribution {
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

export interface Snapshot {
  id: number;
  water_flow: number;
  mesh_size: number;
  wheel_rotation_speed: number;
  sieve_swing_speed: number;
  sieve_efficiency: number;
  flour_fineness: number;
  power_output: number;
  sieve_angle: number;
  usage_time: number;
  blockage_rate: number;
  particle_fine: number;
  particle_medium: number;
  particle_coarse: number;
  particle_very_coarse: number;
  timestamp: string;
}
