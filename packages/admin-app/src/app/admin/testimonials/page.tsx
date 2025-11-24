'use client';

import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import { FiHome, FiCheck, FiX, FiTrash2, FiChevronLeft, FiChevronRight, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { toast } from 'sonner';

interface Testimonial {
  id: string;
  username: string;
  text: string;
  originalText?: string;
  language?: string;
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected';
  userId: string;
  user?: {
    id: string;
    username: string;
    email: string;
    userLevel: string;
  };
  aiAnalysis?: {
    sentiment: string;
    topics: string[];
    suggestions: string[];
  };
}

interface PaginationInfo {
  currentPage: number;
  totalItems: number;
  totalPages: number;
}

export default function TestimonialsAdminPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const router = useRouter();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalItems: 0,
    totalPages: 0
  });
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [isActionLoading, setIsActionLoading] = useState<string | null>(null);
  const [expandedTestimonials, setExpandedTestimonials] = useState<Set<string>>(new Set());
  const { currentTheme } = useTheme();

  useEffect(() => {
    if (!admin) {
      router.push('/login');
    }
  }, [authLoading, router]);

  const fetchTestimonials = async (page: number = 1, status: string = 'all') => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });
      
      if (status !== 'all') {
        params.append('status', status);
      }
      
      const response = await fetch(`/api/admin/content/testimonials?${params}`, { 
        credentials: 'include' 
      });
      
      if (!response.ok) throw new Error('Failed to fetch testimonials');
      
      const data = await response.json();
      setTestimonials(data.testimonials);
      setPagination(data.pagination);
    } catch (err) {
      setError('Failed to load testimonials. Please try again later.');
      toast.error('Failed to load testimonials');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (admin) {
      fetchTestimonials(pagination.currentPage, statusFilter);
    }
  }, [admin, pagination.currentPage, statusFilter]);

  const handleStatusChange = async (id: string, newStatus: 'approved' | 'rejected') => {
    try {
      setIsActionLoading(id);
      console.log('Updating testimonial status:', { id, newStatus });
      
      const response = await fetch(`/api/admin/content/testimonials/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Error response:', errorData);
        throw new Error(`Failed to update testimonial status: ${response.status} ${errorData}`);
      }

      const updatedTestimonial = await response.json();
      console.log('Updated testimonial:', updatedTestimonial);

      setTestimonials(prev =>
        prev.map(testimonial =>
          testimonial.id === id
            ? { ...testimonial, status: newStatus }
            : testimonial
        )
      );
      
      toast.success(`Testimonial ${newStatus} successfully`);
    } catch (err) {
      console.error('Error updating testimonial status:', err);
      toast.error(err instanceof Error ? err.message : 'Failed to update testimonial status');
    } finally {
      setIsActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial? This action cannot be undone.')) {
      return;
    }

    try {
      setIsActionLoading(id);
      const response = await fetch(`/api/admin/content/testimonials/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) throw new Error('Failed to delete testimonial');

      setTestimonials(prev => prev.filter(testimonial => testimonial.id !== id));
      setPagination(prev => ({
        ...prev,
        totalItems: prev.totalItems - 1
      }));
      
      toast.success('Testimonial deleted successfully');
    } catch (err) {
      toast.error('Failed to delete testimonial');
    } finally {
      setIsActionLoading(null);
    }
  };

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
  };

  const handleStatusFilterChange = (newStatus: 'all' | 'pending' | 'approved' | 'rejected') => {
    setStatusFilter(newStatus);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const toggleTestimonialExpansion = (testimonialId: string) => {
    setExpandedTestimonials(prev => {
      const newSet = new Set(prev);
      if (newSet.has(testimonialId)) {
        newSet.delete(testimonialId);
      } else {
        newSet.add(testimonialId);
      }
      return newSet;
    });
  };

  const expandAllTestimonials = () => {
    setExpandedTestimonials(new Set(testimonials.map(t => t.id)));
  };

  const collapseAllTestimonials = () => {
    setExpandedTestimonials(new Set());
  };

  if (authLoading || isLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '3rem', height: '3rem', border: '2px solid #4b5563', borderTop: '2px solid #3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ backgroundColor: '#451a03', border: '1px solid #92400e', padding: '1rem', borderRadius: '0.5rem', color: '#fbbf24' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'white' }}>
          Testimonials Management
        </h1>
        <p style={{ color: '#d1d5db' }}>
          Review and manage user testimonials
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ marginBottom: '2rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
          <button
            key={status}
            onClick={() => handleStatusFilterChange(status)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              backgroundColor: statusFilter === status ? '#3b82f6' : '#374151',
              color: 'white',
              border: '1px solid',
              borderColor: statusFilter === status ? '#3b82f6' : '#4b5563',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Statistics and Controls */}
      <div style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: '#374151', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ color: '#d1d5db', fontSize: '0.875rem', margin: 0 }}>
            Showing {testimonials.length} of {pagination.totalItems} testimonials
            {statusFilter !== 'all' && ` (filtered by ${statusFilter})`}
          </p>
          
          {testimonials.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={expandAllTestimonials}
                style={{
                  padding: '0.375rem 0.75rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  color: 'white',
                  backgroundColor: '#3b82f6',
                  borderRadius: '0.375rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <FiChevronDown size={14} />
                Expand All
              </button>
              <button
                onClick={collapseAllTestimonials}
                style={{
                  padding: '0.375rem 0.75rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  color: 'white',
                  backgroundColor: '#6b7280',
                  borderRadius: '0.375rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <FiChevronUp size={14} />
                Collapse All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Testimonials List */}
      {testimonials.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: '#374151', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</p>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'white', marginBottom: '0.5rem' }}>
            No Testimonials Found
          </h3>
          <p style={{ color: '#d1d5db' }}>
            {statusFilter === 'all' 
              ? 'There are no testimonials yet.'
              : `No ${statusFilter} testimonials found.`}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {testimonials.map((testimonial) => {
            const username = testimonial.user?.username || testimonial.username || 'Unknown User';
            const isExpanded = expandedTestimonials.has(testimonial.id);
            
            return (
              <div
                key={testimonial.id}
                style={{ 
                  backgroundColor: '#374151', 
                  borderRadius: '0.5rem', 
                  padding: '1.5rem', 
                  border: '1px solid #4b5563',
                  position: 'relative'
                }}
              >
                {/* Status Badge and Expand/Collapse Button */}
                <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    padding: '0.25rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    backgroundColor: testimonial.status === 'approved' ? '#10b981' : testimonial.status === 'rejected' ? '#ef4444' : '#f59e0b',
                    color: 'white'
                  }}>
                    {testimonial.status.toUpperCase()}
                  </span>
                  
                  <button
                    onClick={() => toggleTestimonialExpansion(testimonial.id)}
                    style={{
                      padding: '0.375rem',
                      backgroundColor: 'transparent',
                      border: '1px solid #4b5563',
                      borderRadius: '0.375rem',
                      color: '#9ca3af',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#4b5563';
                      e.currentTarget.style.color = 'white';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#9ca3af';
                    }}
                  >
                    {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                  </button>
                </div>

                {/* User Info - Always Visible */}
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{
                    width: '2.5rem',
                    height: '2.5rem',
                    borderRadius: '50%',
                    backgroundColor: '#3b82f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: '600'
                  }}>
                    {username.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ marginLeft: '1rem' }}>
                    <p style={{ fontWeight: '600', color: 'white' }}>{username}</p>
                    <p style={{ fontSize: '0.875rem', color: '#d1d5db' }}>
                      {new Date(testimonial.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                </div>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid #4b5563', paddingTop: '1.5rem' }}>
                
                {/* Testimonial Text - Enhanced for Better Readability */}
                <div style={{ 
                  marginBottom: '1.5rem', 
                  padding: '1.5rem', 
                  backgroundColor: '#1f2937', 
                  borderRadius: '0.5rem', 
                  border: '1px solid #4b5563',
                  borderLeft: '4px solid #3b82f6'
                }}>
                  <h4 style={{ 
                    fontSize: '1rem', 
                    fontWeight: '600', 
                    color: 'white', 
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    📝 Testimonial Content
                  </h4>
                  
                  {testimonial.originalText && testimonial.language && testimonial.language !== 'en' ? (
                    <div>
                      <div style={{ marginBottom: '1.5rem' }}>
                        <p style={{ 
                          fontSize: '0.875rem', 
                          fontWeight: '600', 
                          color: '#3b82f6', 
                          marginBottom: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          Original ({testimonial.language.toUpperCase()})
                        </p>
                        <div style={{
                          padding: '1rem',
                          backgroundColor: '#374151',
                          borderRadius: '0.375rem',
                          border: '1px solid #4b5563'
                        }}>
                          <p style={{ 
                            color: '#f3f4f6', 
                            lineHeight: '1.6', 
                            fontSize: '1rem',
                            margin: 0,
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word'
                          }}>
                            {testimonial.originalText}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p style={{ 
                          fontSize: '0.875rem', 
                          fontWeight: '600', 
                          color: '#10b981', 
                          marginBottom: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          English Translation
                        </p>
                        <div style={{
                          padding: '1rem',
                          backgroundColor: '#374151',
                          borderRadius: '0.375rem',
                          border: '1px solid #4b5563'
                        }}>
                          <p style={{ 
                            color: '#f3f4f6', 
                            lineHeight: '1.6', 
                            fontSize: '1rem',
                            margin: 0,
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word'
                          }}>
                            {testimonial.text}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      padding: '1rem',
                      backgroundColor: '#374151',
                      borderRadius: '0.375rem',
                      border: '1px solid #4b5563'
                    }}>
                      <p style={{ 
                        color: '#f3f4f6', 
                        lineHeight: '1.6', 
                        fontSize: '1rem',
                        margin: 0,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word'
                      }}>
                        {testimonial.text}
                      </p>
                    </div>
                  )}
                </div>
                
                {/* AI Analysis */}
                {testimonial.aiAnalysis && (
                  <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#1f2937', borderRadius: '0.375rem', border: '1px solid #4b5563' }}>
                    <h3 style={{ fontSize: '0.875rem', fontWeight: '600', color: 'white', marginBottom: '0.75rem' }}>AI Analysis</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: '500', color: '#9ca3af', marginBottom: '0.25rem' }}>Sentiment</p>
                        <p style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>{testimonial.aiAnalysis.sentiment}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: '500', color: '#9ca3af', marginBottom: '0.25rem' }}>Topics</p>
                        <p style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>{testimonial.aiAnalysis.topics.join(', ')}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: '500', color: '#9ca3af', marginBottom: '0.25rem' }}>Suggestions</p>
                        <p style={{ fontSize: '0.875rem', color: '#e5e7eb' }}>{testimonial.aiAnalysis.suggestions.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Section */}
                <div style={{ 
                  marginTop: '1.5rem', 
                  padding: '1rem', 
                  backgroundColor: '#1f2937', 
                  borderRadius: '0.5rem', 
                  border: '1px solid #4b5563',
                  borderTop: '2px solid #6b7280'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    marginBottom: '1rem' 
                  }}>
                    <span style={{ fontSize: '1.25rem' }}>⚡</span>
                    <h4 style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: '600', 
                      color: '#fbbf24',
                      margin: 0,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em'
                    }}>
                      Review & Take Action
                    </h4>
                  </div>
                  
                  <p style={{ 
                    fontSize: '0.75rem', 
                    color: '#9ca3af', 
                    marginBottom: '1rem',
                    fontStyle: 'italic'
                  }}>
                    Please review the testimonial content above before approving, rejecting, or deleting.
                  </p>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleStatusChange(testimonial.id, 'approved')}
                    disabled={testimonial.status === 'approved' || isActionLoading === testimonial.id}
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white',
                      backgroundColor: testimonial.status === 'approved' ? '#4b5563' : '#10b981',
                      borderRadius: '0.375rem',
                      border: 'none',
                      cursor: testimonial.status === 'approved' || isActionLoading === testimonial.id ? 'not-allowed' : 'pointer',
                      opacity: testimonial.status === 'approved' || isActionLoading === testimonial.id ? 0.5 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <FiCheck size={16} />
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusChange(testimonial.id, 'rejected')}
                    disabled={testimonial.status === 'rejected' || isActionLoading === testimonial.id}
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white',
                      backgroundColor: testimonial.status === 'rejected' ? '#4b5563' : '#ef4444',
                      borderRadius: '0.375rem',
                      border: 'none',
                      cursor: testimonial.status === 'rejected' || isActionLoading === testimonial.id ? 'not-allowed' : 'pointer',
                      opacity: testimonial.status === 'rejected' || isActionLoading === testimonial.id ? 0.5 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <FiX size={16} />
                    Reject
                  </button>
                  <button
                    onClick={() => handleDelete(testimonial.id)}
                    disabled={isActionLoading === testimonial.id}
                    style={{
                      padding: '0.5rem 1rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: 'white',
                      backgroundColor: '#dc2626',
                      borderRadius: '0.375rem',
                      border: 'none',
                      cursor: isActionLoading === testimonial.id ? 'not-allowed' : 'pointer',
                      opacity: isActionLoading === testimonial.id ? 0.5 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <FiTrash2 size={16} />
                    Delete
                  </button>
                  </div>
                </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ 
          marginTop: '2rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '1rem',
          backgroundColor: '#374151',
          borderRadius: '0.5rem',
          border: '1px solid #4b5563'
        }}>
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: 'white',
              backgroundColor: pagination.currentPage === 1 ? '#4b5563' : '#3b82f6',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: pagination.currentPage === 1 ? 'not-allowed' : 'pointer',
              opacity: pagination.currentPage === 1 ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FiChevronLeft size={16} />
            Previous
          </button>
          
          <span style={{ color: '#d1d5db', fontSize: '0.875rem' }}>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage === pagination.totalPages}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: 'white',
              backgroundColor: pagination.currentPage === pagination.totalPages ? '#4b5563' : '#3b82f6',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: pagination.currentPage === pagination.totalPages ? 'not-allowed' : 'pointer',
              opacity: pagination.currentPage === pagination.totalPages ? 0.5 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            Next
            <FiChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
} 
