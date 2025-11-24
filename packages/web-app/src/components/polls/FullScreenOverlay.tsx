import React, { useEffect, useRef, useMemo } from 'react';
import { X } from 'lucide-react';
import BarChart from '../charts/BarChart';
import TimeBar from './TimeBar';

interface FullScreenOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  poll: any;
  chartData: any;
  userLevel: string;
  isLoggedIn: boolean;
  baselineMaxVotes?: number;
}

const FullScreenOverlay: React.FC<FullScreenOverlayProps> = ({
  isOpen,
  onClose,
  poll,
  chartData,
  userLevel,
  isLoggedIn,
  baselineMaxVotes
}) => {
  // Persist baseline max votes for consistent scaling across marker navigation
  const baselineMaxVotesRef = useRef<number | undefined>(baselineMaxVotes);

  // Normalize incoming chartData to the simple BarChart shape
  const normalizedData = useMemo(() => {
    if (!chartData) {
      return { labels: [], data: [], backgroundColor: [], borderColor: [] };
    }
    // Shape A: { labels, data, backgroundColor, borderColor }
    if (Array.isArray(chartData.data) && Array.isArray(chartData.labels)) {
      return {
        labels: chartData.labels as string[],
        data: chartData.data as number[],
        backgroundColor: chartData.backgroundColor || [],
        borderColor: chartData.borderColor || []
      };
    }
    // Shape B: Chart.js { labels, datasets: [{ data, backgroundColor, borderColor }] }
    const ds = chartData?.datasets?.[0];
    if (ds && Array.isArray(ds.data)) {
      return {
        labels: chartData.labels || [],
        data: ds.data as number[],
        backgroundColor: ds.backgroundColor || [],
        borderColor: ds.borderColor || []
      };
    }
    return { labels: [], data: [], backgroundColor: [], borderColor: [] };
  }, [chartData]);

  // Initialize baseline on first valid chartData. Prefer baseline from normal view when available.
  useEffect(() => {
    if ((globalThis as any).__TD_BASELINE_MAX__) {
      baselineMaxVotesRef.current = (globalThis as any).__TD_BASELINE_MAX__;
      return;
    }
    if (baselineMaxVotesRef.current) return;
    if (!normalizedData || !Array.isArray(normalizedData.data)) return;
    if (normalizedData.data.length > 0) {
      const maxAtInit = Math.max(...normalizedData.data);
      baselineMaxVotesRef.current = isFinite(maxAtInit) && maxAtInit > 0 ? maxAtInit : undefined;
    }
  }, [normalizedData]);

  // Retry to read baseline from normal view shortly after opening
  useEffect(() => {
    if (!isOpen) return;
    let tries = 0;
    const timer = setInterval(() => {
      const v = (globalThis as any).__TD_BASELINE_MAX__;
      if (v && !baselineMaxVotesRef.current) {
        baselineMaxVotesRef.current = v;
        clearInterval(timer);
      }
      tries += 1;
      if (tries > 15) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [isOpen]);
  // Handle ESC key to close overlay
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
      // Prevent body scroll when overlay is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg w-full h-full max-w-6xl max-h-[90vh] flex flex-col relative">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {poll?.title}
            </h1>
            {poll?.description && (
              <p className="text-gray-600 text-sm">
                {poll.description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="ml-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close full screen"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          {/* Time Bar */}
          <div className="mb-6">
            <TimeBar
              pollNumber={poll?.pollNumber || poll?.id}
              userLevel={parseInt(userLevel) || 1}
              isLoggedIn={isLoggedIn}
              isPollCreator={false}
              isShared={false}
              startDate={new Date(poll?.createdAt || new Date())}
              endDate={new Date()}
              currentDate={new Date()}
              onDateChange={() => {}}
              isFullscreen={true}
              poll={poll}
            />
          </div>

          {/* Chart */}
          <div className="flex-1 min-h-0">
            <div className="h-full w-full">
              <BarChart
                data={normalizedData}
                totalVotes={poll?.totalVotes || 0}
                isFullscreen={true}
                baselineMaxVotes={baselineMaxVotesRef.current}
                sortBy="none"
                sortOrder="desc"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>
              Total Votes: {poll?.totalVotes?.toLocaleString() || 0}
            </div>
            <div>
              Press ESC to exit full screen
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FullScreenOverlay; 