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
import { useParams } from 'next/navigation';
import { alertSuccess, alertError } from '@/lib/customAlert';

export default function EditListingPage() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const params = useParams();
  const listingId = params.id as string;
  
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [listing, setListing] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    listingType: 'direct_purchase',
    price: '',
    description: '',
    endDate: '',
  });

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await fetch(`/api/marketplace/listing/${listingId}`);
        if (response.ok) {
          const data = await response.json();
          setListing(data);
          setFormData({
            listingType: data.listingType,
            price: data.listingType === 'bidding' ? data.minimumBid?.toString() || '' : data.fixedPrice?.toString() || '',
            description: data.description || '',
            endDate: new Date(data.endDate).toISOString().slice(0, 16)
          });
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
      }
    };

    if (listingId) {
      fetchListing();
    }
  }, [listingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updateData = {
        listingType: formData.listingType,
        description: formData.description,
        endDate: new Date(formData.endDate).toISOString(),
        ...(formData.listingType === 'bidding' 
          ? { minimumBid: parseFloat(formData.price) }
          : { fixedPrice: parseFloat(formData.price) }
        )
      };

      const response = await fetch(`/api/marketplace/listing/${listingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alertSuccess(t('marketplace.listingUpdated'));
        window.location.href = `/marketplace/listing/${listingId}`;
      } else {
        alertError(data.error || t('marketplace.error'));
      }
    } catch (error) {
      console.error('Error updating listing:', error);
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

  // Prevent theme flash by not rendering until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-2xl mx-auto">
        {/* Back to Listing Link */}
        <div className="mb-6">
          <Link 
            href={`/marketplace/listing/${listingId}`}
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            {mounted && <ArrowLeft className="w-4 h-4 mr-2" />}
            {t('navigation.backToListing')}
          </Link>
        </div>

        <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <CardHeader>
            <CardTitle style={{ color: colors.text.primary }}>
              {t('marketplace.editListing')}
            </CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {t('marketplace.editListingDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Poll Info (Read-only) */}
              <div className="space-y-2">
                <Label style={{ color: colors.text.primary }}>
                  {t('marketplace.poll')}
                </Label>
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                  <p style={{ color: colors.text.primary }} className="font-medium">
                    {listing.poll?.title || 'Unknown Poll'}
                  </p>
                </div>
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
                  <SelectContent style={{ backgroundColor: colors.background.secondary }}>
                    <SelectItem value="direct_purchase">{t('marketplace.listingType.direct')}</SelectItem>
                    <SelectItem value="bidding">{t('marketplace.listingType.bidding')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Price */}
              <div className="space-y-2">
                <Label htmlFor="price" style={{ color: colors.text.primary }}>
                  {formData.listingType === 'bidding' ? t('marketplace.minimumBid') : t('marketplace.fixedPrice')}
                </Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => handleInputChange('price', e.target.value)}
                  style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                />
              </div>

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
                  min={new Date().toISOString().slice(0, 16)}
                  className="date-picker-visible"
                  data-theme={colors.theme || 'light'}
                  style={{ 
                    backgroundColor: colors.background.tertiary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.location.href = `/marketplace/listing/${listingId}`}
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
                  disabled={loading}
                  style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      {t('marketplace.updating')}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      {mounted && <Save className="w-4 h-4" />}
                      {t('marketplace.updateListing')}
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
