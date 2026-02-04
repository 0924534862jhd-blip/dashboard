import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtext?: string;
  trend?: string; // Optional: "+5% from last month" (future proof)
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, subtext }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(6,182,212,0.1)] hover:shadow-[0_8px_30px_-4px_rgba(6,182,212,0.15)] transition-all duration-300 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
          {subtext && <p className="text-xs text-emerald-600 mt-2 font-medium bg-emerald-50 inline-block px-2 py-1 rounded-full">{subtext}</p>}
        </div>
        <div className="p-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl group-hover:from-emerald-100 group-hover:to-teal-100 transition-colors">
          <Icon className="w-6 h-6 text-emerald-600" />
        </div>
      </div>
    </div>
  );
};

export default StatsCard;