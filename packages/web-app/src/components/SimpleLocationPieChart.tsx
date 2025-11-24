import React from 'react';

interface LocationData {
  country: string;
  votes: number;
  color: string;
}

interface SimpleLocationPieChartProps {
  data: LocationData[];
}

export default function SimpleLocationPieChart({ data }: SimpleLocationPieChartProps) {
  const totalVotes = data.reduce((sum, item) => sum + item.votes, 0);
  
  if (totalVotes === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400">
        <p>No location data available</p>
      </div>
    );
  }

  // Calculate angles for pie chart
  let currentAngle = 0;
  const segments = data.map((item, index) => {
    const percentage = (item.votes / totalVotes) * 100;
    const angle = (item.votes / totalVotes) * 360;
    const startAngle = currentAngle;
    currentAngle += angle;
    
    return {
      ...item,
      percentage,
      angle,
      startAngle,
      endAngle: currentAngle
    };
  });

  // Generate SVG path for pie segment
  const createPieSegment = (startAngle: number, endAngle: number, radius: number) => {
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);
    
    const x1 = radius * Math.cos(startRad);
    const y1 = radius * Math.sin(startRad);
    const x2 = radius * Math.cos(endRad);
    const y2 = radius * Math.sin(endRad);
    
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    
    return [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      'L 0 0'
    ].join(' ');
  };

  // Calculate label position for each segment
  const getLabelPosition = (startAngle: number, endAngle: number, radius: number) => {
    const midAngle = (startAngle + endAngle) / 2;
    const midRad = (midAngle - 90) * (Math.PI / 180);
    const labelRadius = radius * 0.6; // Position labels at 60% of radius
    const x = labelRadius * Math.cos(midRad);
    const y = labelRadius * Math.sin(midRad);
    return { x, y };
  };

  const radius =190;
  const centerX = 200;
  const centerY = 202;

  return (
    <svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet">
      {segments.map((segment, index) => (
        <g key={index} transform={`translate(${centerX}, ${centerY})`}>
          <path
            d={createPieSegment(segment.startAngle, segment.endAngle, radius)}
            fill={segment.color}
            stroke="#374151"
            strokeWidth="1"
            style={{ cursor: 'pointer' }}
          >
            <title>{`${segment.country}: ${segment.percentage.toFixed(1)}% (${segment.votes.toLocaleString()} votes)`}</title>
          </path>
        </g>
      ))}
    </svg>
  );
} 