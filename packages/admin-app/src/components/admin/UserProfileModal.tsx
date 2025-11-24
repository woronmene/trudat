import React, { useState, useEffect } from 'react';
import { FiX, FiAlertTriangle, FiUser, FiMessageSquare, FiBarChart2, FiClock, FiCheck, FiX as FiXIcon } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

interface UserProfileModalProps {
  userId: string;
  onClose: () => void;
}

interface ReportHistory {
  reportsMade: any[];
  reportsAgainst: any[];
  statistics: {
    totalReportsMade: number;
    totalReportsAgainst: number;
    reportsByStatus: {
      pending: number;
      reviewed: number;
      dismissed: number;
      actioned: number;
    };
  };
}

interface BanHistory {
  bans: any[];
  statistics: {
    totalBans: number;
    activeBans: number;
    totalBanDuration: number;
    averageBanDuration: number;
  };
}

interface ContentHistory {
  polls: any[];
  advertisements: any[];
  statistics: {
    totalPolls: number;
    totalAdvertisements: number;
    totalContent: number;
    pollsByStatus: {
      active: number;
      disabled: number;
      deleted: number;
    };
    advertisementsByStatus: {
      active: number;
      paused: number;
      disabled: number;
      deleted: number;
    };
    totalReports: number;
    totalEngagement: number;
  };
}

export default function UserProfileModal({ userId, onClose }: UserProfileModalProps) {
  const [loading, setLoading] = useState(true);
  const [reportHistory, setReportHistory] = useState<ReportHistory | null>(null);
  const [banHistory, setBanHistory] = useState<BanHistory | null>(null);
  const [contentHistory, setContentHistory] = useState<ContentHistory | null>(null);
  const [activeTab, setActiveTab] = useState<'reports' | 'bans' | 'content'>('reports');

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Fetch report history
        const reportResponse = await fetch(`/api/admin/censor/report-history?userId=${userId}`);
        if (reportResponse.ok) {
          const reportData = await reportResponse.json();
          setReportHistory(reportData.reportHistory);
        }
        
        // Fetch ban history
        const banResponse = await fetch(`/api/admin/censor/ban-history?userId=${userId}`);
        if (banResponse.ok) {
          const banData = await banResponse.json();
          setBanHistory(banData.banHistory);
        }
        
        // Fetch content history
        const contentResponse = await fetch(`/api/admin/censor/content-history?userId=${userId}`);
        if (contentResponse.ok) {
          const contentData = await contentResponse.json();
          setContentHistory(contentData.contentHistory);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [userId]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days !== 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hour${hours !== 1 ? 's' : ''}`;
    if (minutes > 0) return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    return `${seconds} second${seconds !== 1 ? 's' : ''}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold">User Profile</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiX size={24} />
          </button>
        </div>
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-8 bg-slate-800">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <>
            <div className="border-b">
              <div className="flex">
                <button
                  className={`py-3 px-4 font-medium ${
                    activeTab === 'reports'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('reports')}
                >
                  <FiAlertTriangle className="inline mr-2" />
                  Reports
                </button>
                <button
                  className={`py-3 px-4 font-medium ${
                    activeTab === 'bans'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('bans')}
                >
                  <FiClock className="inline mr-2" />
                  Ban History
                </button>
                <button
                  className={`py-3 px-4 font-medium ${
                    activeTab === 'content'
                      ? 'border-b-2 border-blue-500 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('content')}
                >
                  <FiBarChart2 className="inline mr-2" />
                  Content History
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'reports' && reportHistory && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">Report Statistics</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-sm text-gray-500">Total Reports Made</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.totalReportsMade}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Reports Against</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.totalReportsAgainst}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Pending</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.reportsByStatus.pending}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Reviewed</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.reportsByStatus.reviewed}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Dismissed</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.reportsByStatus.dismissed}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Actioned</p>
                          <p className="text-lg font-medium">{reportHistory.statistics.reportsByStatus.actioned}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="font-medium mb-2">Reports Made</h3>
                    {reportHistory.reportsMade.length === 0 ? (
                      <p className="text-gray-500">No reports made by this user.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Content</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reportHistory.reportsMade.map((report, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2 whitespace-nowrap">
                                  {report.poll ? `Poll: ${report.poll.title}` : 
                                   report.advertisement ? `Ad: ${report.advertisement.title}` : 
                                   'Unknown content'}
                                </td>
                                <td className="px-4 py-2">{report.reason}</td>
                                <td className="px-4 py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                                    report.status === 'dismissed' ? 'bg-gray-100 text-gray-800' :
                                    'bg-green-100 text-green-800'
                                  }`}>
                                    {report.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap">{formatDate(report.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Reports Against User's Content</h3>
                    {reportHistory.reportsAgainst.length === 0 ? (
                      <p className="text-gray-500">No reports against this user's content.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Content</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reporter</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {reportHistory.reportsAgainst.map((report, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2 whitespace-nowrap">
                                  {report.poll ? `Poll: ${report.poll.title}` : 
                                   report.advertisement ? `Ad: ${report.advertisement.title}` : 
                                   'Unknown content'}
                                </td>
                                <td className="px-4 py-2">{report.reporter?.name || 'Unknown'}</td>
                                <td className="px-4 py-2">{report.reason}</td>
                                <td className="px-4 py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    report.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    report.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                                    report.status === 'dismissed' ? 'bg-gray-100 text-gray-800' :
                                    'bg-green-100 text-green-800'
                                  }`}>
                                    {report.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap">{formatDate(report.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {activeTab === 'bans' && banHistory && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">Ban Statistics</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-sm text-gray-500">Total Bans</p>
                          <p className="text-lg font-medium">{banHistory.statistics.totalBans}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Active Bans</p>
                          <p className="text-lg font-medium">{banHistory.statistics.activeBans}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Ban Duration</p>
                          <p className="text-lg font-medium">{formatDuration(banHistory.statistics.totalBanDuration)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Average Ban Duration</p>
                          <p className="text-lg font-medium">{formatDuration(banHistory.statistics.averageBanDuration)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Ban History</h3>
                    {banHistory.bans.length === 0 ? (
                      <p className="text-gray-500">No ban history for this user.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Banned By</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Banned At</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unbanned At</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {banHistory.bans.map((ban, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2">{ban.reason}</td>
                                <td className="px-4 py-2">{ban.bannedBy?.name || 'Unknown'}</td>
                                <td className="px-4 py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    ban.unbannedAt ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                  }`}>
                                    {ban.unbannedAt ? 'Unbanned' : 'Active'}
                                  </span>
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap">{formatDate(ban.createdAt)}</td>
                                <td className="px-4 py-2 whitespace-nowrap">
                                  {ban.unbannedAt ? formatDate(ban.unbannedAt) : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {activeTab === 'content' && contentHistory && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">Content Statistics</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-sm text-gray-500">Total Polls</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.totalPolls}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Ads</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.totalAdvertisements}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Content</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.totalContent}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Reports</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.totalReports}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Total Engagement</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.totalEngagement}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h3 className="font-medium mb-2">Content Status</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-sm text-gray-500">Active Polls</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.pollsByStatus.active}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Disabled Polls</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.pollsByStatus.disabled}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Active Ads</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.advertisementsByStatus.active}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Disabled Ads</p>
                          <p className="text-lg font-medium">{contentHistory.statistics.advertisementsByStatus.disabled}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="font-medium mb-2">Polls</h3>
                    {contentHistory.polls.length === 0 ? (
                      <p className="text-gray-500">No polls created by this user.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Votes</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reports</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {contentHistory.polls.map((poll, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2">{poll.title}</td>
                                <td className="px-4 py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    poll.status === 'active' ? 'bg-green-100 text-green-800' :
                                    poll.status === 'disabled' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {poll.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2">{poll._count.votes}</td>
                                <td className="px-4 py-2">{poll._count.reports}</td>
                                <td className="px-4 py-2 whitespace-nowrap">{formatDate(poll.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">Advertisements</h3>
                    {contentHistory.advertisements.length === 0 ? (
                      <p className="text-gray-500">No advertisements created by this user.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Views</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Clicks</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Reports</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {contentHistory.advertisements.map((ad, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2">{ad.title}</td>
                                <td className="px-4 py-2">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    ad.status === 'active' ? 'bg-green-100 text-green-800' :
                                    ad.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                                    ad.status === 'disabled' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {ad.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2">{ad._count.views}</td>
                                <td className="px-4 py-2">{ad._count.clicks}</td>
                                <td className="px-4 py-2">{ad._count.reports}</td>
                                <td className="px-4 py-2 whitespace-nowrap">{formatDate(ad.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        
        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
} 
