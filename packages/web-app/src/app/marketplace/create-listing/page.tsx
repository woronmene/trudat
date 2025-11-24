'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { customAlert, alertSuccess, alertError } from '@/lib/customAlert';

export default function CreateListingPage() {
  const { colors, getTransparent } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [userPolls, setUserPolls] = useState<any[]>([]);
  const [pollsLoading, setPollsLoading] = useState(true);
  
  useEffect(() => { 
    setMounted(true);
    setMinDate(new Date().toISOString().slice(0, 16));
  }, []);
  
  const [formData, setFormData] = useState({
    pollId: '',
    listingType: 'bidding',
    minimumOffer: '',
    buyNowPrice: '',
    fixedPrice: '',
    description: '',
    endDate: '',
  });
  const [feesAccepted, setFeesAccepted] = useState(false);

  const [minDate, setMinDate] = useState('');

  // Fetch user's polls
  useEffect(() => {
    const fetchUserPolls = async () => {
      if (!session?.user?.id) return;
      
      try {
        setPollsLoading(true);
        const response = await fetch('/api/polls/marketplace-eligible');
        if (response.ok) {
          const data = await response.json();
          console.log('Fetched user polls:', data);
          setUserPolls(data || []);
        }
      } catch (error) {
        console.error('Error fetching user polls:', error);
      } finally {
        setPollsLoading(false);
      }
    };

    fetchUserPolls();
  }, [session?.user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    console.log('Form submission started with data:', formData);
    console.log('Session status:', session);
    
    // Check if user is authenticated
    if (!session?.user?.id) {
      console.log('User not authenticated');
      alertError(t('marketplace.loginRequired'));
      setLoading(false);
      return;
    }

    // Validate form data
    if (!formData.pollId) {
      console.log('Validation failed: No poll selected');
      alertError(t('marketplace.selectPollRequired'));
      setLoading(false);
      return;
    }

  const priceField = formData.listingType === 'bidding' ? formData.minimumOffer : formData.fixedPrice;
  if (!priceField || Number(priceField) <= 0 || isNaN(Number(priceField))) {
      console.log('Validation failed: Invalid price');
      alertError(t('marketplace.priceRequired'));
      setLoading(false);
      return;
    }

    if (!formData.endDate) {
      console.log('Validation failed: No end date');
      alertError(t('marketplace.endDateRequired'));
      setLoading(false);
      return;
    }

    if (!feesAccepted) {
      console.log('Validation failed: Fees not accepted');
      alertError(t('marketplace.fees.mustAccept'));
      setLoading(false);
      return;
    }

    try {
      // Prepare data for API
      const listingData = {
        pollId: formData.pollId,
        listingType: formData.listingType,
        description: formData.description,
        startDate: new Date().toISOString(),
        endDate: new Date(formData.endDate).toISOString(),
        ...(formData.listingType === 'bidding' 
          ? { 
              minimumOffer: Number(formData.minimumOffer),
              ...(formData.buyNowPrice && { buyNowPrice: Number(formData.buyNowPrice) })
            }
          : { fixedPrice: Number(formData.fixedPrice) }
        )
      };

      console.log('Sending API request with data:', listingData);

      const response = await fetch('/api/marketplace/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(listingData),
      });

      console.log('API response status:', response.status);
      const data = await response.json();
      console.log('API response data:', data);

      if (response.ok && data.success) {
        alertSuccess(t('marketplace.listingCreated'));
        // Redirect to marketplace homepage
        window.location.href = '/marketplace';
      } else {
        alertError(data.error || t('marketplace.error'));
      }
    } catch (error) {
      console.error('Error creating listing:', error);
      alertError(t('marketplace.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Prevent theme flash: render a minimal shell until ThemeContext mounts
  if (!mounted) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-2xl mx-auto">
        {/* Back to Marketplace Link */}
        <div className="mb-6">
          <Link 
            href="/marketplace"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            {mounted && <ArrowLeft className="w-4 h-4 mr-2" />}
            {t('navigation.backToMarketplace')}
          </Link>
        </div>

        <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <CardHeader>
            <CardTitle style={{ color: colors.text.primary }}>
              {t('marketplace.createNewListing')}
            </CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {t('marketplace.createListingDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Poll Selection */}
              <div className="space-y-2">
                <Label htmlFor="pollId" style={{ color: colors.text.primary }}>
                  {t('marketplace.selectPoll')}
                </Label>
                <Select value={formData.pollId} onValueChange={(value) => handleInputChange('pollId', value)}>
                  <SelectTrigger style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}>
                    <SelectValue placeholder={t('marketplace.selectPollPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: colors.background.secondary, color: colors.text.primary }}>
                    {pollsLoading ? (
                      <SelectItem value="loading" disabled style={{ color: colors.text.secondary }}>
                        {t('marketplace.loading')}...
                      </SelectItem>
                    ) : userPolls.length > 0 ? (
                      userPolls.map((poll) => (
                        <SelectItem
                          key={poll.id}
                          value={poll.id}
                          style={{ color: colors.text.primary }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                          onFocus={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                          onBlur={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          {poll.title}
                        </SelectItem>
                      ))
                    ) : (
                      <SelectItem value="no-polls" disabled style={{ color: colors.text.secondary }}>
                        {t('marketplace.noPollsAvailable')}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Listing Type */}
              <div className="space-y-2">
                <Label htmlFor="listingType" style={{ color: colors.text.primary }}>
                  {t('marketplace.listingType')}
                </Label>
                <Select value={formData.listingType} onValueChange={(value) => handleInputChange('listingType', value)}>
                  <SelectTrigger style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: colors.background.secondary, color: colors.text.primary }}>
                    <SelectItem
                      value="direct_purchase"
                      style={{ color: colors.text.primary }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      onFocus={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                      onBlur={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      {t('marketplace.listingType.direct')}
                    </SelectItem>
                    <SelectItem
                      value="bidding"
                      style={{ color: colors.text.primary }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      onFocus={(e) => (e.currentTarget.style.backgroundColor = getTransparent(colors.brand.primary, 0.12))}
                      onBlur={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      {t('marketplace.listingType.bidding')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price Fields */}
              {formData.listingType === 'bidding' ? (
                <>
                  {/* Minimum Offer */}
                  <div className="space-y-2">
                    <Label htmlFor="minimumOffer" style={{ color: colors.text.primary }}>
                      {t('marketplace.minimumOffer')}
                    </Label>
                    <Input
                      id="minimumOffer"
                      type="number"
                      placeholder="0.00"
                      value={formData.minimumOffer}
                      onChange={(e) => handleInputChange('minimumOffer', e.target.value)}
                      style={{ 
                        backgroundColor: colors.background.tertiary,
                        color: colors.text.primary,
                        borderColor: colors.ui.border
                      }}
                    />
                  </div>
                  
                  {/* Buy Now Price (Optional) */}
                  <div className="space-y-2">
                <Label htmlFor="buyNowPrice" style={{ color: colors.text.primary }}>
                      {t('marketplace.buyNowPrice')} ({t('common.optional')})
                    </Label>
                    <Input
                      id="buyNowPrice"
                      type="number"
                      placeholder="0.00"
                      value={formData.buyNowPrice}
                      onChange={(e) => handleInputChange('buyNowPrice', e.target.value)}
                      style={{ 
                        backgroundColor: colors.background.tertiary,
                        color: colors.text.primary,
                        borderColor: colors.ui.border
                      }}
                    />
                  </div>
                </>
              ) : (
                /* Fixed Price */
                <div className="space-y-2">
                  <Label htmlFor="fixedPrice" style={{ color: colors.text.primary }}>
                    {t('marketplace.fixedPrice')}
                  </Label>
                  <Input
                    id="fixedPrice"
                    type="number"
                    placeholder="0.00"
                    value={formData.fixedPrice}
                    onChange={(e) => handleInputChange('fixedPrice', e.target.value)}
                    style={{ 
                      backgroundColor: colors.background.tertiary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }}
                  />
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" style={{ color: colors.text.primary }}>
                  {t('marketplace.description')}
                </Label>
                <Textarea
                  id="description"
                  placeholder={t('marketplace.descriptionPlaceholder')}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                />
              </div>

              {/* End Date */}
              <div className="space-y-2">
                <Label htmlFor="endDate" style={{ color: colors.text.primary }}>
                  {t('marketplace.endDate')}
                </Label>
                <Input
                  id="endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => handleInputChange('endDate', e.target.value)}
                  min={minDate} // Minimum date is now
                  className="date-picker-visible"
                  data-theme={colors.theme || 'light'}
                  style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                />
              </div>

              {/* Fee Disclosure */}
              <div className="p-4 rounded-lg space-y-3" style={{ backgroundColor: colors.background.tertiary, border: `1px solid ${colors.ui.border}` }}>
                <h4 style={{ color: colors.text.primary }} className="font-semibold">{t('marketplace.fees.title')}</h4>
                <div className="space-y-2 text-sm">
                  <p style={{ color: colors.text.secondary }}>{t('marketplace.fees.description')}</p>
                  <p style={{ color: colors.text.secondary }}>• {t('marketplace.fees.minimumFee')}</p>
                  <p style={{ color: colors.text.secondary }}>• {t('marketplace.fees.splitFee')}</p>
                  <p style={{ color: colors.text.secondary }}>• {t('marketplace.fees.below60')}</p>
                  <div className="mt-2 p-2 rounded" style={{ backgroundColor: colors.background.primary }}>
                    <p style={{ color: colors.text.primary }} className="text-xs">{t('marketplace.fees.example')}</p>
                    <p style={{ color: colors.text.primary }} className="text-xs">{t('marketplace.fees.example2')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    id="acceptFees"
                    checked={feesAccepted}
                    onChange={(e) => setFeesAccepted(e.target.checked)}
                    className="mt-1"
                  />
                  <label htmlFor="acceptFees" style={{ color: colors.text.primary }} className="text-sm">
                    {t('marketplace.fees.acceptFees')}
                  </label>
                </div>
                {!feesAccepted && (
                  <p
                    className="text-xs"
                    style={{
                      color: colors.text.primary,
                      fontWeight: 600
                    }}
                  >
                    {t('marketplace.fees.mustAccept')}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.location.href = '/marketplace'}
                  style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                >
                  {t('marketplace.cancel')}
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !feesAccepted}
                  style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      {t('marketplace.publishing')}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {mounted ? <Save className="w-4 h-4" /> : null}
                      {t('marketplace.publishListing')}
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
