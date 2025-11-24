'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  BookOpen, 
  Shield, 
  Settings, 
  MessageCircle, 
  Phone,
  Mail,
  ExternalLink,
  Vote,
  UserPlus
} from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';

interface HelpSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string>('getting-started');
  const { t, isInitialized } = useTranslation();
  const { colors } = useTheme();

  const HelpIcon = ({ className, color }: { className?: string; color?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color || 'currentColor'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />
      <line x1="12" y1="17" x2="12" y2="17" />
    </svg>
  );

  const helpSections: HelpSection[] = [
    {
      id: 'getting-started',
      title: t('help.getting_started') || 'Getting Started',
      icon: <UserPlus className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.create_account')}</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.signup_step1')}</li>
              <li>{t('help.signup_step2')}</li>
              <li>{t('help.signup_step3')}</li>
              <li>{t('help.signup_step4')}</li>
            </ol>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.quick_start')}</h3>
            <div className="space-y-2 text-sm" style={{ color: colors.text.secondary }}>
              <p><strong style={{ color: colors.text.primary }}>{t('help.web_app')}:</strong> {t('help.web_app_desc')}</p>
              <p><strong style={{ color: colors.text.primary }}>{t('help.mobile_app')}:</strong> {t('help.mobile_app_desc')}</p>
              <p><strong style={{ color: colors.text.primary }}>{t('help.first_steps')}:</strong> {t('help.first_steps_desc')}</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'creating-polls',
      title: t('help.creating_polls'),
      icon: <BookOpen className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.poll_basics')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.poll_options')}</li>
              <li>{t('help.poll_title')}</li>
              <li>{t('help.poll_description')}</li>
              <li>{t('help.poll_anonymous')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.geographical_filter')}</h3>
            <div className="space-y-2 text-sm" style={{ color: colors.text.secondary }}>
              <p>{t('help.geo_filter_desc')}</p>
              <p><strong style={{ color: colors.text.primary }}>{t('help.important')}:</strong> {t('help.filter_chart_note')}</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.poll_settings')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.poll_duration')}</li>
              <li>{t('help.poll_categories')}</li>
              <li>{t('help.poll_preview')}</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'voting',
      title: t('help.voting'),
      icon: <Vote className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.voting_rules')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.vote_once')}</li>
              <li>{t('help.previous_votes')}</li>
              <li>{t('help.gps_required')}</li>
              <li>{t('help.demographics_optional')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.vote_process')}</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.vote_step1')}</li>
              <li>{t('help.vote_step2')}</li>
              <li>{t('help.vote_step3')}</li>
              <li>{t('help.vote_step4')}</li>
            </ol>
          </div>
        </div>
      )
    },
    {
      id: 'account-management',
      title: t('help.account_management'),
      icon: <Settings className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.profile_settings')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.update_profile')}</li>
              <li>{t('help.manage_notifications')}</li>
              <li>{t('help.privacy_settings')}</li>
              <li>{t('help.language_preference')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.security')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.change_password')}</li>
              <li>{t('help.verify_email')}</li>
              <li>{t('help.verify_phone')}</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'privacy-security',
      title: t('help.privacy_security'),
      icon: <Shield className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.data_protection')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.data_encryption')}</li>
              <li>{t('help.location_data')}</li>
              <li>{t('help.anonymous_voting')}</li>
              <li>{t('help.data_retention')}</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.safety_tips')}</h3>
            <ul className="list-disc list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.strong_password')}</li>
              <li>{t('help.report_issues')}</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'support',
      title: t('help.support'),
      icon: <MessageCircle className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.contact_us')}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <Mail className="w-4 h-4" style={{ color: colors.brand.primary }} />
                <div>
                  <span className="font-medium" style={{ color: colors.text.primary }}>{t('help.email_support')}:</span>
                  <span className="ml-2" style={{ color: colors.text.secondary }}>support@trudat.ai</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-sm">
                <ExternalLink className="w-4 h-4" style={{ color: colors.brand.primary }} />
                <div>
                  <span className="font-medium" style={{ color: colors.text.primary }}>{t('help.help_center')}:</span>
                  <span className="ml-2" style={{ color: colors.text.secondary }}>trudat.ai/help</span>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2" style={{ color: colors.text.primary }}>{t('help.getting_help_fast')}</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm" style={{ color: colors.text.secondary }}>
              <li>{t('help.check_help_first')}</li>
              <li>{t('help.search_topics')}</li>
              <li>{t('help.email_detailed')}</li>
              <li>{t('help.include_screenshots')}</li>
            </ol>
          </div>
        </div>
      )
    }
  ];

  const filteredSections = helpSections.filter(section =>
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
  };

  // Prevent hydration mismatches by showing consistent state until initialized
  if (!isInitialized) {
    return (
      <div className="page-container py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <HelpIcon className="w-8 h-8" color={colors.brand.primary} />
              <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>Help Center</h1>
            </div>
            <p className="max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
              Get help with using TruDat platform. Find answers to common questions and learn how to make the most of our polling platform.
            </p>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <HelpIcon className="w-8 h-8" color={colors.brand.primary} />
            <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>{t('help.title') || 'Help Center'}</h1>
          </div>
          <p className="max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('help.subtitle') || 'Get help with using TruDat platform. Find answers to common questions and learn how to make the most of our polling platform.'}
          </p>
        </div>

        {/* Back to Dashboard */}
        <div className="mb-6 text-left">
          <Link
            href="/dashboard"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            ← {t('navigation.backToDashboard')}
          </Link>
        </div>

        <div className="rounded-lg shadow-lg overflow-hidden" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
          <div className="flex">
            {/* Sidebar */}
            <div className="w-1/3" style={{ borderRight: `1px solid ${colors.ui.border}`, backgroundColor: colors.background.tertiary }}>
              <div className="p-4">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.text.secondary }} />
                  <Input
                    placeholder={t('help.search_placeholder') || 'Search help topics...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    style={{ backgroundColor: colors.background.primary, borderColor: colors.ui.border, color: colors.text.primary }}
                  />
                </div>

                <div className="space-y-2">
                  {filteredSections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => handleSectionClick(section.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors`}
                      style={{
                        backgroundColor: activeSection === section.id ? colors.brand.primary : colors.background.secondary,
                        color: activeSection === section.id ? colors.text.inverse : colors.text.secondary,
                        borderColor: activeSection === section.id ? colors.brand.primary : colors.ui.border
                      }}
                    >
                      <div className="flex items-center space-x-3">
                        {section.icon}
                        <span className="font-medium">{section.title}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="w-2/3 p-6">
              {helpSections
                .filter(section => section.id === activeSection)
                .map(section => (
                  <div key={section.id}>
                    <div className="flex items-center space-x-2 mb-6">
                      {section.icon}
                      <h2 className="text-2xl font-semibold" style={{ color: colors.text.primary }}>{section.title}</h2>
                    </div>
                    <div className="space-y-4" style={{ color: colors.text.secondary }}>
                      {section.content}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}