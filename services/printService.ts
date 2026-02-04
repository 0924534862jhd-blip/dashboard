import { PrintRecord, TrendData, DepartmentUsage, EfficiencyStats, DashboardStats } from '../types';

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSIhx0Gxp-edn3bVKBhoRxFzieB-4eXfQjHFkpA3wS2yDPQrvWd9V2SKf2NNWfxVBpT16YYFB83-ZQ2/pub?gid=0&single=true&output=csv';

// --- Constants for Impact Calculation ---
const CONSTANTS = {
  SHEETS_PER_TREE: 8333,
  CO2_PER_SHEET_KG: 0.0045,
  WATER_PER_SHEET_LITER: 0.05, 
  COST_PER_SHEET: 0.60
};

// --- CSV Parsing Helpers ---

const parseCSVLine = (text: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim().replace(/^"|"$/g, ''));
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim().replace(/^"|"$/g, ''));
  return result;
};

const normalizeDate = (dateStr: string): string => {
  if (!dateStr) return 'Unknown';
  
  // 1. Remove time part if exists
  const clean = dateStr.trim().split(/[ T]/)[0];
  
  let yearStr = '';
  let monthStr = '';
  let dayStr = '';

  // 2. Try Regex for common formats
  const isoMatch = clean.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/);
  if (isoMatch) {
     yearStr = isoMatch[1];
     monthStr = isoMatch[2].padStart(2, '0');
     dayStr = isoMatch[3].padStart(2, '0');
  } else {
     // Try DD/MM/YYYY
     const dmyMatch = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
     if (dmyMatch) {
       dayStr = dmyMatch[1].padStart(2, '0');
       monthStr = dmyMatch[2].padStart(2, '0');
       yearStr = dmyMatch[3];
     }
  }

  // 3. Construct standard date
  if (yearStr && monthStr && dayStr) {
    let year = parseInt(yearStr, 10);
    // Convert Buddhist Era (e.g., 2567 -> 2024)
    if (year > 2400) {
      year -= 543;
    }
    return `${year}-${monthStr}-${dayStr}`;
  }

  // 4. Fallback to JS Date parser
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    const year = d.getFullYear() > 2400 ? d.getFullYear() - 543 : d.getFullYear();
    const month = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  return 'Unknown'; 
};

const safeParseInt = (val: string): number => {
  if (!val) return 0;
  // Remove commas and non-numeric chars except dot and minus
  const clean = val.replace(/,/g, '').replace(/[^\d.-]/g, '');
  const num = parseFloat(clean); // Use parseFloat to handle decimals if any, though pages usually int
  return isNaN(num) ? 0 : Math.round(num);
};

const parseCSV = (text: string): PrintRecord[] => {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map(h => h.toLowerCase());
  
  // Improved Column Mapping: More specific keywords to avoid false positives
  // e.g., 'total' matching 'total cost', 'sheet' matching 'sheet size'
  const findIdx = (keywords: string[]) => 
    headers.findIndex(h => keywords.some(k => h.includes(k)));

  const dateIdx = findIdx(['date', 'วันที่', 'timestamp', 'time']);
  const userTypeIdx = findIdx(['user_type', 'ประเภท', 'usertype']);
  const deptIdx = findIdx(['department', 'แผนก', 'dept', 'section']);
  const ppsIdx = findIdx(['pages_per_sheet', 'หน้าต่อแผ่น', 'pps', 'per_sheet']);
  
  // Be specific for total pages to avoid matching "Total Cost" or similar
  const totalPagesIdx = findIdx(['total_pages', 'หน้าทั้งหมด', 'page_count', 'pages_total']);
  
  const copiesIdx = findIdx(['copies', 'จำนวนชุด', 'copy_count']);
  
  // Be specific for sheet used to avoid matching "Sheet Size"
  const sheetUsedIdx = findIdx(['sheet_used', 'กระดาษที่ใช้', 'sheets_used', 'paper_used', 'total_sheets']);

  const records: PrintRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const row = parseCSVLine(lines[i]);
    if (row.length < 2) continue; 

    const getVal = (idx: number) => idx !== -1 && row[idx] ? row[idx] : '';

    const date = normalizeDate(getVal(dateIdx));
    
    let sheetUsed = safeParseInt(getVal(sheetUsedIdx));
    const totalPages = safeParseInt(getVal(totalPagesIdx));
    const copies = safeParseInt(getVal(copiesIdx));
    const pps = safeParseInt(getVal(ppsIdx)) || 1;

    // Fallback Calculation Logic
    // Only calculate if sheetUsed is missing (0) BUT we have totalPages data.
    if (sheetUsed === 0 && totalPages > 0) {
      // Logic: If 'total_pages' usually implies 'total impressions' (pages * copies),
      // then we shouldn't multiply by copies again if it seems to include it.
      // However, usually total_pages in raw logs = document length.
      // We assume standard logic: (DocPages / PPS) * Copies.
      
      const calculatedSheets = Math.ceil(totalPages / pps) * (copies > 0 ? copies : 1);
      sheetUsed = calculatedSheets;
    }

    records.push({
      date: date,
      user_type: getVal(userTypeIdx) || 'Unknown',
      department: getVal(deptIdx) || 'General',
      pages_per_sheet: pps,
      total_pages: totalPages,
      copies: copies,
      sheet_used: sheetUsed,
    });
  }

  return records;
};

export const fetchPrintData = async (): Promise<PrintRecord[]> => {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error('Failed to fetch data');
    const text = await response.text();
    return parseCSV(text);
  } catch (error) {
    console.error("Error fetching print data:", error);
    return [];
  }
};

export const downloadCSV = (data: PrintRecord[], filename: string) => {
  if (!data || data.length === 0) return;

  const headers = ['Date', 'User Type', 'Department', 'Pages Per Sheet', 'Total Pages', 'Copies', 'Sheet Used'];
  const csvContent = [
    headers.join(','),
    ...data.map(row => [
      row.date,
      `"${row.user_type}"`,
      `"${row.department}"`,
      row.pages_per_sheet,
      row.total_pages,
      row.copies,
      row.sheet_used
    ].join(','))
  ].join('\n');

  const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const getUniqueOptions = (data: PrintRecord[]) => {
  const years = new Set<string>();
  const departments = new Set<string>();

  data.forEach(item => {
    if (item.date && item.date !== 'Unknown' && item.date.length >= 4) {
      years.add(item.date.substring(0, 4));
    }
    if (item.department) {
      departments.add(item.department);
    }
  });

  return {
    years: Array.from(years).filter(y => !isNaN(Number(y))).sort().reverse(),
    departments: Array.from(departments).sort()
  };
};

export const getDashboardStats = (data: PrintRecord[]): DashboardStats => {
  const totalSheets = data.reduce((sum, item) => sum + item.sheet_used, 0);
  const totalRequests = data.length;
  
  const deptMap = new Map<string, number>();
  data.forEach(item => {
    deptMap.set(item.department, (deptMap.get(item.department) || 0) + item.sheet_used);
  });
  
  let mostActiveDept = '-';
  let maxSheets = 0;
  deptMap.forEach((val, key) => {
    if (val > maxSheets) {
      maxSheets = val;
      mostActiveDept = key;
    }
  });

  const validDates = data.map(item => item.date).filter(d => d && d !== 'Unknown');
  const uniqueDates = new Set(validDates).size;
  const dailyAverage = uniqueDates > 0 ? Math.round(totalSheets / uniqueDates) : 0;

  const treesConsumed = totalSheets / CONSTANTS.SHEETS_PER_TREE;
  const co2Emitted = totalSheets * CONSTANTS.CO2_PER_SHEET_KG;
  const waterConsumed = totalSheets * CONSTANTS.WATER_PER_SHEET_LITER;
  const estimatedCost = totalSheets * CONSTANTS.COST_PER_SHEET;

  return { 
    totalSheets, 
    totalRequests, 
    mostActiveDept, 
    dailyAverage,
    treesConsumed,
    co2Emitted,
    waterConsumed,
    estimatedCost
  };
};

export const getDepartmentUsage = (data: PrintRecord[]): DepartmentUsage[] => {
  const map = new Map<string, number>();
  data.forEach(item => {
    const dept = item.department || 'Unknown';
    map.set(dept, (map.get(dept) || 0) + item.sheet_used);
  });
  
  return Array.from(map.entries())
    .map(([department, sheets]) => ({ department, sheets }))
    .sort((a, b) => b.sheets - a.sheets);
};

export const getSmartTrend = (data: PrintRecord[]): TrendData[] => {
  const map = new Map<string, number>();
  
  const validData = data.filter(d => d.date && d.date !== 'Unknown' && d.date.length >= 4);
  const years = new Set(validData.map(d => d.date.substring(0, 4)));
  const isMultiYear = years.size > 1;

  validData.forEach(item => {
    const dateObj = new Date(item.date);
    if (!isNaN(dateObj.getTime())) {
      let key = '';
      if (isMultiYear) {
        key = dateObj.getFullYear().toString();
      } else {
        const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        key = `${dateObj.getFullYear()}-${month}`;
      }
      map.set(key, (map.get(key) || 0) + item.sheet_used);
    }
  });

  return Array.from(map.entries())
    .map(([date, sheets]) => ({ date, sheets }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const getEfficiencyStats = (data: PrintRecord[]): EfficiencyStats[] => {
  let singlePage = 0;
  let doublePage = 0;

  data.forEach(item => {
    if (item.pages_per_sheet === 1) singlePage++;
    else if (item.pages_per_sheet >= 2) doublePage++;
  });

  return [
    { name: '1 Page', value: singlePage },
    { name: '2+ Pages (Eco)', value: doublePage },
  ];
};
