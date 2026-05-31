import { create } from 'zustand';
import {
  grainProcessingFramework,
  type ProcessingResult,
  type AngleEfficiencyMapping,
} from '../framework';
import {
  getHydraulicParams,
  getSieveConfig,
  saveHydraulicParams,
  saveSieveConfig,
  saveSnapshot as saveSnapshotApi,
  getSnapshots,
} from '../services/api';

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

interface SimulatorState {
  waterFlow: number;
  wheelRadius: number;
  wheelEfficiency: number;
  meshSize: number;
  swingAmplitude: number;
  swingFrequency: number;
  sieveAngle: number;
  usageTime: number;
  processingResult: ProcessingResult | null;
  snapshots: Snapshot[];
  angleMappings: AngleEfficiencyMapping[];
  isLoading: boolean;
  setWaterFlow: (value: number) => void;
  setWheelRadius: (value: number) => void;
  setWheelEfficiency: (value: number) => void;
  setMeshSize: (value: number) => void;
  setSwingAmplitude: (value: number) => void;
  setSwingFrequency: (value: number) => void;
  setSieveAngle: (value: number) => void;
  setUsageTime: (value: number) => void;
  process: () => void;
  loadInitialData: () => Promise<void>;
  saveCurrentSnapshot: () => Promise<void>;
  loadSnapshots: () => Promise<void>;
  simulateCleaning: () => void;
  loadAngleMappings: () => void;
  clearAngleMappings: () => void;
}

export const useSimulatorStore = create<SimulatorState>((set, get) => ({
  waterFlow: 50,
  wheelRadius: 1.5,
  wheelEfficiency: 0.75,
  meshSize: 80,
  swingAmplitude: 0.1,
  swingFrequency: 2,
  sieveAngle: 15,
  usageTime: 0,
  processingResult: null,
  snapshots: [],
  angleMappings: [],
  isLoading: false,

  setWaterFlow: (value: number) => {
    set({ waterFlow: value });
    get().process();
  },
  setWheelRadius: (value: number) => {
    set({ wheelRadius: value });
    get().process();
  },
  setWheelEfficiency: (value: number) => {
    set({ wheelEfficiency: value });
    get().process();
  },
  setMeshSize: (value: number) => {
    set({ meshSize: value });
    get().process();
  },
  setSwingAmplitude: (value: number) => {
    set({ swingAmplitude: value });
    get().process();
  },
  setSwingFrequency: (value: number) => {
    set({ swingFrequency: value });
    get().process();
  },
  setSieveAngle: (value: number) => {
    set({ sieveAngle: value });
    get().process();
  },
  setUsageTime: (value: number) => {
    set({ usageTime: value });
    get().process();
  },

  process: () => {
    const state = get();
    const result = grainProcessingFramework.process({
      waterFlow: state.waterFlow,
      wheelRadius: state.wheelRadius,
      wheelEfficiency: state.wheelEfficiency,
      meshSize: state.meshSize,
      swingAmplitude: state.swingAmplitude,
      sieveAngle: state.sieveAngle,
      usageTime: state.usageTime,
    });
    set({ processingResult: result });
  },

  loadInitialData: async () => {
    set({ isLoading: true });
    try {
      const [hydraulicParams, sieveConfig] = await Promise.all([
        getHydraulicParams(),
        getSieveConfig(),
      ]);

      if (hydraulicParams) {
        set({
          waterFlow: hydraulicParams.water_flow,
          wheelRadius: hydraulicParams.wheel_radius,
          wheelEfficiency: hydraulicParams.efficiency,
        });
      }

      if (sieveConfig) {
        set({
          meshSize: sieveConfig.mesh_size,
          swingAmplitude: sieveConfig.swing_amplitude,
          swingFrequency: sieveConfig.swing_frequency,
          sieveAngle: sieveConfig.sieve_angle ?? 15,
        });
      }

      get().process();
      get().loadAngleMappings();
      await get().loadSnapshots();
    } catch (error) {
      console.error('Failed to load initial data:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  saveCurrentSnapshot: async () => {
    const state = get();
    const result = state.processingResult;
    if (!result) return;

    await Promise.all([
      saveHydraulicParams({
        water_flow: state.waterFlow,
        wheel_radius: state.wheelRadius,
        efficiency: state.wheelEfficiency,
      }),
      saveSieveConfig({
        mesh_size: state.meshSize,
        swing_amplitude: state.swingAmplitude,
        swing_frequency: state.swingFrequency,
        sieve_angle: state.sieveAngle,
      }),
      saveSnapshotApi({
        water_flow: state.waterFlow,
        mesh_size: state.meshSize,
        wheel_rotation_speed: result.transmission.wheelRotationSpeed,
        sieve_swing_speed: result.transmission.sieveSwingSpeed,
        sieve_efficiency: result.sifting.sieveEfficiency,
        flour_fineness: result.sifting.flourFineness,
        power_output: result.transmission.powerOutput,
        sieve_angle: state.sieveAngle,
        usage_time: state.usageTime,
        blockage_rate: result.blockage.blockageRate,
        particle_fine: result.particleDistribution.fine,
        particle_medium: result.particleDistribution.medium,
        particle_coarse: result.particleDistribution.coarse,
        particle_very_coarse: result.particleDistribution.veryCoarse,
      }),
    ]);
    await get().loadSnapshots();
    get().loadAngleMappings();
  },

  loadSnapshots: async () => {
    const snapshots = await getSnapshots(50);
    set({ snapshots });
  },

  simulateCleaning: () => {
    grainProcessingFramework.simulateCleaning();
    set({ usageTime: 0 });
    get().process();
  },

  loadAngleMappings: () => {
    const mappings = grainProcessingFramework.getAngleEfficiencyStore().getAllMappings();
    set({ angleMappings: mappings });
  },

  clearAngleMappings: () => {
    grainProcessingFramework.clearMappings();
    set({ angleMappings: [] });
  },
}));
