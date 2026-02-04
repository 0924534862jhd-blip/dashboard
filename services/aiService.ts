import { GoogleGenAI } from "@google/genai";
import { DashboardStats, DepartmentUsage, TrendData, EfficiencyStats } from '../types';

export const generateEcoInsights = async (
  stats: DashboardStats,
  topDepts: DepartmentUsage[],
  trends: TrendData[],
  efficiency: EfficiencyStats[]
): Promise<string> => {
  try {
    // Initialize client inside the function to ensure API_KEY is available and fresh
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // 1. Prepare Data Summary for the Prompt
    const ecoRate = efficiency.find(e => e.name.includes('2+'))?.value || 0;
    const ecoPercentage = Math.round((ecoRate / (stats.totalRequests || 1)) * 100);
    
    const top3Depts = topDepts.slice(0, 3).map(d => `${d.department} (${d.sheets} sheets)`).join(', ');
    const trendSummary = trends.length > 1 
      ? `Start: ${trends[0].sheets}, End: ${trends[trends.length-1].sheets}` 
      : 'Not enough trend data';

    // 2. Construct the Prompt
    const prompt = `
      Act as an Environmental Data Analyst for a corporate "EcoPrint" dashboard.
      Analyze the following print usage data and provide a summary in Thai (ภาษาไทย).

      **Data Context:**
      - Total Sheets Used: ${stats.totalSheets.toLocaleString()}
      - Total Trees Consumed: ${stats.treesConsumed.toFixed(2)} trees
      - CO2 Emitted: ${stats.co2Emitted.toFixed(1)} kg
      - Estimated Cost: ${stats.estimatedCost.toLocaleString()} THB
      - 2-Sided Printing Rate (Efficiency): ${ecoPercentage}% (Target is 50%)
      - Top 3 Highest Usage Departments: ${top3Depts}
      - Daily Average: ${stats.dailyAverage} sheets/day
      - Trend Context: ${trendSummary}

      **Response Structure (in Thai):**
      1. **Executive Summary**: A 2-sentence overview of the current situation.
      2. **Key Findings**: 3 bullet points highlighting specific anomalies, high usage areas, or good trends.
      3. **Actionable Recommendations**: 3 specific, creative suggestions to reduce paper usage based on this specific data (e.g., if double-sided is low, suggest default printer settings).

      Keep the tone professional, encouraging, and eco-conscious. Use markdown formatting (bolding) for emphasis.
    `;

    // 3. Call Gemini Model (Using gemini-3-flash-preview for best performance/speed balance)
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7, // Balance between creativity and factual analysis
        maxOutputTokens: 800,
      }
    });

    return response.text || "ขออภัย ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้";

  } catch (error) {
    console.error("AI Generation Error:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI Analysis กรุณาลองใหม่ภายหลัง";
  }
};