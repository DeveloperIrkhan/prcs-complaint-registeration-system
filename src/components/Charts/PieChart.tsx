import React from "react";

interface IPieChartProps {
  chartTitle: string;
  insideTitle?: string;
  calculatedValue: number;
  totalValue: number;
}

const PieChart = ({
  calculatedValue,
  chartTitle,
  totalValue,
  insideTitle
}: IPieChartProps) => {
  const percentage =
    totalValue > 0
      ? Math.min(100, Math.round((calculatedValue * 100) / totalValue))
      : 0;

  const progressColor = percentage >= 75 ? "#166534" : "#15803d";

  const label =
    totalValue === 0
      ? "No data"
      : percentage >= 75
      ? "Outstanding"
      : percentage >= 50
      ? "Good"
      : percentage >= 25
      ? "Average"
      : "Low";

  return (
    <div className="relative flex flex-col items-center justify-center rounded-xl bg-gray-50 p-4 shadow-sm">
      <h2 className="mb-4 text-sm font-bold text-gray-700">{chartTitle}</h2>

      <div className="relative flex h-40 w-40 items-center justify-center">
        <div
          className="h-full w-full rounded-full"
          style={{
            background: `conic-gradient(${progressColor} 0% ${percentage}%, #e5e7eb ${percentage}% 100%)`
          }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gray-50">
            <div className="text-center">
              <p className="text-lg font-bold text-gray-800">
                {calculatedValue}
              </p>
              <p className="text-xs text-gray-500">{insideTitle ?? "Total"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex w-full items-center justify-between px-4 text-sm text-gray-600">
        <span>Progress</span>
        <span className="font-semibold text-gray-900">{label}</span>
      </div>
    </div>
  );
};

export default PieChart;
