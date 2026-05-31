import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'data', 'simulator.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS hydraulic_params (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      water_flow REAL NOT NULL,
      wheel_radius REAL NOT NULL,
      efficiency REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sieve_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mesh_size INTEGER NOT NULL,
      swing_amplitude REAL NOT NULL,
      swing_frequency REAL NOT NULL,
      sieve_angle REAL NOT NULL DEFAULT 15,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sieve_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      water_flow REAL NOT NULL,
      mesh_size INTEGER NOT NULL,
      wheel_rotation_speed REAL NOT NULL,
      sieve_swing_speed REAL NOT NULL,
      sieve_efficiency REAL NOT NULL,
      flour_fineness REAL NOT NULL,
      power_output REAL NOT NULL,
      sieve_angle REAL NOT NULL DEFAULT 15,
      usage_time REAL NOT NULL DEFAULT 0,
      blockage_rate REAL NOT NULL DEFAULT 0,
      particle_fine REAL NOT NULL DEFAULT 0,
      particle_medium REAL NOT NULL DEFAULT 0,
      particle_coarse REAL NOT NULL DEFAULT 0,
      particle_very_coarse REAL NOT NULL DEFAULT 0,
      flour_type_id INTEGER,
      FOREIGN KEY (flour_type_id) REFERENCES flour_types(id),
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS flour_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      ancient_name TEXT NOT NULL,
      origin TEXT NOT NULL,
      dynasty TEXT NOT NULL,
      protein_content REAL NOT NULL,
      ash_content REAL NOT NULL,
      default_mesh_size INTEGER NOT NULL,
      color TEXT NOT NULL,
      description TEXT NOT NULL,
      processing_method TEXT NOT NULL,
      historical_usage TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_snapshots_timestamp ON sieve_snapshots(timestamp);
    CREATE INDEX IF NOT EXISTS idx_snapshots_flour_type ON sieve_snapshots(flour_type_id);
  `);

  const paramsCount = db.prepare('SELECT COUNT(*) as count FROM hydraulic_params').get() as { count: number };
  if (paramsCount.count === 0) {
    db.prepare(`
      INSERT INTO hydraulic_params (water_flow, wheel_radius, efficiency)
      VALUES (?, ?, ?)
    `).run(50, 1.5, 0.75);
  }

  const configCount = db.prepare('SELECT COUNT(*) as count FROM sieve_configs').get() as { count: number };
  if (configCount.count === 0) {
    db.prepare(`
      INSERT INTO sieve_configs (mesh_size, swing_amplitude, swing_frequency, sieve_angle)
      VALUES (?, ?, ?, ?)
    `).run(80, 0.1, 2, 15);
  }

  const flourCount = db.prepare('SELECT COUNT(*) as count FROM flour_types').get() as { count: number };
  if (flourCount.count === 0) {
    const flourTypes = [
      ['上白粉', '白面', '中原地区', '唐代', 12.5, 0.55, 100, '#FFFFFF', '最精细的小麦粉，专供贵族食用', '水磨三遍，细绢罗筛', '宫廷糕点、高档面食'],
      ['中白粉', '次白面', '中原地区', '宋代', 11.5, 0.65, 80, '#FAF9F6', '中等细度，较为普及', '水磨二遍，粗罗筛', '日常面食、馒头'],
      ['下白粉', '黑面', '中原地区', '元代', 10.5, 0.85, 60, '#E8E4DC', '较粗的面粉，含麸皮较多', '水磨一遍，罗筛', '平民日常食用'],
      ['麦粉', '全麦粉', '北方地区', '明代', 13.5, 1.2, 40, '#D4C9B8', '整粒小麦磨制，营养丰富', '石磨粗磨，不筛', '粗粮、杂粮馒头'],
      ['糯米粉', '粉', '江南地区', '唐代', 6.5, 0.3, 120, '#FFFAF0', '糯米磨制，粘性大', '水浸后水磨，细绢罗', '汤圆、年糕、元宵'],
      ['粟米粉', '小米粉', '北方地区', '汉代', 9.0, 0.7, 70, '#F5DEB3', '小米磨制，黄色', '石磨磨制，粗罗筛', '小米粥、窝窝头'],
      ['黍米粉', '黄米粉', '北方地区', '先秦', 9.5, 0.8, 65, '#F4A460', '黄米磨制，粘性', '石磨磨制', '年糕、粘糕'],
      ['豆粉', '菽粉', '中原地区', '汉代', 35.0, 2.5, 80, '#D2B48C', '大豆磨制，蛋白质高', '石磨磨制，细罗筛', '豆制品、面食添加'],
    ];

    const insertStmt = db.prepare(`
      INSERT INTO flour_types (
        name, ancient_name, origin, dynasty, protein_content,
        ash_content, default_mesh_size, color, description,
        processing_method, historical_usage
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    flourTypes.forEach(flour => {
      insertStmt.run(...flour);
    });
  }

  console.log('Database initialized successfully');
}

export function getHydraulicParams() {
  return db.prepare('SELECT * FROM hydraulic_params ORDER BY id DESC LIMIT 1').get();
}

export function saveHydraulicParams(params: { water_flow: number; wheel_radius: number; efficiency: number }) {
  return db.prepare(`
    INSERT INTO hydraulic_params (water_flow, wheel_radius, efficiency)
    VALUES (?, ?, ?)
  `).run(params.water_flow, params.wheel_radius, params.efficiency);
}

export function getSieveConfig() {
  return db.prepare('SELECT * FROM sieve_configs ORDER BY id DESC LIMIT 1').get();
}

export function saveSieveConfig(config: { mesh_size: number; swing_amplitude: number; swing_frequency: number; sieve_angle: number }) {
  return db.prepare(`
    INSERT INTO sieve_configs (mesh_size, swing_amplitude, swing_frequency, sieve_angle)
    VALUES (?, ?, ?, ?)
  `).run(config.mesh_size, config.swing_amplitude, config.swing_frequency, config.sieve_angle);
}

export function saveSnapshot(snapshot: {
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
}) {
  return db.prepare(`
    INSERT INTO sieve_snapshots (
      water_flow, mesh_size, wheel_rotation_speed, sieve_swing_speed,
      sieve_efficiency, flour_fineness, power_output, sieve_angle,
      usage_time, blockage_rate, particle_fine, particle_medium,
      particle_coarse, particle_very_coarse
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    snapshot.water_flow,
    snapshot.mesh_size,
    snapshot.wheel_rotation_speed,
    snapshot.sieve_swing_speed,
    snapshot.sieve_efficiency,
    snapshot.flour_fineness,
    snapshot.power_output,
    snapshot.sieve_angle,
    snapshot.usage_time,
    snapshot.blockage_rate,
    snapshot.particle_fine,
    snapshot.particle_medium,
    snapshot.particle_coarse,
    snapshot.particle_very_coarse
  );
}

export function getSnapshots(limit: number = 50) {
  return db.prepare(`
    SELECT s.*, f.name as flour_name, f.ancient_name as flour_ancient_name
    FROM sieve_snapshots s
    LEFT JOIN flour_types f ON s.flour_type_id = f.id
    ORDER BY s.timestamp DESC
    LIMIT ?
  `).all(limit);
}

export function getFlourTypes() {
  return db.prepare('SELECT * FROM flour_types ORDER BY id').all();
}

export function getFlourTypeById(id: number) {
  return db.prepare('SELECT * FROM flour_types WHERE id = ?').get(id);
}

export function getSieveAnalysis(params: {
  flourTypeId: number;
  waterFlow: number;
  meshSize: number;
  sieveAngle: number;
  usageTime: number;
}) {
  const flourType = getFlourTypeById(params.flourTypeId);
  if (!flourType) return null;

  const { flourTypeId, waterFlow, meshSize, sieveAngle, usageTime } = params;

  const angleRadians = (sieveAngle * Math.PI) / 180;
  const retentionTime = 2.5 * Math.cos(angleRadians) + 0.5;
  const blockageRate = 0.7 * (1 - Math.exp(-usageTime / 180));
  const effectiveMesh = meshSize * (1 - blockageRate * 0.4);

  const flowFactor = Math.min(waterFlow / 100, 1);
  const meshFactor = Math.max(0.2, 1 - effectiveMesh / 200);
  const retentionFactor = Math.min(1, retentionTime / 2.5);
  const blockageFactor = 1 - blockageRate * 0.6;
  const flourFactor = 1 - ((flourType as any).protein_content / 40);

  const efficiency = Math.max(0.05, Math.min(0.95,
    flowFactor * meshFactor * retentionFactor * blockageFactor * flourFactor
  ));

  const baseFineness = 200 - effectiveMesh;
  const fineness = Math.max(20, baseFineness * (1 - blockageRate * 0.25));

  const finenessRatio = fineness / 200;
  let veryCoarse = Math.max(0, (1 - finenessRatio) * 0.3 * (1 - efficiency));
  let coarse = Math.max(0, 0.35 - finenessRatio * 0.2) * (1 - efficiency * 0.5);
  let medium = 0.35 + finenessRatio * 0.2;
  let fine = 0.3 + finenessRatio * 0.4 * efficiency;
  const total = veryCoarse + coarse + medium + fine;

  const snapshots = db.prepare(`
    SELECT sieve_angle, AVG(sieve_efficiency) as avg_efficiency, COUNT(*) as count
    FROM sieve_snapshots
    WHERE flour_type_id = ? AND mesh_size = ?
    GROUP BY sieve_angle
    ORDER BY sieve_angle
  `).all(flourTypeId, meshSize);

  const angleEfficiencyCurve = [];
  for (let angle = 5; angle <= 45; angle += 5) {
    const angRad = (angle * Math.PI) / 180;
    const retTime = 2.5 * Math.cos(angRad) + 0.5;
    const retFactor = Math.min(1, retTime / 2.5);
    const eff = Math.max(0.05, Math.min(0.95,
      flowFactor * meshFactor * retFactor * blockageFactor * flourFactor
    ));
    const historical = snapshots.find((s: any) => s.sieve_angle === angle);
    angleEfficiencyCurve.push({
      angle,
      theoretical_efficiency: Math.round(eff * 1000) / 10,
      actual_efficiency: historical ? Math.round(historical.avg_efficiency * 1000) / 10 : null,
      sample_count: historical ? historical.count : 0,
    });
  }

  return {
    flour_type: flourType,
    retention_time: Math.round(retentionTime * 100) / 100,
    blockage_rate: Math.round(blockageRate * 1000) / 1000,
    effective_mesh_size: Math.round(effectiveMesh),
    sieve_efficiency: Math.round(efficiency * 1000) / 1000,
    flour_fineness: Math.round(fineness),
    particle_distribution: {
      fine: Math.round((fine / total) * 100) / 10,
      medium: Math.round((medium / total) * 100) / 10,
      coarse: Math.round((coarse / total) * 100) / 10,
      very_coarse: Math.round((veryCoarse / total) * 100) / 10,
    },
    angle_efficiency_curve: angleEfficiencyCurve,
    recommendations: generateRecommendations(efficiency, blockageRate, retentionTime),
  };
}

function generateRecommendations(efficiency: number, blockageRate: number, retentionTime: number): string[] {
  const recommendations: string[] = [];

  if (efficiency < 0.3) {
    recommendations.push('筛分效率过低，建议增大水流流量或减小筛网倾角');
  } else if (efficiency < 0.5) {
    recommendations.push('筛分效率一般，可适当调整参数以提高产量');
  } else if (efficiency > 0.8) {
    recommendations.push('筛分效率优秀，当前参数组合较为理想');
  }

  if (blockageRate > 0.4) {
    recommendations.push('筛网堵塞严重，建议立即清洗筛网');
  } else if (blockageRate > 0.2) {
    recommendations.push('筛网开始堵塞，建议安排清洗维护');
  }

  if (retentionTime < 1.5) {
    recommendations.push('物料停留时间较短，筛分可能不充分，建议减小倾角');
  } else if (retentionTime > 2.8) {
    recommendations.push('物料停留时间较长，筛分充分但效率偏低，可适当增大倾角');
  }

  if (recommendations.length === 0) {
    recommendations.push('运行状态良好，各项参数在合理范围内');
  }

  return recommendations;
}

export default db;
