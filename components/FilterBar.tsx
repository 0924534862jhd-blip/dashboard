import React from 'react';
import { Filter, Download, Sparkles } from 'lucide-react';

interface FilterBarProps {
  years: string[];
  departments: string[];
  selectedYear: string;
  selectedDept: string;
  onYearChange: (year: string) => void;
  onDeptChange: (dept: string) => void;
  onExport: () => void;
  onGenerateAI: () => void;
}

const FilterBar: React.FC<FilterBarProps> = ({
  years,
  departments,
  selectedYear,
  selectedDept,
  onYearChange,
  onDeptChange,
  onExport,
  onGenerateAI
}) => {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex flex-col xl:flex-row xl:items-center gap-4">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center flex-grow">
        <div className="flex items-center space-x-2 text-emerald-700 font-medium whitespace-nowrap">
          <Filter className="w-5 h-5" />
          <span>Filters:</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          {/* Year Select */}
          <div className="relative group w-full sm:w-auto">
            <label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="block w-full min-w-[140px] pl-3 pr-10 py-2 text-base border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-lg bg-slate-50 hover:bg-white transition-colors cursor-pointer"
            >
              <option value="All">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          {/* Department Select */}
          <div className="relative group w-full sm:w-auto">
            <label className="block text-xs font-medium text-slate-400 mb-1 ml-1">Department</label>
            <select
              value={selectedDept}
              onChange={(e) => onDeptChange(e.target.value)}
              className="block w-full min-w-[200px] pl-3 pr-10 py-2 text-base border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm rounded-lg bg-slate-50 hover:bg-white transition-colors cursor-pointer"
            >
              <option value="All">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex items-center gap-3 w-full xl:w-auto justify-between xl:justify-end border-t xl:border-t-0 pt-3 xl:pt-0 border-slate-100">
        {(selectedYear !== 'All' || selectedDept !== 'All') && (
          <button 
            onClick={() => { onYearChange('All'); onDeptChange('All'); }}
            className="text-xs font-medium text-red-500 hover:text-red-600 underline whitespace-nowrap"
          >
            Reset Filters
          </button>
        )}
        
        <div className="flex items-center gap-2">
          <button 
            onClick={onGenerateAI}
            className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg active:scale-95 group"
          >
            <Sparkles className="w-4 h-4 text-yellow-300 group-hover:animate-pulse" />
            <span>AI Insight</span>
          </button>

          <button 
            onClick={onExport}
            className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border border-slate-200 shadow-sm hover:shadow active:scale-95"
            title="Export CSV"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;