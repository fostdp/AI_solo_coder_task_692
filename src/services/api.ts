import type { Snapshot } from '../utils/physics';

const API_BASE = '/api/simulator';

export interface HydraulicParams {
  id: number;
  water_flow: number;
  wheel_radius: number;
  efficiency: number;
  created_at: string;
}

export interface SieveConfig {
  id: number;
  mesh_size: number;
  swing_amplitude: number;
  swing_frequency: number;
  sieve_angle: number;
  created_at: string;
}

export interface FlourType {
  id: number;
  name: string;
  ancient_name: string;
  origin: string;
  dynasty: string;
  protein_content: number;
  ash_content: number;
  default_mesh_size: number;
  color: string;
  description: string;
  processing_method: string;
  historical_usage: string;
}

export interface SieveAnalysisResult {
  flour_type: FlourType;
  retention_time: number;
  blockage_rate: number;
  effective_mesh_size: number;
  sieve_efficiency: number;
  flour_fineness: number;
  particle_distribution: {
    fine: number;
    medium: number;
    coarse: number;
    very_coarse: number;
  };
  angle_efficiency_curve: Array<{
    angle: number;
    theoretical_efficiency: number;
    actual_efficiency: number | null;
    sample_count: number;
  }>;
  recommendations: string[];
}

export async function getHydraulicParams(): Promise<HydraulicParams | null> {
  try {
    const response = await fetch(`${API_BASE}/hydraulic-params`);
    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Failed to get hydraulic params:', error);
    return null;
  }
}

export async function saveHydraulicParams(params: {
  water_flow: number;
  wheel_radius: number;
  efficiency: number;
}): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/hydraulic-params`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Failed to save hydraulic params:', error);
    return false;
  }
}

export async function getSieveConfig(): Promise<SieveConfig | null> {
  try {
    const response = await fetch(`${API_BASE}/sieve-config`);
    const data = await response.json();
    return data.success ? data.data : null;
  } catch (error) {
    console.error('Failed to get sieve config:', error);
    return null;
  }
}

export async function saveSieveConfig(config: {
  mesh_size: number;
  swing_amplitude: number;
  swing_frequency: number;
  sieve_angle: number;
}): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/sieve-config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Failed to save sieve config:', error);
    return false;
  }
}

export async function saveSnapshot(snapshot: {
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
}): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/snapshot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Failed to save snapshot:', error);
    return false;
  }
}

export async function getSnapshots(limit: number = 50): Promise<Snapshot[]> {
  try {
    const response = await fetch(`${API_BASE}/snapshots?limit=${limit}`);
    const data = await response.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Failed to get snapshots:', error);
    return [];
  }
}
