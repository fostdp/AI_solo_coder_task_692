import { Droplets, Grid3X3, Gauge, Settings2, Save, ArrowUpRight, Timer, AlertTriangle, RefreshCw } from 'lucide-react';
import { useSimulatorStore } from '../store/simulatorStore';
import type { ProcessingResult } from '../framework';

export default function ControlPanel() {
  const {
    waterFlow = 50,
    wheelRadius = 1.5,
    wheelEfficiency = 0.75,
    meshSize = 80,
    swingAmplitude = 0.1,
    sieveAngle = 15,
    usageTime = 0,
    setWaterFlow,
    setWheelRadius,
    setWheelEfficiency,
    setMeshSize,
    setSwingAmplitude,
    setSieveAngle,
    setUsageTime,
    saveCurrentSnapshot,
    simulateCleaning,
    processingResult,
  } = useSimulatorStore();

  const result = processingResult as ProcessingResult | null;
  const blockageRate = result?.blockage.blockageRate ?? 0;
  const retentionTime = result?.sifting.retentionTime ?? 0;
  const cleaningUrgency = result?.blockage.cleaningUrgency ?? 'low';
  const blockagePercent = (blockageRate * 100).toFixed(0);

  return (
    <div className="bg-amber-50 rounded-xl shadow-lg p-6 border border-amber-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-amber-900 flex items-center gap-2">
          <Settings2 className="w-6 h-6" />
          控制面板
        </h2>
        <button
          onClick={saveCurrentSnapshot}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
        >
          <Save className="w-4 h-4" />
          保存快照
        </button>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-amber-800 mb-4 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-blue-500" />
            水力参数
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">水流流量</label>
                <span className="text-sm font-bold text-blue-600">{waterFlow.toFixed(1)} L/s</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="1"
                value={waterFlow}
                onChange={(e) => setWaterFlow(parseFloat(e.target.value))}
                className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>10</span>
                <span>100</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">水轮半径</label>
                <span className="text-sm font-bold text-blue-600">{wheelRadius.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={wheelRadius}
                onChange={(e) => setWheelRadius(parseFloat(e.target.value))}
                className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0.5</span>
                <span>3.0</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">水轮效率</label>
                <span className="text-sm font-bold text-blue-600">{(wheelEfficiency * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="0.95"
                step="0.05"
                value={wheelEfficiency}
                onChange={(e) => setWheelEfficiency(parseFloat(e.target.value))}
                className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>30%</span>
                <span>95%</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-amber-800 mb-4 flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-amber-600" />
            筛网参数
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">筛网目数</label>
                <span className="text-sm font-bold text-amber-600">{meshSize} 目</span>
              </div>
              <input
                type="range"
                min="30"
                max="150"
                step="5"
                value={meshSize}
                onChange={(e) => setMeshSize(parseInt(e.target.value))}
                className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>粗筛 (30)</span>
                <span>细筛 (150)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">摆动幅度</label>
                <span className="text-sm font-bold text-amber-600">{swingAmplitude.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.3"
                step="0.01"
                value={swingAmplitude}
                onChange={(e) => setSwingAmplitude(parseFloat(e.target.value))}
                className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>0.05</span>
                <span>0.30</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                  <ArrowUpRight className="w-4 h-4" />
                  筛网倾角
                </label>
                <span className="text-sm font-bold text-amber-600">{sieveAngle.toFixed(0)}°</span>
              </div>
              <input
                type="range"
                min="5"
                max="45"
                step="1"
                value={sieveAngle}
                onChange={(e) => setSieveAngle(parseFloat(e.target.value))}
                className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>平缓 (5°)</span>
                <span>陡峭 (45°)</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                物料停留时间: {retentionTime.toFixed(2)}s (倾角越大，停留越短，效率越低)
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-amber-800 flex items-center gap-2">
              <Timer className="w-5 h-5 text-orange-500" />
              使用状态
            </h3>
            <button
              onClick={simulateCleaning}
              className="flex items-center gap-1 px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
            >
              <RefreshCw className="w-3 h-3" />
              清洗筛网
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-gray-700">累积使用时间</label>
                <span className="text-sm font-bold text-orange-600">{usageTime.toFixed(0)} 分钟</span>
              </div>
              <input
                type="range"
                min="0"
                max="600"
                step="5"
                value={usageTime}
                onChange={(e) => setUsageTime(parseFloat(e.target.value))}
                className="w-full h-2 bg-orange-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>新筛网</span>
                <span>10小时</span>
              </div>
            </div>

            <div className={`p-3 rounded-lg ${
              cleaningUrgency === 'critical' ? 'bg-red-50 border border-red-200' :
              cleaningUrgency === 'high' ? 'bg-orange-50 border border-orange-200' :
              cleaningUrgency === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
              'bg-gray-50'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`w-5 h-5 ${
                    cleaningUrgency === 'critical' ? 'text-red-500' :
                    cleaningUrgency === 'high' ? 'text-orange-500' :
                    cleaningUrgency === 'medium' ? 'text-yellow-500' :
                    'text-gray-400'
                  }`} />
                  <span className="text-sm font-medium text-gray-700">筛网堵塞率</span>
                </div>
                <span className={`text-sm font-bold ${
                  cleaningUrgency === 'critical' ? 'text-red-600' :
                  cleaningUrgency === 'high' ? 'text-orange-600' :
                  cleaningUrgency === 'medium' ? 'text-yellow-600' :
                  'text-gray-600'
                }`}>
                  {blockagePercent}%
                </span>
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    cleaningUrgency === 'critical' ? 'bg-red-500' :
                    cleaningUrgency === 'high' ? 'bg-orange-500' :
                    cleaningUrgency === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${blockagePercent}%` }}
                />
              </div>
              {cleaningUrgency === 'critical' && (
                <p className="text-xs text-red-600 mt-2">⚠️ 堵塞严重，建议立即清洗筛网</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <Gauge className="w-5 h-5 text-green-600" />
            参数说明
          </h3>
          <div className="text-sm text-gray-600 space-y-2">
            <p><span className="font-medium">水流流量：</span>水流越大，水轮转速越快，筛分效率越高</p>
            <p><span className="font-medium">筛网目数：</span>目数越高，筛孔越小，面粉越细但效率降低</p>
            <p><span className="font-medium">筛网倾角：</span>倾角越大，物料停留时间越短，筛分效率越低</p>
            <p><span className="font-medium">使用时间：</span>使用越久，筛网堵塞越严重，筛分效果越差</p>
          </div>
        </div>
      </div>
    </div>
  );
}
