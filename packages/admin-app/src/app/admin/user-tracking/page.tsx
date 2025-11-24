'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';

interface UserLocation {
  id: string;
  userId: string;
  username: string;
  userEmail: string;
  action: string;
  latitude?: number;
  longitude?: number;
  country?: string;
  city?: string;
  region?: string;
  platform?: string;
  timestamp: Date;
  pollTitle?: string;
  pollNumber?: string;
  userAgent?: string;
  ipAddress?: string;
}

interface Poll {
  id: string;
  title: string;
  userPollNumber: string;
  status: string;
  createdAt: Date;
  voteCount: number;
}

interface UserSearchResult {
  user: {
    id: string;
    username: string;
    email: string;
    createdAt: Date;
    lastLoginAt?: Date;
  };
  lastLocation?: {
    latitude: number;
    longitude: number;
    country?: string;
    city?: string;
    region?: string;
    pollNumber?: string;
    pollTitle?: string;
    timestamp: Date;
  };
  activities: UserLocation[];
  totalActivities: number;
}

export default function UserTrackingPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const router = useRouter();
  
  const [polls, setPolls] = useState<Poll[]>([]);
  const [selectedPollNumber, setSelectedPollNumber] = useState<string>('');
  const [userActivities, setUserActivities] = useState<UserLocation[]>([]);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [searchResult, setSearchResult] = useState<UserSearchResult | null>(null);

  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'AnalyticsAdmin';

  // Define all callbacks first
  const fetchPolls = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/user-tracking/polls', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch polls');
      }
      
      const data = await response.json();
      setPolls(data);
    } catch (error) {
      console.error('Error fetching polls:', error);
      toast.error('Failed to fetch polls');
    }
  }, []);

  const fetchUserActivities = useCallback(async () => {
    if (!selectedPollNumber) return;
    
    try {
      setIsDataLoading(true);
      const response = await fetch(`/api/admin/user-tracking/${selectedPollNumber}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user activities');
      }
      
      const data = await response.json();
      setUserActivities(data);
    } catch (error) {
      console.error('Error fetching user activities:', error);
      toast.error('Failed to fetch user activities');
    } finally {
      setIsDataLoading(false);
    }
  }, [selectedPollNumber]);

  const searchUser = useCallback(async (username: string, date?: Date) => {
    if (!username) return;
    
    try {
      setIsDataLoading(true);
      const params = new URLSearchParams({ username });
      if (date) {
        params.append('date', date.toISOString().split('T')[0]);
      }
      
      const response = await fetch(`/api/admin/user-tracking/search?${params}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          toast.error('User not found');
          setSearchResult(null);
          return;
        }
        throw new Error('Failed to search user');
      }
      
      const data = await response.json();
      setSearchResult(data);
      toast.success('User search completed');
    } catch (error) {
      console.error('Error searching user:', error);
      toast.error('Failed to search user');
      setSearchResult(null);
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  // Redirect after mount if not allowed
  useEffect(() => {
    if (admin && !isAllowed) {
      router.replace('/admin');
    }
  }, [admin, isAllowed, router]);

  // Move all other useEffect hooks here
  useEffect(() => {
    fetchPolls();
  }, [fetchPolls]);

  useEffect(() => {
    if (selectedPollNumber) {
      fetchUserActivities();
    }
  }, [selectedPollNumber, fetchUserActivities]);

  const findLastLocation = async () => {
    if (!username) {
      toast.error('Please enter a username');
      return;
    }

    await searchUser(username, selectedDate);
  };

  if (authLoading || isDataLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
            User Tracking
          </h1>
          <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
        </div>
      </div>
    );
  }

  if (admin && !isAllowed) {
    return null;
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>
          User Tracking Dashboard
        </h1>
        <p style={{ color: '#9ca3af', marginBottom: '2rem' }}>
          Track user activities and locations across polls.
        </p>

        {/* Search Section */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
            🔍 Find User Location
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem', alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem', color: 'white' }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#1f2937',
                  border: '1px solid #4b5563',
                  borderRadius: '0.375rem',
                  color: 'white',
                  fontSize: '0.875rem'
                }}
                placeholder="Enter username"
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem', color: 'white' }}>Date</label>
              <input
                type="date"
                value={selectedDate.toISOString().split('T')[0]}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#1f2937',
                  border: '1px solid #4b5563',
                  borderRadius: '0.375rem',
                  color: 'white',
                  fontSize: '0.875rem'
                }}
              />
            </div>
            <button 
              onClick={findLastLocation}
              disabled={!username || isDataLoading}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                opacity: (!username || isDataLoading) ? 0.6 : 1
              }}
            >
              {isDataLoading ? 'Searching...' : 'Find Location'}
            </button>
          </div>
        </div>

        {/* Poll Selection */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
            📊 Select Poll
          </h2>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem', color: 'white' }}>
              Poll
            </label>
            <select
              value={selectedPollNumber}
              onChange={(e) => setSelectedPollNumber(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: '#1f2937',
                border: '1px solid #4b5563',
                borderRadius: '0.375rem',
                color: 'white',
                fontSize: '0.875rem'
              }}
            >
              <option value="">Select a poll...</option>
              {polls.map((poll) => (
                <option key={poll.id} value={poll.userPollNumber}>
                  #{poll.userPollNumber} - {poll.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Map Section */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
            🗺️ User Activity Map
          </h2>
          
          <div style={{ height: '400px', backgroundColor: '#1f2937', borderRadius: '0.5rem', padding: '1rem', overflow: 'auto' }}>
            {userActivities.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ca3af' }}>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🗺️</span>
                  <p>Select a poll to view user locations on the map</p>
                </div>
              </div>
            ) : (
              <div>
                <h3 style={{ color: 'white', marginBottom: '1rem', fontSize: '1rem' }}>
                  User Locations ({userActivities.filter(a => a.latitude && a.longitude).length} with coordinates)
                </h3>
                <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '320px', overflowY: 'auto' }}>
                  {userActivities
                    .filter(activity => activity.latitude && activity.longitude)
                    .map((activity, index) => (
                      <div key={index} style={{ 
                        padding: '0.75rem', 
                        backgroundColor: '#111827', 
                        borderRadius: '0.25rem', 
                        border: '1px solid #374151',
                        borderLeft: '4px solid #3b82f6'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                          <div>
                            <p style={{ fontSize: '0.875rem', fontWeight: '500', color: 'white', margin: 0 }}>
                              {activity.username}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
                              {activity.action} • {activity.platform || 'Unknown'}
                            </p>
                          </div>
                          <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                            {new Date(activity.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                         <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                          {/* Location Details */}
                          <div style={{ marginBottom: '0.5rem' }}>
                            {activity.city && activity.region && activity.country ? (
                              <p style={{ margin: '0.25rem 0', color: 'white', fontWeight: '500' }}>
                                📍 {activity.city}, {activity.region}, {activity.country}
                              </p>
                            ) : activity.city && activity.region ? (
                              <p style={{ margin: '0.25rem 0', color: 'white', fontWeight: '500' }}>
                                📍 {activity.city}, {activity.region}
                              </p>
                            ) : activity.country ? (
                              <p style={{ margin: '0.25rem 0', color: 'white', fontWeight: '500' }}>
                                📍 {activity.country}
                              </p>
                            ) : (
                              <p style={{ margin: '0.25rem 0', color: 'white', fontWeight: '500' }}>
                                📍 Coordinates: {activity.latitude?.toFixed(4)}, {activity.longitude?.toFixed(4)}
                              </p>
                            )}
                          </div>

                          {/* Additional Details */}
                          {activity.pollTitle && (
                            <p style={{ margin: '0.25rem 0' }}>
                              📊 {activity.pollTitle}
                            </p>
                          )}
                          <p style={{ margin: '0.25rem 0' }}>
                            🕐 {new Date(activity.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <div style={{ marginTop: '0.5rem' }}>
                          <a 
                            href={`https://www.google.com/maps?q=${activity.latitude},${activity.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: '0.75rem',
                              color: '#3b82f6',
                              textDecoration: 'none',
                              padding: '0.25rem 0.5rem',
                              backgroundColor: '#1f2937',
                              borderRadius: '0.25rem',
                              border: '1px solid #3b82f6',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}
                          >
                            🗺️ View on Map
                          </a>
                        </div>
                      </div>
                    ))}
                </div>
                {userActivities.filter(a => a.latitude && a.longitude).length === 0 && (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                    <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📍</span>
                    <p>No location data available for this poll</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Search Results */}
        {searchResult && (
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
              🔍 User Search Results
            </h2>
            
            <div style={{ backgroundColor: '#1f2937', padding: '1rem', borderRadius: '0.375rem', border: '1px solid #4b5563', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '500', color: 'white', marginBottom: '0.5rem' }}>
                User: {searchResult.user.username}
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                Email: {searchResult.user.email}
              </p>
              <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                Joined: {new Date(searchResult.user.createdAt).toLocaleDateString()}
              </p>
              {searchResult.user.lastLoginAt && (
                <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
                  Last Login: {new Date(searchResult.user.lastLoginAt).toLocaleString()}
                </p>
              )}
            </div>

            {searchResult.lastLocation && (
              <div style={{ backgroundColor: '#1f2937', padding: '1rem', borderRadius: '0.375rem', border: '1px solid #4b5563', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '500', color: 'white', marginBottom: '0.5rem' }}>
                  📍 Last Known Location
                </h3>
                
                {/* Location Details */}
                <div style={{ marginBottom: '0.75rem' }}>
                  {searchResult.lastLocation.city && searchResult.lastLocation.region && searchResult.lastLocation.country ? (
                    <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'white' }}>📍 {searchResult.lastLocation.city}, {searchResult.lastLocation.region}, {searchResult.lastLocation.country}</strong>
                    </p>
                  ) : searchResult.lastLocation.city && searchResult.lastLocation.region ? (
                    <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'white' }}>📍 {searchResult.lastLocation.city}, {searchResult.lastLocation.region}</strong>
                    </p>
                  ) : searchResult.lastLocation.country ? (
                    <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'white' }}>📍 {searchResult.lastLocation.country}</strong>
                    </p>
                  ) : (
                    <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'white' }}>📍 Location coordinates available</strong>
                    </p>
                  )}
                </div>

                {/* Coordinates with Map Link */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: 0 }}>
                    Coordinates: {searchResult.lastLocation.latitude.toFixed(4)}, {searchResult.lastLocation.longitude.toFixed(4)}
                  </p>
                  <a 
                    href={`https://www.google.com/maps?q=${searchResult.lastLocation.latitude},${searchResult.lastLocation.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: '0.75rem',
                      color: '#3b82f6',
                      textDecoration: 'none',
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#1f2937',
                      borderRadius: '0.25rem',
                      border: '1px solid #3b82f6',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    🗺️ View on Map
                  </a>
                </div>

                {/* Additional Details */}
                {searchResult.lastLocation.pollTitle && (
                  <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                    From poll: {searchResult.lastLocation.pollTitle}
                  </p>
                )}
                <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
                  Time: {new Date(searchResult.lastLocation.timestamp).toLocaleString()}
                </p>
              </div>
            )}

            <div style={{ backgroundColor: '#1f2937', padding: '1rem', borderRadius: '0.375rem', border: '1px solid #4b5563' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '500', color: 'white', marginBottom: '0.5rem' }}>
                📊 Recent Activities ({searchResult.totalActivities})
              </h3>
              {searchResult.activities.length === 0 ? (
                <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>No recent activities found</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
                  {searchResult.activities.slice(0, 10).map((activity, index) => (
                    <div key={index} style={{ padding: '0.75rem', backgroundColor: '#111827', borderRadius: '0.25rem', border: '1px solid #374151' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.25rem' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'white' }}>
                          {activity.action}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                          {new Date(activity.timestamp).toLocaleString()}
                        </span>
                      </div>
                      {activity.pollTitle && (
                        <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>
                          Poll: {activity.pollTitle}
                        </p>
                      )}
                      {activity.latitude && activity.longitude && (
                        <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                          Location: {activity.latitude.toFixed(4)}, {activity.longitude.toFixed(4)}
                          {activity.city && ` (${activity.city}${activity.region ? `, ${activity.region}` : ''})`}
                        </p>
                      )}
                      <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        Platform: {activity.platform || 'Unknown'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* User Activities */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>
            📈 Poll Activities
          </h2>
          
          {isDataLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
              Loading activities...
            </div>
          ) : userActivities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📊</span>
              <p>No user activities found</p>
              <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
                Select a poll to view user activities
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {userActivities.map((activity, index) => (
                <div key={index} style={{ backgroundColor: '#1f2937', padding: '1rem', borderRadius: '0.375rem', border: '1px solid #4b5563' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: '500', color: 'white' }}>
                        {activity.username} - {activity.action}
                      </h3>
                      {activity.pollTitle && (
                        <p style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
                          Poll: {activity.pollTitle}
                        </p>
                      )}
                    </div>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem'
                    }}>
                      {new Date(activity.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
                    {/* Location Information */}
                    {activity.latitude && activity.longitude && (
                      <div style={{ marginBottom: '0.5rem' }}>
                        {activity.city && activity.region && activity.country ? (
                          <p style={{ color: 'white', fontWeight: '500', margin: '0.25rem 0' }}>
                            📍 {activity.city}, {activity.region}, {activity.country}
                          </p>
                        ) : activity.city && activity.region ? (
                          <p style={{ color: 'white', fontWeight: '500', margin: '0.25rem 0' }}>
                            📍 {activity.city}, {activity.region}
                          </p>
                        ) : activity.country ? (
                          <p style={{ color: 'white', fontWeight: '500', margin: '0.25rem 0' }}>
                            📍 {activity.country}
                          </p>
                        ) : (
                          <p style={{ color: 'white', fontWeight: '500', margin: '0.25rem 0' }}>
                            📍 Coordinates: {activity.latitude.toFixed(4)}, {activity.longitude.toFixed(4)}
                          </p>
                        )}
                        
                        {/* Map Link */}
                        <a 
                          href={`https://www.google.com/maps?q=${activity.latitude},${activity.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            fontSize: '0.75rem',
                            color: '#3b82f6',
                            textDecoration: 'none',
                            padding: '0.25rem 0.5rem',
                            backgroundColor: '#1f2937',
                            borderRadius: '0.25rem',
                            border: '1px solid #3b82f6',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            marginTop: '0.25rem'
                          }}
                        >
                          🗺️ View on Map
                        </a>
                      </div>
                    )}
                    
                    {/* Other Details */}
                    <p style={{ margin: '0.25rem 0' }}>Platform: {activity.platform || 'Unknown'}</p>
                    <p style={{ margin: '0.25rem 0' }}>User ID: {activity.userId}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 
