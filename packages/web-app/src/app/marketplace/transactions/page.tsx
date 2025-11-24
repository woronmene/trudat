'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, DollarSign, Clock, Eye, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Transaction {
  id: string;
  transactionAmount: number;
  platformFee: number;
  sellerPayout: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  completedAt?: string;
  listing: {
    id: string;
    poll: {
      id: string;
      title: string;
      description: string;
    };
    listingType: 'bidding' | 'direct_purchase';
  };
  seller: {
    id: string;
    username: string;
  };
  buyer: {
    id: string;
    username: string;
  };
}

export default function TransactionsPage() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchTransactions();
    }
  }, [session]);

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/marketplace/transactions');
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions || []);
      } else {
        toast.error('Failed to load transactions');
      }
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'pending':
        return colors.warning;
      case 'failed':
        return colors.error;
      case 'cancelled':
        return colors.text.tertiary;
      default:
        return colors.text.secondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const isBuyer = (transaction: Transaction) => {
    return transaction.buyer.id === session?.user?.id;
  };

  const isSeller = (transaction: Transaction) => {
    return transaction.seller.id === session?.user?.id;
  };

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            Loading transactions...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link 
            href="/marketplace"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('navigation.backToMarketplace')}
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text.primary }}>
            Transaction History
          </h1>
          <p style={{ color: colors.text.secondary }}>
            View your marketplace transactions
          </p>
        </div>

        {/* Transactions List */}
        {transactions.length === 0 ? (
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardContent className="text-center py-12">
              <DollarSign className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>
                No Transactions Yet
              </h3>
              <p style={{ color: colors.text.secondary }} className="mb-6">
                You haven't completed any marketplace transactions yet.
              </p>
              <Link href="/marketplace">
                <Button style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                  Browse Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <Card key={transaction.id} style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1" style={{ color: colors.text.primary }}>
                        {transaction.listing.poll.title}
                      </h3>
                      <p className="text-sm mb-2" style={{ color: colors.text.secondary }}>
                        {transaction.listing.poll.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="secondary" 
                        style={{ 
                          backgroundColor: getStatusColor(transaction.status) + '20',
                          color: getStatusColor(transaction.status)
                        }}
                      >
                        <div className="flex items-center gap-1">
                          {getStatusIcon(transaction.status)}
                          {transaction.status}
                        </div>
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>
                          {isBuyer(transaction) ? 'Amount Paid' : 'Amount Received'}
                        </p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          ${isBuyer(transaction) ? transaction.transactionAmount : transaction.sellerPayout}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>
                          {transaction.status === 'completed' ? 'Completed' : 'Created'}
                        </p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {new Date(transaction.completedAt || transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>
                          {isBuyer(transaction) ? 'Seller' : 'Buyer'}
                        </p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {isBuyer(transaction) ? transaction.seller.username : transaction.buyer.username}
                        </p>
                      </div>
                    </div>
                  </div>

                  {transaction.status === 'completed' && (
                    <div className="p-3 rounded-lg mb-4" style={{ backgroundColor: colors.background.tertiary }}>
                      <div className="flex justify-between items-center text-sm">
                        <span style={{ color: colors.text.secondary }}>Transaction Details:</span>
                        <div className="flex gap-4">
                          <span style={{ color: colors.text.secondary }}>
                            Total: ${transaction.transactionAmount}
                          </span>
                          <span style={{ color: colors.text.secondary }}>
                            Platform Fee: ${transaction.platformFee}
                          </span>
                          <span style={{ color: colors.text.secondary }}>
                            {isBuyer(transaction) ? 'You Paid' : 'You Received'}: ${isBuyer(transaction) ? transaction.transactionAmount : transaction.sellerPayout}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <div className="text-sm" style={{ color: colors.text.tertiary }}>
                      {transaction.listing.listingType === 'bidding' ? 'Auction' : 'Direct Purchase'} • 
                      Payment: {transaction.paymentMethod}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.location.href = `/marketplace/listing/${transaction.listing.id}`}
                        style={{ 
                          backgroundColor: colors.background.tertiary,
                          color: colors.text.primary,
                          borderColor: colors.ui.border
                        }}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Listing
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
