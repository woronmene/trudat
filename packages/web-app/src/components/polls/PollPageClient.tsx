import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import TimeBar from './TimeBar';

const PollPageClient = () => {
  const [isDataFilterActive, setIsDataFilterActive] = useState(false);
  const [pollNumber, setPollNumber] = useState(1);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userLevel, setUserLevel] = useState('User');
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [isPollCreator, setIsPollCreator] = useState(false);
  const [isShared, setIsShared] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleDateChange = (date: Date) => {
    setCurrentDate(date);
  };

  const handleTimeRangeChange = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Time Range</h3>
        <button
          onClick={() => setIsDataFilterActive(!isDataFilterActive)}
          className={cn(
            "px-3 py-1 rounded-lg text-sm",
            isDataFilterActive
              ? "bg-blue-500 text-white"
              : "bg-gray-700 text-gray-300"
          )}
        >
          {isDataFilterActive ? "Filter Active" : "Enable Filter"}
        </button>
      </div>

      <TimeBar
        pollNumber={pollNumber.toString()}
        startDate={startDate}
        endDate={endDate}
        currentDate={currentDate}
        onDateChange={handleDateChange}
        userLevel={1}
        isLoggedIn={isLoggedIn}
        isPollCreator={isPollCreator}
        isShared={isShared}
        isFullscreen={isFullscreen}
        poll={{ 
          totalVotes: 0, 
          uniqueVoters: 0, 
          createdAt: new Date().toISOString(),
          locationFilterType: 'GLOBAL',
          locationFilterLocations: [],
          markers: null
        }}
      />
    </div>
  );
};

export default PollPageClient; 