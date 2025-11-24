import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Store, 
  TrendingUp, 
  Users, 
  MapPin, 
  Clock, 
  Shield,
  DollarSign,
  BarChart3
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function MarketplaceComingSoon() {
  const { colors } = useTheme();
  return (
    <div className="container mx-auto px-4 py-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Store className="h-16 w-16" style={{ color: colors.brand.primary }} />
          </div>
          <h1 className="text-4xl font-bold mb-4" style={{ color: colors.text.primary }}>
            Marketplace Coming Soon
          </h1>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            Marketplace allows you to transfer your polls to other users anonymously, 
            either by bidding or by direct purchase.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Left Column - Benefits */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  Why Users Want Your Polls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <BarChart3 className="h-5 w-5 mt-0.5" style={{ color: colors.brand.primary }} />
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>Existing Data & Insights</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      They want to start a similar poll but you already have the stats they require. 
                      This saves the buyer significant time and effort.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 mt-0.5" style={{ color: colors.status.error }} />
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>Location Advantage</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      Your poll has already gathered votes in the buyer's location of interest, 
                      providing immediate geographic insights.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 mt-0.5" style={{ color: colors.brand.accent }} />
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>Demographic Data</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      Access to existing demographic information and user engagement patterns 
                      that would take months to build from scratch.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" style={{ color: colors.status.success }} />
                  Monetize Your Success
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  Turn your successful polls into revenue streams. The marketplace provides a 
                  fair 50/50 split with transparent transaction terms.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Anonymous Transactions</Badge>
                  <Badge variant="secondary">Secure Payments</Badge>
                  <Badge variant="secondary">72-Hour Protection</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - How It Works */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" style={{ color: colors.brand.primary }} />
                  How It Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>List Your Poll</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      Choose between bidding or direct purchase. Set your terms and payment details.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>Anonymous Bidding</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      Buyers place bids anonymously. All usernames are hidden throughout the process.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: colors.text.primary }}>Secure Transfer</h4>
                    <p className="text-sm" style={{ color: colors.text.secondary }}>
                      Upon successful payment, poll ownership transfers automatically with 72-hour protection.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" style={{ color: colors.status.warning }} />
                  Coming Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm" style={{ color: colors.text.secondary }}>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.status.success }}></div>
                    True power button detection for emergency features
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.status.success }}></div>
                    Emergency contact SMS and WhatsApp notifications
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.status.success }}></div>
                    Advanced poll analytics and valuation tools
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.status.success }}></div>
                    Bulk poll trading and portfolio management
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.status.success }}></div>
                    Mobile app marketplace integration
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center">
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardContent className="pt-6">
              <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                Be the First to Know
              </h3>
              <p className="mb-6" style={{ color: colors.text.secondary }}>
                Get notified when the Marketplace launches and start monetizing your polls.
              </p>
              <Button size="lg" style={{ backgroundColor: colors.brand.primary }}>
                <Store className="h-4 w-4 mr-2" />
                Join Waitlist
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
} 