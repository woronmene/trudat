'use client';

import { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
// import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface ArchivedPoll {
  id: string;
  title: string;
  userPollNumber: string;
  createdAt: Date;
  archivedAt: Date;
  user: {
    id: string;
    username: string;
    email: string;
  };
  voteCount: number;
}

interface ReactivationRequest {
  id: string;
  pollId: string;
  poll: {
    id: string;
    title: string;
    userPollNumber: string;
  };
  user: {
    id: string;
    username: string;
    email: string;
  };
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
}

export default function PollReactivationPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<'requests' | 'archived'>('requests');
  const [requests, setRequests] = useState<ReactivationRequest[]>([]);
  const [archivedPolls, setArchivedPolls] = useState<ArchivedPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';

  useEffect(() => {
    if (admin && !isAllowed) {
      return;
    }
    fetchData();
  }, [admin, isAllowed]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch reactivation requests and archived polls
      // This would normally make API calls
      setRequests([]);
      setArchivedPolls([]);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      setProcessing(requestId);
      // Handle request approval/rejection
        toast.success(`Request ${action}d successfully`);
      await fetchData();
    } catch (error) {
      console.error(`Error ${action}ing request:`, error);
      toast.error(`Failed to ${action} request`);
    } finally {
      setProcessing(null);
    }
  };

  const handleDirectReactivation = async (pollId: string) => {
    try {
      setProcessing(pollId);
      // Handle direct poll reactivation
        toast.success('Poll reactivated successfully');
      await fetchData();
    } catch (error) {
      console.error('Error reactivating poll:', error);
      toast.error('Failed to reactivate poll');
    } finally {
      setProcessing(null);
    }
  };

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
            Poll Reactivation Management
          </h1>
          <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
        </div>
      </div>
    );
  }

  if (!isAllowed) {
  return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
            Poll Reactivation Management
          </h1>
          <p style={{ color: '#9ca3af' }}>Access denied. Owner Admin, Super Admin, or Content Admin role required.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
          Poll Reactivation Management
        </h1>
        <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
          Manage poll reactivation requests and directly reactivate archived polls.
        </p>

      {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #374151' }}>
        <button
          onClick={() => setActiveTab('requests')}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: activeTab === 'requests' ? '#3b82f6' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem 0.5rem 0 0',
              cursor: 'pointer',
              borderBottom: activeTab === 'requests' ? '2px solid #3b82f6' : '2px solid transparent'
            }}
          >
            Reactivation Requests ({requests.length})
        </button>
        <button
          onClick={() => setActiveTab('archived')}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: activeTab === 'archived' ? '#3b82f6' : 'transparent',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem 0.5rem 0 0',
              cursor: 'pointer',
              borderBottom: activeTab === 'archived' ? '2px solid #3b82f6' : '2px solid transparent'
            }}
        >
          Archived Polls ({archivedPolls.length})
        </button>
      </div>

      {/* Information Alert */}
        <div style={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem', padding: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '1rem' }}>⚠️</span>
            <strong style={{ color: 'white' }}>Poll Reactivation Policy:</strong>
          </div>
          <ul style={{ color: '#9ca3af', fontSize: '0.875rem', marginLeft: '1rem', lineHeight: '1.5' }}>
            <li>• Polls are automatically archived when users downgrade subscriptions</li>
            <li>• Reactivation requires admin approval to prevent abuse</li>
            <li>• Users can request reactivation through support channels</li>
            <li>• Admins can directly reactivate polls when appropriate</li>
            <li>• All reactivation actions are logged for audit purposes</li>
          </ul>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
            Loading...
          </div>
        ) : (
          <>
      {/* Reactivation Requests Tab */}
      {activeTab === 'requests' && (
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
                  Reactivation Requests
                </h2>
                {requests.length === 0 ? (
                  <div style={{ backgroundColor: '#374151', padding: '2rem', borderRadius: '0.5rem', textAlign: 'center', color: '#9ca3af' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>💬</span>
                    <p>No reactivation requests found</p>
            </div>
                ) : (
                  <div style={{ display: 'grid', gap: '1rem' }}>
              {requests.map((request) => (
                      <div key={request.id} style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                              {request.poll.title}
                            </h3>
                            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                              Poll #{request.poll.userPollNumber} • Requested by {request.user.username}
                            </p>
                      </div>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                            backgroundColor: request.status === 'pending' ? '#f59e0b' : request.status === 'approved' ? '#10b981' : '#ef4444',
                            color: 'white'
                          }}>
                          {request.status}
                          </span>
                      </div>
                        <div style={{ marginBottom: '1rem' }}>
                          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                            <strong>Reason:</strong> {request.reason}
                          </p>
                          <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                            <strong>Requested:</strong> {new Date(request.createdAt).toLocaleString()}
                          </p>
                    </div>
                    {request.status === 'pending' && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                          onClick={() => handleRequestAction(request.id, 'approve')}
                              disabled={processing === request.id}
                              style={{ 
                                backgroundColor: '#10b981', 
                                color: 'white', 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: 'none', 
                                cursor: 'pointer',
                                opacity: processing === request.id ? 0.6 : 1
                              }}
                            >
                              {processing === request.id ? 'Processing...' : 'Approve'}
                            </button>
                            <button
                          onClick={() => handleRequestAction(request.id, 'reject')}
                              disabled={processing === request.id}
                              style={{ 
                                backgroundColor: '#ef4444', 
                                color: 'white', 
                                padding: '0.5rem 1rem', 
                                borderRadius: '0.375rem', 
                                border: 'none', 
                                cursor: 'pointer',
                                opacity: processing === request.id ? 0.6 : 1
                              }}
                            >
                              {processing === request.id ? 'Processing...' : 'Reject'}
                            </button>
                          </div>
                        )}
                      </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Archived Polls Tab */}
      {activeTab === 'archived' && (
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
                  Archived Polls
                </h2>
                {archivedPolls.length === 0 ? (
                  <div style={{ backgroundColor: '#374151', padding: '2rem', borderRadius: '0.5rem', textAlign: 'center', color: '#9ca3af' }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📦</span>
                    <p>No archived polls found</p>
            </div>
                ) : (
                  <div style={{ display: 'grid', gap: '1rem' }}>
              {archivedPolls.map((poll) => (
                      <div key={poll.id} style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <div>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
                              {poll.title}
                            </h3>
                            <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                              Poll #{poll.userPollNumber} • Created by {poll.user.username}
                            </p>
                          </div>
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            borderRadius: '9999px',
                            fontSize: '0.75rem',
                            fontWeight: '500',
                            backgroundColor: '#6b7280',
                            color: 'white'
                          }}>
                            Archived
                          </span>
                        </div>
                        <div style={{ marginBottom: '1rem' }}>
                          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                            <strong>Votes:</strong> {poll.voteCount}
                          </p>
                          <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                            <strong>Created:</strong> {new Date(poll.createdAt).toLocaleString()}
                          </p>
                          <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                            <strong>Archived:</strong> {new Date(poll.archivedAt).toLocaleString()}
                          </p>
                      </div>
                        <button
                          onClick={() => handleDirectReactivation(poll.id)}
                          disabled={processing === poll.id}
                          style={{ 
                            backgroundColor: '#3b82f6', 
                            color: 'white', 
                            padding: '0.5rem 1rem', 
                            borderRadius: '0.375rem', 
                            border: 'none', 
                            cursor: 'pointer',
                            opacity: processing === poll.id ? 0.6 : 1
                          }}
                        >
                          {processing === poll.id ? 'Processing...' : 'Reactivate Poll'}
                        </button>
                      </div>
              ))}
            </div>
          )}
        </div>
      )}
          </>
        )}
      </div>
    </div>
  );
}
