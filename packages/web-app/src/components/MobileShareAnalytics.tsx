import React from 'react';

interface MobileShareAnalyticsProps {
  pollNumber: string;
}

const MobileShareAnalytics: React.FC<MobileShareAnalyticsProps> = ({ pollNumber }) => {
  return (
    <div className="mobile-share-analytics">
      <h3>Mobile Share Analytics</h3>
      <p>Poll Number: {pollNumber}</p>
      <p>Mobile sharing analytics will be implemented here.</p>
    </div>
  );
};

export default MobileShareAnalytics; 