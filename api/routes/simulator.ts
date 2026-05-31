import express, { type Request, type Response } from 'express';
import {
  getHydraulicParams,
  saveHydraulicParams,
  getSieveConfig,
  saveSieveConfig,
  saveSnapshot,
  getSnapshots,
  getFlourTypes,
  getFlourTypeById,
  getSieveAnalysis,
} from '../db.js';

const router = express.Router();

router.get('/hydraulic-params', (req: Request, res: Response) => {
  try {
    const params = getHydraulicParams();
    res.json({
      success: true,
      data: params,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get hydraulic parameters',
    });
  }
});

router.post('/hydraulic-params', (req: Request, res: Response) => {
  try {
    const { water_flow, wheel_radius, efficiency } = req.body;
    if (water_flow === undefined || wheel_radius === undefined || efficiency === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
      });
    }
    saveHydraulicParams({ water_flow, wheel_radius, efficiency });
    res.json({
      success: true,
      message: 'Hydraulic parameters saved successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save hydraulic parameters',
    });
  }
});

router.get('/sieve-config', (req: Request, res: Response) => {
  try {
    const config = getSieveConfig();
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get sieve configuration',
    });
  }
});

router.post('/sieve-config', (req: Request, res: Response) => {
  try {
    const { mesh_size, swing_amplitude, swing_frequency, sieve_angle } = req.body;
    if (mesh_size === undefined || swing_amplitude === undefined || swing_frequency === undefined || sieve_angle === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
      });
    }
    saveSieveConfig({ mesh_size, swing_amplitude, swing_frequency, sieve_angle });
    res.json({
      success: true,
      message: 'Sieve configuration saved successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save sieve configuration',
    });
  }
});

router.post('/snapshot', (req: Request, res: Response) => {
  try {
    const {
      water_flow,
      mesh_size,
      wheel_rotation_speed,
      sieve_swing_speed,
      sieve_efficiency,
      flour_fineness,
      power_output,
      sieve_angle,
      usage_time,
      blockage_rate,
      particle_fine,
      particle_medium,
      particle_coarse,
      particle_very_coarse,
    } = req.body;

    if (
      water_flow === undefined ||
      mesh_size === undefined ||
      wheel_rotation_speed === undefined ||
      sieve_swing_speed === undefined ||
      sieve_efficiency === undefined ||
      flour_fineness === undefined ||
      power_output === undefined ||
      sieve_angle === undefined ||
      usage_time === undefined ||
      blockage_rate === undefined ||
      particle_fine === undefined ||
      particle_medium === undefined ||
      particle_coarse === undefined ||
      particle_very_coarse === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
      });
    }

    saveSnapshot({
      water_flow,
      mesh_size,
      wheel_rotation_speed,
      sieve_swing_speed,
      sieve_efficiency,
      flour_fineness,
      power_output,
      sieve_angle,
      usage_time,
      blockage_rate,
      particle_fine,
      particle_medium,
      particle_coarse,
      particle_very_coarse,
    });

    res.json({
      success: true,
      message: 'Snapshot saved successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to save snapshot',
    });
  }
});

router.get('/snapshots', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const snapshots = getSnapshots(limit);
    res.json({
      success: true,
      data: snapshots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get snapshots',
    });
  }
});

router.post('/calculate', (req: Request, res: Response) => {
  try {
    const { water_flow, wheel_radius, efficiency, mesh_size, swing_amplitude, sieve_angle, usage_time } = req.body;

    if (
      water_flow === undefined ||
      wheel_radius === undefined ||
      efficiency === undefined ||
      mesh_size === undefined ||
      swing_amplitude === undefined ||
      sieve_angle === undefined ||
      usage_time === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
      });
    }

    const waterDensity = 1000;
    const gravity = 9.81;
    const powerOutput = (waterDensity * gravity * water_flow * wheel_radius * efficiency) / 1000;

    const wheelRotationSpeed = Math.sqrt(powerOutput * 10) / wheel_radius;

    const gearRatio = 3;
    const sieveSwingSpeed = wheelRotationSpeed / gearRatio;

    const angleRadians = (sieve_angle * Math.PI) / 180;
    const baseRetentionTime = 2.5;
    const angleFactor = Math.cos(angleRadians);
    const retentionTime = baseRetentionTime * angleFactor + 0.5;

    const maxBlockage = 0.7;
    const blockageRate = maxBlockage * (1 - Math.exp(-usage_time / 180));
    const effectiveMeshSize = mesh_size * (1 - blockageRate * 0.4);

    const flowFactor = Math.min(water_flow / 100, 1);
    const meshFactor = Math.max(0.2, 1 - effectiveMeshSize / 200);
    const retentionFactor = Math.min(1, retentionTime / baseRetentionTime);
    const blockageFactor = 1 - blockageRate * 0.6;

    const sieveEfficiency = Math.max(0.05, Math.min(0.95, flowFactor * meshFactor * retentionFactor * blockageFactor * efficiency));

    const baseFineness = 200 - effectiveMeshSize + sieveSwingSpeed * 10;
    const flourFineness = Math.max(20, baseFineness * (1 - blockageRate * 0.25));

    const finenessRatio = flourFineness / 200;
    let veryCoarse = Math.max(0, (1 - finenessRatio) * 0.3 * (1 - sieveEfficiency));
    let coarse = Math.max(0, 0.35 - finenessRatio * 0.2) * (1 - sieveEfficiency * 0.5);
    let medium = 0.35 + finenessRatio * 0.2;
    let fine = 0.3 + finenessRatio * 0.4 * sieveEfficiency;

    const total = veryCoarse + coarse + medium + fine;
    veryCoarse = (veryCoarse / total) * 100;
    coarse = (coarse / total) * 100;
    medium = (medium / total) * 100;
    fine = (fine / total) * 100;

    res.json({
      success: true,
      data: {
        wheel_rotation_speed: wheelRotationSpeed,
        sieve_swing_speed: sieveSwingSpeed,
        sieve_efficiency: sieveEfficiency,
        flour_fineness: flourFineness,
        power_output: powerOutput,
        retention_time: retentionTime,
        blockage_rate: blockageRate,
        effective_mesh_size: effectiveMeshSize,
        particle_distribution: {
          fine: Math.round(fine * 10) / 10,
          medium: Math.round(medium * 10) / 10,
          coarse: Math.round(coarse * 10) / 10,
          very_coarse: Math.round(veryCoarse * 10) / 10,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to calculate simulation parameters',
    });
  }
});

router.get('/flour-types', (req: Request, res: Response) => {
  try {
    const flourTypes = getFlourTypes();
    res.json({
      success: true,
      data: flourTypes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get flour types',
    });
  }
});

router.get('/flour-types/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const flourType = getFlourTypeById(id);
    if (!flourType) {
      return res.status(404).json({
        success: false,
        error: 'Flour type not found',
      });
    }
    res.json({
      success: true,
      data: flourType,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get flour type',
    });
  }
});

router.post('/sieve-analysis', (req: Request, res: Response) => {
  try {
    const { flour_type_id, water_flow, mesh_size, sieve_angle, usage_time } = req.body;

    if (
      flour_type_id === undefined ||
      water_flow === undefined ||
      mesh_size === undefined ||
      sieve_angle === undefined ||
      usage_time === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters',
      });
    }

    const analysis = getSieveAnalysis({
      flourTypeId: flour_type_id,
      waterFlow: water_flow,
      meshSize: mesh_size,
      sieveAngle: sieve_angle,
      usageTime: usage_time,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Flour type not found',
      });
    }

    res.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to perform sieve analysis',
    });
  }
});

export default router;
