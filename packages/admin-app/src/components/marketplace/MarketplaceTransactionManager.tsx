'use client';

import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiUsers, FiClock, FiCheck, FiX, FiEdit, FiEye, FiFilter, FiDownload, FiSettings } from 'react-icons/fi';

interface MarketplaceTransaction {
  id: string;
  transactionAmount: number;
  platformFee: number;
  sellerPayout: number;
  status: string;
  paymentMethod: string;
  transactionDate: string;
  payoutDate?: string;
  adminOverride: boolean;
  customPlatformFee?: number;
  customSellerPayout?: number;
  listing: {
    id: string;
    price: number;
    status: string;
    poll: {
      title: string;
      secureHash: string;
    };
  };
  buyer: {
    id: string;
    username: string;
    email: string;
    userLevel: string;
  };
  seller: {
    id: string;
    username: string;
    email: string;
    userLevel: string;
  };
}

interface MarketplaceTransactionManagerProps {
  onClose: () => void;
}

export default function MarketplaceTransactionManager({ onClose }: MarketplaceTransactionManagerProps) {
  const [transactions, setTransactions] = useState<MarketplaceTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filter, setFilter] = useState('all');
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [showSplitModal, setShowSplitModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<MarketplaceTransaction | null>(null);

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const url = filter === 'all' 
        ? '/api/admin/marketplace/transactions'
        : `/api/admin/marketplace/transactions?status=${filter}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setTransactions(data.transactions);
      } else {
        setMessage({ type: 'error', text: 'Failed to fetch transactions' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to fetch transactions' });
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async (action: string, data?: any) => {
    if (selectedTransactions.length === 0) {
      setMessage({ type: 'error', text: 'Please select transactions first' });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/admin/marketplace/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          transactionIds: selectedTransactions,
          data
        })
      });

      const result = await response.json();
      if (result.success) {
        setMessage({ type: 'success', text: result.message });
        setSelectedTransactions([]);
        fetchTransactions();
      } else {
        setMessage({ type: 'error', text: result.error });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to process bulk action' });
    } finally {
      setSaving(false);
    }
  };

  const handleSplitOverride = async (data: any) => {
    await handleBulkAction('update_splits', data);
    setShowSplitModal(false);
  };

  const handleDisputeResolution = async (data: any) => {
    await handleBulkAction('resolve_disputes', data);
    setShowDisputeModal(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-100';
      case 'pending': return 'text-yellow-500 bg-yellow-100';
      case 'cancelled': return 'text-red-500 bg-red-100';
      case 'disputed': return 'text-orange-500 bg-orange-100';
      default: return 'text-gray-500 bg-gray-100';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTotalStats = () => {
    const total = transactions.length;
    const completed = transactions.filter(t => t.status === 'completed').length;
    const pending = transactions.filter(t => t.status === 'pending').length;
    const totalRevenue = transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + (t.adminOverride ? t.customPlatformFee || t.platformFee : t.platformFee), 0);
    const totalPayouts = transactions
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + (t.adminOverride ? t.customSellerPayout || t.sellerPayout : t.sellerPayout), 0);

    return { total, completed, pending, totalRevenue, totalPayouts };
  };

  const stats = getTotalStats();

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center">Loading transactions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Marketplace Transaction Management</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiX size={24} />
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center">
                <FiDollarSign className="text-blue-500 mr-2" size={20} />
                <div>
                  <div className="text-sm text-blue-600">Total Transactions</div>
                  <div className="text-2xl font-bold text-blue-900">{stats.total}</div>
                </div>
              </div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center">
                <FiCheck className="text-green-500 mr-2" size={20} />
                <div>
                  <div className="text-sm text-green-600">Completed</div>
                  <div className="text-2xl font-bold text-green-900">{stats.completed}</div>
                </div>
              </div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-center">
                <FiClock className="text-yellow-500 mr-2" size={20} />
                <div>
                  <div className="text-sm text-yellow-600">Pending</div>
                  <div className="text-2xl font-bold text-yellow-900">{stats.pending}</div>
                </div>
              </div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center">
                <FiDollarSign className="text-purple-500 mr-2" size={20} />
                <div>
                  <div className="text-sm text-purple-600">Platform Revenue</div>
                  <div className="text-2xl font-bold text-purple-900">{formatCurrency(stats.totalRevenue)}</div>
                </div>
              </div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center">
                <FiUsers className="text-orange-500 mr-2" size={20} />
                <div>
                  <div className="text-sm text-orange-600">Seller Payouts</div>
                  <div className="text-2xl font-bold text-orange-900">{formatCurrency(stats.totalPayouts)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex space-x-2">
              {['all', 'pending', 'completed', 'cancelled', 'disputed'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    filter === status
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setShowSplitModal(true)}
                disabled={selectedTransactions.length === 0}
                className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FiSettings size={16} className="mr-1" />
                Override Splits
              </button>
              <button
                onClick={() => setShowDisputeModal(true)}
                disabled={selectedTransactions.length === 0}
                className="flex items-center px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FiEdit size={16} className="mr-1" />
                Resolve Disputes
              </button>
              <button
                onClick={() => handleBulkAction('process_payouts')}
                disabled={selectedTransactions.length === 0}
                className="flex items-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <FiDollarSign size={16} className="mr-1" />
                Process Payouts
              </button>
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className={`mb-4 p-3 rounded-lg ${
              message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {message.text}
            </div>
          )}

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.length === transactions.length && transactions.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTransactions(transactions.map(t => t.id));
                        } else {
                          setSelectedTransactions([]);
                        }
                      }}
                      className="rounded"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Poll
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Buyer
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Seller
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Platform Fee
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Seller Payout
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedTransactions.includes(transaction.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTransactions([...selectedTransactions, transaction.id]);
                          } else {
                            setSelectedTransactions(selectedTransactions.filter(id => id !== transaction.id));
                          }
                        }}
                        className="rounded"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {transaction.id.slice(-8)}
                      </div>
                      <div className="text-gray-500">
                        {transaction.paymentMethod}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {transaction.listing.poll.title}
                      </div>
                      <div className="text-gray-500">
                        {transaction.listing.poll.secureHash.slice(-8)}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {transaction.buyer.username}
                      </div>
                      <div className="text-gray-500">
                        {transaction.buyer.userLevel}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {transaction.seller.username}
                      </div>
                      <div className="text-gray-500">
                        {transaction.seller.userLevel}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {formatCurrency(transaction.transactionAmount)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {formatCurrency(transaction.adminOverride ? transaction.customPlatformFee || transaction.platformFee : transaction.platformFee)}
                      </div>
                      {transaction.adminOverride && (
                        <div className="text-xs text-orange-600">Admin Override</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-900">
                        {formatCurrency(transaction.adminOverride ? transaction.customSellerPayout || transaction.sellerPayout : transaction.sellerPayout)}
                      </div>
                      {transaction.adminOverride && (
                        <div className="text-xs text-orange-600">Admin Override</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(transaction.transactionDate)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <button
                        onClick={() => setSelectedTransaction(transaction)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <FiEye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {transactions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No transactions found for the selected filter.
            </div>
          )}
        </div>
      </div>

      {/* Split Override Modal */}
      {showSplitModal && (
        <SplitOverrideModal
          onClose={() => setShowSplitModal(false)}
          onSubmit={handleSplitOverride}
          selectedCount={selectedTransactions.length}
        />
      )}

      {/* Dispute Resolution Modal */}
      {showDisputeModal && (
        <DisputeResolutionModal
          onClose={() => setShowDisputeModal(false)}
          onSubmit={handleDisputeResolution}
          selectedCount={selectedTransactions.length}
        />
      )}
    </div>
  );
}

// Split Override Modal Component
function SplitOverrideModal({ onClose, onSubmit, selectedCount }: {
  onClose: () => void;
  onSubmit: (data: any) => void;
  selectedCount: number;
}) {
  const [platformFee, setPlatformFee] = useState(50);
  const [sellerPayout, setSellerPayout] = useState(50);
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (platformFee + sellerPayout !== 100) {
      alert('Platform fee and seller payout must equal 100%');
      return;
    }
    onSubmit({ platformFee, sellerPayout, reason });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold mb-4">Override Transaction Splits</h3>
        <p className="text-sm text-gray-600 mb-4">
          This will override the default 50/50 split for {selectedCount} selected transactions.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Platform Fee (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={platformFee}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                setPlatformFee(value);
                setSellerPayout(100 - value);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Seller Payout (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={sellerPayout}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                setSellerPayout(value);
                setPlatformFee(100 - value);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reason for Override
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Apply Override
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Dispute Resolution Modal Component
function DisputeResolutionModal({ onClose, onSubmit, selectedCount }: {
  onClose: () => void;
  onSubmit: (data: any) => void;
  selectedCount: number;
}) {
  const [resolution, setResolution] = useState('seller_wins');
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ resolution, reason });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold mb-4">Resolve Disputes</h3>
        <p className="text-sm text-gray-600 mb-4">
          Resolve disputes for {selectedCount} selected transactions.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Resolution
            </label>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="seller_wins">Seller Wins</option>
              <option value="buyer_wins">Buyer Wins (Refund)</option>
              <option value="split">Split Decision</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Resolution Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              required
            />
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600"
            >
              Resolve Disputes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
