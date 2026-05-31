import { useEffect } from 'react';
import { Factory } from 'lucide-react';
import SimulatorCanvas from '../components/SimulatorCanvas';
import ControlPanel from '../components/ControlPanel';
import DataPanel from '../components/DataPanel';
import { useSimulatorStore } from '../store/simulatorStore';

export default function Home() {
  const { loadInitialData, isLoading } = useSimulatorStore();

  useEffect(() => {
    loadInitialData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-100 to-amber-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-amber-600 border-t-transparent mx-auto mb-4" />
          <p className="text-amber-800 text-lg">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 to-amber-200">
      <header className="bg-amber-800 text-white py-4 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3">
            <Factory className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">古代水力罗面机模拟</h1>
              <p className="text-amber-200 text-sm">Ancient Hydraulic Flour Sieve Simulator</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3">
            <ControlPanel />
          </div>

          <div className="lg:col-span-6">
            <div className="bg-amber-50 rounded-xl shadow-lg p-4 border border-amber-200">
              <h2 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                <Factory className="w-5 h-5" />
                模拟演示
              </h2>
              <SimulatorCanvas />
              <div className="mt-4 text-sm text-amber-700 bg-amber-100 rounded-lg p-3">
                <p className="font-medium mb-1">工作原理：</p>
                <p>水流冲击水轮产生旋转动力，通过传动机构带动罗面机左右摆动，使面粉通过筛网进行分级筛选。调节左侧参数观察不同条件下的筛分效果。</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <DataPanel />
          </div>
        </div>
      </main>

      <footer className="bg-amber-800 text-amber-200 py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-sm">
          <p>古代水力罗面机模拟器 - 传承千年智慧，体验古法工艺</p>
        </div>
      </footer>
    </div>
  );
}
