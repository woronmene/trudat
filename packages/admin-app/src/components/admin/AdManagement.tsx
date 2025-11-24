'use client';

import { useState } from 'react';
import { FiCheck, FiX, FiEye, FiEdit, FiTrash2, FiFilter, FiSettings } from 'react-icons/fi';
import AdPriorityManager from '@/components/ads/AdPriorityManager';

interface BannerAd {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  s3Key?: string;
  linkUrl: string;
  adType: 'platform' | 'paid';
  status: 'draft' | 'pending' | 'active' | 'paused' | 'expired' | 'rejected';
  priority: number;
  startDate: Date;
  endDate?: Date;
  impressions: number;
  clicks: number;
  ctr: number;
  geoRegions: string[];
  userLevels: string[];
  isGlobal: boolean;
  userId?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'cancelled';
  amount?: number;
  currency: string;
  createdBy?: string;
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    username: string;
    email: string;
    userLevel: string;
  };
  admin?: {
    id: string;
    email: string;
    displayName?: string;
    role: string;
  };
}

interface AdManagementProps {
  ads: BannerAd[];
}

export default function AdManagement({ ads: initialAds }: AdManagementProps) {
  const [ads, setAds] = useState(initialAds);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedAd, setSelectedAd] = useState<BannerAd | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPriorityManager, setShowPriorityManager] = useState(false);

  const filteredAds = ads.filter(ad => {
    const matchesFilter = filter === 'all' || 
      (filter === 'active' && ad.status === 'active') ||
      (filter === 'pending' && ad.status === 'pending') ||
      (filter === 'expired' && ad.endDate && new Date(ad.endDate) < new Date());

    const matchesSearch = ad.title.toLowerCase().includes(search.toLowerCase()) ||
      (ad.user?.username?.toLowerCase().includes(search.toLowerCase())) ||
      (ad.user?.email?.toLowerCase().includes(search.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  const handleApprove = async (adId: string) => {
    try {
      const response = await fetch(`/api/admin/ads/${adId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'active' }),
      });
      if (response.ok) {
        setAds(ads.map(ad => 
          ad.id === adId ? { ...ad, status: 'active' } : ad
        ));
      }
    } catch (error) {
      console.error('Error approving ad:', error);
    }
  };

  const handleReject = async (adId: string) => {
    try {
      const response = await fetch(`/api/admin/ads/${adId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'rejected' }),
      });
      if (response.ok) {
        setAds(ads.map(ad => 
          ad.id === adId ? { ...ad, status: 'rejected' } : ad
        ));
      }
    } catch (error) {
      console.error('Error rejecting ad:', error);
    }
  };

  const handleDelete = async (adId: string) => {
    if (!confirm('Are you sure you want to delete this ad?')) return;
    
    try {
      const response = await fetch(`/api/admin/ads/${adId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setAds(ads.filter(ad => ad.id !== adId));
      }
    } catch (error) {
      console.error('Error deleting ad:', error);
    }
  };

  const handleViewDetails = (ad: BannerAd) => {
    setSelectedAd(ad);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Ad Management</h1>
          <div className="flex space-x-4">
            <button
              onClick={() => setShowPriorityManager(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <FiSettings className="w-4 h-4" />
              <span>Manage Priorities</span>
            </button>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[#2A2A2A] text-white px-4 py-2 rounded-lg"
            >
              <option value="all">All Ads</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="expired">Expired</option>
            </select>
            <input
              type="text"
              placeholder="Search ads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-[#2A2A2A] text-white px-4 py-2 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAds.map((ad) => (
            <div key={ad.id} className="bg-[#2A2A2A] rounded-lg p-6">
              <div className="relative">
                <div className="aspect-video relative rounded-lg overflow-hidden">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="object-cover w-full h-full"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="text-xl font-semibold">{ad.title}</h3>
                <p className="text-gray-400 mt-2">
                  Type: {ad.adType === 'paid' ? 'Paid Ad' : 'Platform Ad'}
                </p>
                <p className="text-gray-400">
                  Geo Regions: {ad.geoRegions?.join(', ') || 'Global'}
                </p>
                <p className="text-gray-400">
                  User Levels: {ad.userLevels?.join(', ') || 'All'}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    <p>Impressions: {ad.impressions}</p>
                    <p>Clicks: {ad.clicks}</p>
                    <p>CTR: {(ad.ctr * 100).toFixed(2)}%</p>
                    <p>Amount: ${ad.amount?.toFixed(2) || '0.00'} {ad.currency}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(ad)}
                      className="p-2 bg-blue-500 rounded-lg hover:bg-blue-600"
                      title="View Details"
                    >
                      <FiEye className="w-5 h-5" />
                    </button>
                    {ad.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleApprove(ad.id)}
                          className="p-2 bg-green-500 rounded-lg hover:bg-green-600"
                          title="Approve"
                        >
                          <FiCheck className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleReject(ad.id)}
                          className="p-2 bg-red-500 rounded-lg hover:bg-red-600"
                          title="Reject"
                        >
                          <FiX className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(ad.id)}
                      className="p-2 bg-red-500 rounded-lg hover:bg-red-600"
                      title="Delete"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {isModalOpen && selectedAd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-[#2A2A2A] rounded-lg p-6 max-w-2xl w-full">
              <h2 className="text-2xl font-bold mb-4">{selectedAd.title}</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold">Ad Details</h3>
                  <p>Type: {selectedAd.adType === 'paid' ? 'Paid Ad' : 'Platform Ad'}</p>
                  <p>Status: {selectedAd.status}</p>
                  <p>Geo Regions: {selectedAd.geoRegions?.join(', ') || 'Global'}</p>
                  <p>User Levels: {selectedAd.userLevels?.join(', ') || 'All'}</p>
                </div>
                <div>
                  <h3 className="font-semibold">Performance</h3>
                  <p>Impressions: {selectedAd.impressions}</p>
                  <p>Clicks: {selectedAd.clicks}</p>
                  <p>CTR: {(selectedAd.ctr * 100).toFixed(2)}%</p>
                  <p>Amount: ${selectedAd.amount?.toFixed(2) || '0.00'} {selectedAd.currency}</p>
                </div>
                <div className="col-span-2">
                  <h3 className="font-semibold">Additional Info</h3>
                  <div className="bg-[#1A1A1A] p-4 rounded-lg">
                    <p><strong>Description:</strong> {selectedAd.description || 'No description'}</p>
                    <p><strong>Link URL:</strong> {selectedAd.linkUrl || 'No link'}</p>
                    <p><strong>Priority:</strong> {selectedAd.priority}</p>
                    <p><strong>Start Date:</strong> {new Date(selectedAd.startDate).toLocaleDateString()}</p>
                    {selectedAd.endDate && <p><strong>End Date:</strong> {new Date(selectedAd.endDate).toLocaleDateString()}</p>}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-500 rounded-lg hover:bg-gray-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Priority Manager Modal */}
        {showPriorityManager && (
          <AdPriorityManager onClose={() => setShowPriorityManager(false)} />
        )}
      </div>
    </div>
  );
} 
