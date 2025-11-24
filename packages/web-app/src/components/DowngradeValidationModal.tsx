'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, AlertTriangle, Archive, CheckCircle } from 'lucide-react';

interface ActivePoll {
  id: string;
  title: string;
  userPollNumber: string;
  createdAt: Date;
  voteCount: number;
}

interface DowngradeValidation {
  canDowngrade: boolean;
  currentActivePolls: number;
  newTierLimit: number;
  excessPolls: number;
  activePolls: ActivePoll[];
  error?: string;
}

interface DowngradeValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  validation: DowngradeValidation;
  newTier: string;
  onConfirmDowngrade: (autoDeactivate: boolean) => void;
  isLoading?: boolean;
}

export default function DowngradeValidationModal({
  isOpen,
  onClose,
  validation,
  newTier,
  onConfirmDowngrade,
  isLoading = false
}: DowngradeValidationModalProps) {
  const [autoDeactivate, setAutoDeactivate] = useState(false);

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleConfirm = () => {
    onConfirmDowngrade(autoDeactivate);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Subscription Downgrade Validation
          </DialogTitle>
          <DialogDescription>
            Review your active polls before downgrading to {newTier.charAt(0).toUpperCase() + newTier.slice(1)} tier.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4">
          {/* Summary Alert */}
          <Alert className={validation.canDowngrade ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'}>
            <AlertTriangle className={`w-4 h-4 ${validation.canDowngrade ? 'text-green-600' : 'text-orange-600'}`} />
            <AlertDescription className={validation.canDowngrade ? 'text-green-800' : 'text-orange-800'}>
              {validation.canDowngrade ? (
                <>
                  <strong>Ready to downgrade!</strong> You have {validation.currentActivePolls} active polls, 
                  which is within the {newTier} tier limit of {validation.newTierLimit} polls.
                </>
              ) : validation.error?.includes('subscription period') ? (
                <>
                  <strong>Cannot downgrade yet.</strong> {validation.error}
                  {validation.daysUntilRenewal && (
                    <><br /><br />
                    <strong>Your subscription renews in {validation.daysUntilRenewal} days.</strong> 
                    You can downgrade within 7 days of your renewal date.
                    </>
                  )}
                </>
              ) : (
                <>
                  <strong>Cannot downgrade yet.</strong> You have {validation.currentActivePolls} active polls, 
                  but the {newTier} tier only allows {validation.newTierLimit} polls. 
                  You need to deactivate {validation.excessPolls} more polls.
                </>
              )}
            </AlertDescription>
          </Alert>

          {/* Poll Limits Summary */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{validation.currentActivePolls}</div>
              <div className="text-sm text-gray-600">Current Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{validation.newTierLimit}</div>
              <div className="text-sm text-gray-600">{newTier} Tier Limit</div>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold ${validation.excessPolls > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {validation.excessPolls}
              </div>
              <div className="text-sm text-gray-600">Excess Polls</div>
            </div>
          </div>

          {/* Active Polls List */}
          {validation.activePolls.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Active Polls ({validation.activePolls.length})
              </h3>
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {validation.activePolls.map((poll, index) => (
                  <div
                    key={poll.id}
                    className={`p-3 border rounded-lg ${
                      index < validation.excessPolls 
                        ? 'border-orange-200 bg-orange-50' 
                        : 'border-green-200 bg-green-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-sm">{poll.title}</h4>
                          {index < validation.excessPolls && (
                            <Badge variant="destructive" className="text-xs">
                              Will be deactivated
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDate(poll.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {poll.voteCount} votes
                          </span>
                          <span className="text-gray-500">#{poll.userPollNumber}</span>
                        </div>
                      </div>
                      {index < validation.excessPolls && (
                        <Archive className="w-4 h-4 text-orange-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Auto-deactivate Option */}
          {validation.excessPolls > 0 && (
            <div className="p-4 border border-orange-200 bg-orange-50 rounded-lg">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="auto-deactivate"
                  checked={autoDeactivate}
                  onChange={(e) => setAutoDeactivate(e.target.checked)}
                  className="mt-1"
                />
                <div>
                  <label htmlFor="auto-deactivate" className="font-medium text-orange-800">
                    Auto-deactivate excess polls
                  </label>
                  <p className="text-sm text-orange-700 mt-1">
                    Automatically deactivate the {validation.excessPolls} oldest polls to proceed with the downgrade. 
                    These polls will be archived but can be reactivated later if you upgrade again.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          {validation.canDowngrade ? (
            <Button onClick={handleConfirm} disabled={isLoading}>
              {isLoading ? 'Processing...' : 'Confirm Downgrade'}
            </Button>
          ) : (
            <Button 
              onClick={handleConfirm} 
              disabled={isLoading || !autoDeactivate}
              variant={autoDeactivate ? 'default' : 'outline'}
            >
              {isLoading ? 'Processing...' : `Downgrade & Deactivate ${validation.excessPolls} Polls`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
