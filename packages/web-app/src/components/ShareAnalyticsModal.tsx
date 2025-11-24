import React from 'react';

interface ShareAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  pollData?: any;
}

const ShareAnalyticsModal: React.FC<ShareAnalyticsModalProps> = ({ 
  isOpen, 
  onClose, 
  pollData 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[95vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Share Analytics</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-4">
          <p>Share analytics modal will be implemented here.</p>
          {pollData && (
            <div>
              <p>Poll data available for sharing.</p>
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareAnalyticsModal; 