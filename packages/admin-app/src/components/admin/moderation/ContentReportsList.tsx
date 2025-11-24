'use client';

import { useState } from 'react';
import { ContentReport } from '@prisma/client';

interface ContentReportsListProps {
  reports: (ContentReport & {
    reporter: {
      id: string;
      username: string;
      email: string;
    };
    reported: {
      id: string;
      username: string;
      email: string;
    };
  })[];
}

export default function ContentReportsList({ reports }: ContentReportsListProps) {
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleReportAction = async (reportId: string, action: 'dismiss' | 'actioned') => {
    setActionLoading(reportId);
    try {
      const response = await fetch(`/api/admin/moderation/reports/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action }),
      });

      if (!response.ok) {
        throw new Error('Failed to update report');
      }

      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error('Error updating report:', error);
      alert('Failed to update report. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'dismissed':
        return 'bg-gray-100 text-gray-800';
      case 'actioned':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'spam':
        return 'bg-red-100 text-red-800';
      case 'inappropriate':
        return 'bg-orange-100 text-orange-800';
      case 'harassment':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {reports.map((report) => (
          <li key={report.id}>
            <div className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(report.type)}`}>
                      {report.type}
                    </span>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm text-gray-900">
                      <strong>Reporter:</strong> {report.reporter.username} ({report.reporter.email})
                    </p>
                    <p className="text-sm text-gray-900">
                      <strong>Reported User:</strong> {report.reported.username} ({report.reported.email})
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <strong>Content:</strong> {report.content}
                    </p>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500">
                    Reported on {new Date(report.createdAt).toLocaleString()}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {report.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleReportAction(report.id, 'dismiss')}
                        disabled={actionLoading === report.id}
                        className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                      >
                        {actionLoading === report.id ? 'Processing...' : 'Dismiss'}
                      </button>
                      <button
                        onClick={() => handleReportAction(report.id, 'actioned')}
                        disabled={actionLoading === report.id}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                      >
                        {actionLoading === report.id ? 'Processing...' : 'Take Action'}
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => setSelectedReport(selectedReport === report.id ? null : report.id)}
                    className="inline-flex items-center px-3 py-1 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    {selectedReport === report.id ? 'Hide Details' : 'View Details'}
                  </button>
                </div>
              </div>
              
              {selectedReport === report.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded-md">
                  <h4 className="text-sm font-medium text-gray-900 mb-2">Report Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p><strong>Report ID:</strong> {report.id}</p>
                      <p><strong>Type:</strong> {report.type}</p>
                      <p><strong>Status:</strong> {report.status}</p>
                    </div>
                    <div>
                      <p><strong>Created:</strong> {new Date(report.createdAt).toLocaleString()}</p>
                      <p><strong>Updated:</strong> {new Date(report.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p><strong>Content:</strong></p>
                    <p className="text-gray-700 mt-1">{report.content}</p>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      
      {reports.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No reports</h3>
          <p className="mt-1 text-sm text-gray-500">No content reports have been submitted yet.</p>
        </div>
      )}
    </div>
  );
}
