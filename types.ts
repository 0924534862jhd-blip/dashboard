export interface PrintRecord {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: number; // 1 or 2
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface TrendData {
  date: string; // Represents the time label (e.g., "2023", "2024-01-01")
  sheets: number;
}

export interface DepartmentUsage {
  department: string;
  sheets: number;
}

export interface EfficiencyStats {
  name: string;
  value: number;
}

export interface DashboardStats {
  totalSheets: number;
  totalRequests: number;
  mostActiveDept: string;
  dailyAverage: number;
  // New Impact Stats
  treesConsumed: number;
  co2Emitted: number;   // in kg
  waterConsumed: number; // in liters
  estimatedCost: number; // in currency unit (e.g., THB)
}