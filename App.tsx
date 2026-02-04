import React, { useEffect, useState, useMemo } from 'react';
import { 
  FileText, 
  Printer, 
  Leaf, 
  TrendingUp, 
  BarChart3,
  PieChart as PieIcon,
  Activity,
  TreePine,
  Droplets,
  CloudFog,
  Coins
} from 'lucide-react';
import { fetchPrintData, getDashboardStats, getDepartmentUsage, getSmartTrend, getEfficiencyStats, getUniqueOptions, downloadCSV } from './services/printService';
import { generateEcoInsights } from './services/aiService';
import { PrintRecord, DashboardStats, DepartmentUsage, TrendData, EfficiencyStats } from './types';
import StatsCard from './components/StatsCard';
import { DepartmentChart, EfficiencyChart, TrendChart } from './components/Charts';
import FilterBar from './components/FilterBar';
import InsightModal from './components/InsightModal';

const App: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [rawData, setRawData] = useState<PrintRecord[]>([]);
  
  // Filter States
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [filterOptions, setFilterOptions] = useState<{years: string[], departments: string[]}>({ years: [], departments: [] });

  // AI Modal States
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiContent, setAiContent] = useState<string>('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchPrintData();
        setRawData(data);
        setFilterOptions(getUniqueOptions(data));
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Filter Logic
  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      const yearMatch = selectedYear === 'All' || item.date.startsWith(selectedYear);
      const deptMatch = selectedDept === 'All' || item.department === selectedDept;
      return yearMatch && deptMatch;
    });
  }, [rawData, selectedYear, selectedDept]);

  // Derived Stats based on filtered Data
  const stats = useMemo(() => getDashboardStats(filteredData), [filteredData]);
  const deptData = useMemo(() => getDepartmentUsage(filteredData), [filteredData]);
  const trendData = useMemo(() => getSmartTrend(filteredData), [filteredData]);
  const efficiencyData = useMemo(() => getEfficiencyStats(filteredData), [filteredData]);

  const handleExport = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `ecoprint-data-${dateStr}.csv`;
    downloadCSV(filteredData, filename);
  };

  const handleGenerateAI = async () => {
    setIsAiModalOpen(true);
    // Only generate if we haven't generated for this session or want to force refresh.
    // For now, let's regenerate every time to respect current filters.
    setAiLoading(true);
    setAiContent(''); // Clear previous content
    
    try {
      const insight = await generateEcoInsights(stats, deptData, trendData, efficiencyData);
      setAiContent(insight);
    } catch (error) {
      setAiContent("Failed to generate insights. Please check your connection.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center flex-col">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-500 mb-4"></div>
          <Leaf className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[130%] w-6 h-6 text-emerald-500" />
        </div>
        <p className="text-emerald-800 font-medium tracking-wide">Loading Eco Analytics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Modern Header with Glassmorphism */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-emerald-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-emerald-400 to-teal-500 p-2.5 rounded-xl shadow-lg shadow-emerald-200">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-800 to-teal-700 tracking-tight">EcoPrint</h1>
              <p className="text-[10px] uppercase tracking-wider font-semibold text-emerald-600/70">Resource Analytics</p>
            </div>
          </div>
          <div className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full hidden sm:block">
            Last updated: {new Date().toLocaleDateString()}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro & Filter Section */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
            <p className="text-slate-500 mt-1">Track paper consumption and promote sustainability.</p>
          </div>
          <div className="w-full lg:w-auto">
            <FilterBar 
              years={filterOptions.years}
              departments={filterOptions.departments}
              selectedYear={selectedYear}
              selectedDept={selectedDept}
              onYearChange={setSelectedYear}
              onDeptChange={setSelectedDept}
              onExport={handleExport}
              onGenerateAI={handleGenerateAI}
            />
          </div>
        </div>

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Total Sheets" 
            value={stats.totalSheets.toLocaleString()} 
            icon={FileText} 
            subtext="Paper consumed"
          />
          <StatsCard 
            title="Print Jobs" 
            value={stats.totalRequests.toLocaleString()} 
            icon={Printer} 
            subtext="Total requests"
          />
          <StatsCard 
            title="Daily Average" 
            value={stats.dailyAverage.toLocaleString()} 
            icon={Activity} 
            subtext="Sheets / active day"
          />
          <StatsCard 
            title="Top Department" 
            value={stats.mostActiveDept} 
            icon={TrendingUp} 
            subtext="Most active"
          />
        </div>

        {/* Impact & Cost Section (New Feature) */}
        <div>
          <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center">
            <Leaf className="w-5 h-5 text-emerald-500 mr-2" />
            Environmental Impact & Cost
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
             {/* Cost */}
             <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-5 rounded-2xl border border-orange-100 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider">Estimated Cost</p>
                    <h4 className="text-2xl font-bold text-slate-800 mt-1">฿{stats.estimatedCost.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</h4>
                  </div>
                  <Coins className="w-8 h-8 text-orange-300 opacity-80" />
                </div>
                <p className="text-[10px] text-orange-400 mt-2">Based on avg. paper & toner cost</p>
             </div>

             {/* Trees */}
             <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-5 rounded-2xl border border-green-100 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold text-green-600 uppercase tracking-wider">Trees Impacted</p>
                    <h4 className="text-2xl font-bold text-slate-800 mt-1">{stats.treesConsumed.toFixed(2)}</h4>
                  </div>
                  <TreePine className="w-8 h-8 text-green-300 opacity-80" />
                </div>
                <p className="text-[10px] text-green-600 mt-2">~8,333 sheets = 1 tree</p>
             </div>

             {/* CO2 */}
             <div className="bg-gradient-to-br from-slate-50 to-gray-100 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CO₂ Emissions</p>
                    <h4 className="text-2xl font-bold text-slate-800 mt-1">{stats.co2Emitted.toFixed(1)} <span className="text-sm font-normal text-slate-400">kg</span></h4>
                  </div>
                  <CloudFog className="w-8 h-8 text-slate-300 opacity-80" />
                </div>
                <p className="text-[10px] text-slate-400 mt-2">Production footprint</p>
             </div>

             {/* Water */}
             <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-5 rounded-2xl border border-blue-100 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-semibold text-blue-500 uppercase tracking-wider">Water Used</p>
                    <h4 className="text-2xl font-bold text-slate-800 mt-1">{stats.waterConsumed.toFixed(1)} <span className="text-sm font-normal text-slate-400">L</span></h4>
                  </div>
                  <Droplets className="w-8 h-8 text-blue-300 opacity-80" />
                </div>
                <p className="text-[10px] text-blue-400 mt-2">Paper manufacturing process</p>
             </div>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Trend Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-emerald-50 rounded-lg">
                  <Activity className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-800">Consumption Trend</h3>
                  <p className="text-xs text-slate-400">
                    {selectedYear === 'All' ? 'Yearly Overview' : `Monthly Breakdown for ${selectedYear}`}
                  </p>
                </div>
              </div>
            </div>
            {trendData.length > 0 ? (
               <TrendChart data={trendData} />
            ) : (
              <div className="h-80 flex items-center justify-center text-slate-400">No data for selected filters</div>
            )}
          </div>

          {/* Efficiency Pie Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
             <div className="flex items-center space-x-2 mb-2">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <PieIcon className="w-5 h-5 text-purple-600" />
                </div>
                <h3 className="font-bold text-lg text-slate-800">Efficiency</h3>
              </div>
            <p className="text-sm text-slate-500 mb-6">1-sided vs 2-sided printing ratio.</p>
            <div className="flex-grow flex items-center justify-center relative">
              <EfficiencyChart data={efficiencyData} />
              {/* Center Text Overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="text-center">
                    <span className="block text-2xl font-bold text-slate-700">
                      {Math.round((efficiencyData[1]?.value / (stats.totalRequests || 1)) * 100)}%
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Eco Rate</span>
                 </div>
              </div>
            </div>
            <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100/50">
               <p className="text-sm text-emerald-800 font-medium flex items-center">
                 <Leaf className="w-4 h-4 mr-2" />
                 Target: Aim for 50% Eco printing.
               </p>
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-50 rounded-lg">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-bold text-lg text-slate-800">Usage by Department</h3>
            </div>
            <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">Top 10 Active</span>
          </div>
          {deptData.length > 0 ? (
            <DepartmentChart data={deptData} />
          ) : (
             <div className="h-80 flex items-center justify-center text-slate-400">No department data available</div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-center pt-8 border-t border-slate-200/50">
           <div className="text-center">
              <p className="text-sm font-semibold text-slate-600">EcoPrint Analytics Dashboard</p>
              <p className="text-xs text-slate-400 mt-1">
                Data powered by Google Sheets • Built for Sustainability
              </p>
           </div>
        </div>

        {/* AI Insight Modal */}
        <InsightModal 
          isOpen={isAiModalOpen} 
          isLoading={aiLoading} 
          content={aiContent} 
          onClose={() => setIsAiModalOpen(false)} 
        />

      </main>
    </div>
  );
};

export default App;