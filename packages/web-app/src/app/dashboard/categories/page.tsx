'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

export default function CategoriesPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    category1: '',
    category2: '',
    category3: ''
  });
  const [categoriesCreated, setCategoriesCreated] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Filter out empty categories
      const categories = Object.values(formData).filter(cat => cat.trim());
      
      if (categories.length === 0) {
        throw new Error('Please select at least one category');
      }

      if (categories.length > 3) {
        throw new Error('You can only select up to 3 categories');
      }

      // Try to create each category
      const categoryPromises = categories.map(async (categoryName) => {
        try {
          const response = await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: categoryName }),
          });

          if (!response.ok) {
            // If category already exists, that's fine - we'll suppress the error
            return null;
          }

          return await response.json();
        } catch (error) {
          // Suppress errors for existing categories
          return null;
        }
      });

      await Promise.all(categoryPromises);
      setCategoriesCreated(true);
    } catch (err) {
      console.error('Error processing categories:', err);
      setError(err instanceof Error ? err.message : 'Failed to process categories');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToProfile = () => {
    // Store the categories in localStorage for the profile page
    const categories = Object.values(formData).filter(cat => cat.trim());
    localStorage.setItem('selectedCategories', JSON.stringify(categories));
    router.push('/dashboard/profile');
  };

  return (
    <div className="container max-w-2xl py-8">
      <Card>
        <CardHeader>
          <CardTitle>Select Your Categories</CardTitle>
          <CardDescription>
            Choose up to 3 categories that interest you. These will help us personalize your experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            <div className="space-y-4">
              {[1, 2, 3].map((num) => (
                <div key={num} className="space-y-2">
                  <Label htmlFor={`category${num}`}>{t(`dashboard.categories.category${num}`)}</Label>
                  <Input
                    id={`category${num}`}
                    name={`category${num}`}
                    value={formData[`category${num}` as keyof typeof formData]}
                    onChange={handleInputChange}
                    placeholder={`Enter category ${num}`}
                    disabled={isLoading || categoriesCreated}
                  />
                </div>
              ))}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-end space-x-4">
              {!categoriesCreated ? (
                <Button
                  onClick={handleSave}
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : 'Save Categories'}
                </Button>
              ) : (
                <Button
                  onClick={handleBackToProfile}
                  variant="default"
                >
                  Back to Profile Update
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 