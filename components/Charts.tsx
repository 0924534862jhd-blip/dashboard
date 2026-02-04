import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
  AreaChart, Area
} from 'recharts';
import { DepartmentUsage, TrendData, EfficiencyStats } from '../types';

const PIE_COLORS = ['#f87171', '#34d399']; // Soft Red, Soft Emerald
const BAR_COLOR = '#10b981'; 
const AREA_COLOR = '#10b981';
const AREA_FILL = '#ecfdf5';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-slate-100 shadow-xl rounded-lg text-sm">
        <p className="font-semibold text-slate-700 mb-1">{label}</p>
        <p className="text-emerald-600 font-bold">
          {`${payload[0].value.toLocaleString()} sheets`}
        </p>
      </div>
    );
  }
  return null;
};

// --- Efficiency Pie Chart ---
interface EfficiencyChartProps {
  data: EfficiencyStats[];
}

export const EfficiencyChart: React.FC<EfficiencyChartProps> = ({ data }) => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span className="text-slate-500 font-medium ml-1">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// --- Department Bar Chart ---
interface DeptChartProps {
  data: DepartmentUsage[];
}

export const DepartmentChart: React.FC<DeptChartProps> = ({ data }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data.slice(0, 10)} // Show top 10 only for cleaner UI
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="department" 
            type="category" 
            width={120} 
            tick={{ fontSize: 12, fill: '#64748b', fontWeight: 500 }} 
            interval={0}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip cursor={{ fill: '#f8fafc' }} content={<CustomTooltip />} />
          <Bar 
            dataKey="sheets" 
            fill={BAR_COLOR} 
            radius={[0, 6, 6, 0]} 
            barSize={24} 
            name="Sheets Used" 
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// --- Trend Area Chart ---
interface TrendChartProps {
  data: TrendData[];
}

export const TrendChart: React.FC<TrendChartProps> = ({ data }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorSheets" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={AREA_COLOR} stopOpacity={0.2}/>
              <stop offset="95%" stopColor={AREA_COLOR} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 11, fill: '#94a3b8' }} 
            axisLine={false}
            tickLine={false}
            dy={10}
            minTickGap={30}
          />
          <YAxis 
            tick={{ fontSize: 11, fill: '#94a3b8' }} 
            axisLine={false}
            tickLine={false}
            dx={-10}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="sheets" 
            stroke={AREA_COLOR} 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorSheets)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};