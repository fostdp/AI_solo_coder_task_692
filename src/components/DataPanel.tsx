import { Activity, Zap, RotateCcw, Target, Wheat, Clock, TrendingUp, Layers, Download, Trash2 } from 'lucide-react';
import { useSimulatorStore } from '../store/simulatorStore';
import type { ProcessingResult } from '../framework';

export default function DataPanel() {
  const {
    processingResult,
    snapshots = [],
    angleMappings = [],
    clearAngleMappings,
  } = useSimulatorStore();

  const result = processingResult as ProcessingResult | null;

  const wheelRotationSpeed = result?.transmission.wheelRotationSpeed ?? 0;
  const sieveSwingSpeed = result?.transmission.sieveSwingSpeed ?? 0;
  const sieveEfficiency = result?.sifting.sieveEfficiency ?? 0;
  const flourFineness = result?.sifting.flourFineness ?? 0;
  const powerOutput = result?.transmission.powerOutput ?? 0;
  const blockageRate = result?.blockage.blockageRate ?? 0;
  const particleDistribution = result?.particleDistribution ?? { fine: 0, medium: 0, coarse: 0, veryCoarse: 0 };

  const fine = particleDistribution.fine ?? 0;
  const medium = particleDistribution.medium ?? 0;
  const coarse = particleDistribution.coarse ?? 0;
  const veryCoarse = particleDistribution.veryCoarse ?? 0;

  const efficiencyPercent = (sieveEfficiency * 100).toFixed(1);
  const efficiencyColor = sieveEfficiency > 0.6 ? 'text-green-600' : sieveEfficiency > 0.3 ? 'text-yellow-600' : 'text-red-600';

  const finenessLevel = flourFineness > 120 ? '特细粉' : flourFineness > 80 ? '中筋粉' : '粗粉';
  const finenessColor = flourFineness > 120 ? 'bg-purple-100 text-purple-700' : flourFineness > 80 ? 'bg-amber-100 text-amber-700' : 'bg-orange-100 text-orange-700';

  return (
    <div className="bg-amber-50 rounded-xl shadow-lg p-6 border border-amber-200">
      <h2 className="text-xl font-bold text-amber-900 flex items-center gap-2 mb-6">
        <Activity className="w-6 h-6" />
        实时数据
      </h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <RotateCcw className="w-5 h-5 text-blue-500" />
            <span className="text-sm text-gray-600">水轮转速</span>
          </div>
          <div className="text-2xl font-bold text-blue-700">
            {wheelRotationSpeed.toFixed(2)}
            <span className="text-sm font-normal text-gray-500 ml-1">rad/s</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span className="text-sm text-gray-600">输出功率</span>
          </div>
          <div className="text-2xl font-bold text-yellow-700">
            {powerOutput.toFixed(1)}
            <span className="text-sm font-normal text-gray-500 ml-1">kW</span>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-5 h-5 text-green-500" />
            <span className="text-sm text-gray-600">筛分效率</span>
          </div>
          <div className={`text-2xl font-bold ${efficiencyColor}`}>
            {efficiencyPercent}
            <span className="text-sm font-normal text-gray-500 ml-1">%</span>
          </div>
          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: `${efficiencyPercent}%`,
                backgroundColor: sieveEfficiency > 0.6 ? '#22c55e' : sieveEfficiency > 0.3 ? '#eab308' : '#ef4444'
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Wheat className="w-5 h-5 text-amber-500" />
            <span className="text-sm text-gray-600">面粉细度</span>
          </div>
          <div className="text-2xl font-bold text-amber-700">
            {flourFineness.toFixed(0)}
            <span className="text-sm font-normal text-gray-500 ml-1">目</span>
          </div>
          <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded ${finenessColor}`}>
            {finenessLevel}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-amber-800 flex items-center gap-2">
            <Layers className="w-5 h-5" />
            粒径分布
          </h3>
          {angleMappings.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const dataStr = JSON.stringify(angleMappings, null, 2);
                  const blob = new Blob([dataStr], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'angle-mappings.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
              >
                <Download className="w-3 h-3" />
                导出
              </button>
              <button
                onClick={clearAngleMappings}
                className="flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                清除
              </button>
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-purple-600 font-medium">细粉</span>
              <span className="text-gray-600">{fine.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-purple-500 h-3 rounded-full transition-all duration-300" style={{ width: `${fine}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-blue-600 font-medium">中粉</span>
              <span className="text-gray-600">{medium.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-blue-500 h-3 rounded-full transition-all duration-300" style={{ width: `${medium}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-amber-600 font-medium">粗粉</span>
              <span className="text-gray-600">{coarse.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-amber-500 h-3 rounded-full transition-all duration-300" style={{ width: `${coarse}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-red-600 font-medium">过粗颗粒</span>
              <span className="text-gray-600">{veryCoarse.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-red-500 h-3 rounded-full transition-all duration-300" style={{ width: `${veryCoarse}%` }} />
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          粒径分布反映面粉品质，细粉比例越高，面粉口感越细腻
        </p>
        {angleMappings.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              📊 已收集 {angleMappings.length} 组倾角-效率映射数据，最优倾角: {angleMappings.reduce((best, m) => m.efficiency > best.efficiency ? m : best).angle}°
            </p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h3 className="text-lg font-semibold text-amber-800 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          历史快照
        </h3>

        {snapshots.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>暂无快照数据</p>
            <p className="text-sm">点击"保存快照"按钮记录当前状态</p>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-64 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-2 font-medium text-gray-600">时间</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">水流</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">倾角</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">堵塞</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">效率</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">细度</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-600">细粉率</th>
                </tr>
              </thead>
              <tbody>
                {snapshots.slice(0, 10).map((snapshot) => (
                  <tr key={snapshot.id} className="border-b border-gray-100 hover:bg-amber-50">
                    <td className="py-2 px-2 text-gray-600">
                      {new Date(snapshot.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-2 px-2 text-blue-600">{snapshot.water_flow?.toFixed(0)}</td>
                    <td className="py-2 px-2 text-amber-600">{snapshot.sieve_angle?.toFixed(0)}°</td>
                    <td className="py-2 px-2">
                      <span className={`${(snapshot.blockage_rate ?? 0) > 0.4 ? 'text-red-600' : 'text-gray-600'}`}>
                        {((snapshot.blockage_rate ?? 0) * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <span className={(snapshot.sieve_efficiency ?? 0) > 0.6 ? 'text-green-600' : (snapshot.sieve_efficiency ?? 0) > 0.3 ? 'text-yellow-600' : 'text-red-600'}>
                        {((snapshot.sieve_efficiency ?? 0) * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-2 px-2 text-amber-700">{snapshot.flour_fineness?.toFixed(0)}</td>
                    <td className="py-2 px-2 text-purple-600">{snapshot.particle_fine?.toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
