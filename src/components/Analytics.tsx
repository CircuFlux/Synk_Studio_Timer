import { useState, useMemo } from 'react';
import { useTimers } from '../store/TimerContext';
import { LogEntry } from '../lib/types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Calendar } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

type Range = 'today' | '7days' | '30days' | 'all';

// Data processing function
const processChartData = (history: LogEntry[], range: Range) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  let minTimestamp = 0;
  switch (range) {
    case 'today':
      minTimestamp = startOfToday;
      break;
    case '7days':
      minTimestamp = startOfToday - 6 * 24 * 60 * 60 * 1000;
      break;
    case '30days':
      minTimestamp = startOfToday - 29 * 24 * 60 * 60 * 1000;
      break;
    case 'all':
    default:
      minTimestamp = 0;
  }

  const filteredHistory = history.filter(
    (entry) => entry.endTimestamp >= minTimestamp
  );

  // Aggregate data by label
  const dataMap = filteredHistory.reduce((acc, entry) => {
    acc[entry.label] = (acc[entry.label] || 0) + entry.durationSeconds;
    return acc;
  }, {} as Record<string, number>);

  // Sort by duration, descending
  const sortedEntries = Object.entries(dataMap).sort(([, a], [, b]) => b - a);

  const labels = sortedEntries.map(([label]) => label);
  const data = sortedEntries.map(([, duration]) => duration / 3600); // Convert to hours

  // Highlight the max value
  const maxDuration = Math.max(...data);
  const backgroundColors = data.map((d) =>
    d === maxDuration ? '#ec4899' : '#4f46e5' // Pink-500 vs Indigo-600
  );

  return { labels, data, backgroundColors };
};

export default function Analytics() {
  const { history, isLoaded } = useTimers();
  const [range, setRange] = useState<Range>('7days');

  const { labels, data, backgroundColors } = useMemo(
    () => processChartData(history, range),
    [history, range]
  );

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Total Time (Hours)',
        data,
        backgroundColor: backgroundColors,
        borderRadius: 4,
      },
    ],
  };

  const chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: `Total Time Spent per Timer (${range})`,
        color: '#f3f4f6', // Gray 100
        font: {
          size: 16,
          weight: '600',
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const hours = context.parsed.y;
            const minutes = (hours * 60) % 60;
            return `${context.dataset.label}: ${Math.floor(hours)}h ${Math.round(minutes)}m`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Time (Hours)',
          color: '#9ca3af', // Gray 400
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#1f2937' }, // Gray 800
      },
      x: {
        ticks: { color: '#9ca3af' },
        grid: { display: false },
      },
    },
  };

  const rangeOptions: { id: Range; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: '7days', label: '7 Days' },
    { id: '30days', label: '30 Days' },
    { id: 'all', label: 'All Time' },
  ];

  const baseClass = "flex-1 rounded-md px-4 py-2 transition-colors duration-200 focusable text-sm";
  const activeClass = "bg-brand-primary text-white font-medium";
  const inactiveClass = "text-brand-text-muted hover:bg-brand-bg-light hover:text-brand-text";

  return (
    <div className="bg-brand-bg-light rounded-xl shadow-lg p-6">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Calendar size={24} className="text-brand-primary" />
          <span>Analytics</span>
        </h2>
        <div className="flex items-center gap-1 p-1 bg-brand-bg rounded-lg w-full sm:w-auto">
          {rangeOptions.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id)}
              className={`${baseClass} ${range === opt.id ? activeClass : inactiveClass}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-96">
        {!isLoaded ? (
          <p className="text-center text-brand-text-muted">Loading chart...</p>
        ) : history.length === 0 ? (
          <p className="text-center text-brand-text-muted pt-20">
            No history yet. Start and stop a timer to see data here.
          </p>
        ) : data.length === 0 ? (
           <p className="text-center text-brand-text-muted pt-20">
            No data for this time range.
          </p>
        ) : (
          <Bar options={chartOptions} data={chartData} />
        )}
      </div>
    </div>
  );
}