import React from "react";

interface IBarChartProps {
  chartTitle: string;
  value: number;
  totalCount: number;
}

const BarChart = ({ value, chartTitle, totalCount }: IBarChartProps) => {
  const percentage =
    totalCount > 0 ? Math.min(100, Math.round((value * 100) / totalCount)) : 0;

  const progressColor = percentage >= 50 ? "#166534" : "#15803d";

  const label =
    totalCount === 0
      ? "No data"
      : percentage >= 75
      ? "Outstanding"
      : percentage >= 50
      ? "Good"
      : percentage >= 25
      ? "Average"
      : "Low";

  return (
    <div className="flex w-full max-w-md flex-col items-center justify-center rounded-xl bg-gray-50 p-4 shadow-sm">
      <h2 className="mb-4 text-center text-sm font-bold text-gray-700">
        {chartTitle}
      </h2>

      <div className="relative h-4 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="flex h-full items-center justify-center rounded-full transition-all duration-300"
          style={{ width: `${percentage}%`, backgroundColor: progressColor }}
        >
          <span className="text-xs font-semibold text-white">{percentage}%</span>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-between text-sm text-gray-600">
        <span>Progress</span>
        <span className="font-semibold text-gray-900">{label}</span>
      </div>
    </div>
  );
};

export default BarChart;
