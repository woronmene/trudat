'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  HelpCircle, 
  Search, 
  X, 
  BookOpen, 
  Shield, 
  Settings, 
  MessageCircle, 
  Phone,
  Mail,
  ExternalLink
} from 'lucide-react';

interface HelpSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export function HelpCenter({ 
  isOpen, 
  onClose 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const helpSections: HelpSection[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: <BookOpen className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Create Your Account</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Click "Sign Up" and enter your email</li>
              <li>Choose a username and password</li>
              <li>Verify your email address</li>
              <li>Add your phone number for mobile voting</li>
            </ol>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Quick Start Guide</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Web App:</strong> Create polls, view results, manage your account</p>
              <p><strong>Mobile App:</strong> Vote on polls (requires GPS location)</p>
              <p><strong>First Steps:</strong> Browse existing polls or create your own</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'creating-polls',
      title: 'Creating Polls',
      icon: <MessageCircle className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">How to Create a Poll</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Click "Create Poll" from the main menu</li>
              <li>Write a clear, descriptive title (5-200 characters)</li>
              <li>Add a description to provide context (optional)</li>
              <li>Choose 2-10 poll options</li>
              <li>Select a category for your poll</li>
              <li>Set poll end date (optional)</li>
              <li>Choose if you want to remain anonymous</li>
              <li>Click "Create Poll" to publish</li>
            </ol>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Poll Best Practices</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Use clear, simple language</li>
              <li>Provide balanced options</li>
              <li>Add context in the description</li>
              <li>Choose the right category</li>
              <li>Set an end date for time-sensitive polls</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'voting',
      title: 'Voting on Polls',
      icon: <Phone className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Voting Requirements</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Web App:</strong> You can view polls and results, but cannot vote</p>
              <p><strong>Mobile App:</strong> Download the TruDat mobile app to vote</p>
              <p><strong>Requirements:</strong> Verified email and phone number</p>
              <p><strong>Location:</strong> GPS location required for vote validation</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">How to Vote</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Open the TruDat mobile app</li>
              <li>Browse or search for polls</li>
              <li>Read the poll question and options carefully</li>
              <li>Select your preferred option</li>
              <li>Allow location access when prompted</li>
              <li>Confirm your vote</li>
              <li>View updated results</li>
            </ol>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Voting Rules</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>One vote per poll per user (unless multiple votes enabled)</li>
              <li>You can change your vote if poll settings allow</li>
              <li>GPS location is required for vote validation</li>
              <li>Demographic information is optional</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'account-management',
      title: 'Account Management',
      icon: <Settings className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Profile Settings</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Username:</strong> Your display name on the platform</p>
              <p><strong>Email:</strong> Primary contact and login method</p>
              <p><strong>Phone:</strong> Required for mobile voting</p>
              <p><strong>Language:</strong> Choose from 14 supported languages</p>
              <p><strong>Timezone:</strong> Set your local time</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Privacy Controls</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Control who can see your profile</li>
              <li>Manage email notifications</li>
              <li>Set SMS notification preferences</li>
              <li>Choose data sharing options</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Security Settings</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Change your password regularly</li>
              <li>Enable two-factor authentication</li>
              <li>Review login history</li>
              <li>Manage active sessions</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'privacy-security',
      title: 'Privacy & Security',
      icon: <Shield className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Your Privacy</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Anonymous Polls:</strong> Creator identity is protected</p>
              <p><strong>Vote Privacy:</strong> Individual votes are not publicly linked</p>
              <p><strong>Data Control:</strong> You control what information you share</p>
              <p><strong>Location Data:</strong> GPS used only for vote validation</p>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Data Protection</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>All data is encrypted and secure</li>
              <li>GDPR compliant data protection</li>
              <li>Clear data retention policies</li>
              <li>You can request data deletion</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Account Security</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Strong password requirements</li>
              <li>Two-factor authentication available</li>
              <li>Secure login sessions</li>
              <li>Automatic security monitoring</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'support',
      title: 'Support & Contact',
      icon: <Mail className="w-5 h-5" />,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg mb-2">Getting Help</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span><strong>Email Support:</strong> support@trudat.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageCircle className="w-4 h-4" />
                <span><strong>Live Chat:</strong> Available during business hours</span>
              </div>
              <div className="flex items-center space-x-2">
                <ExternalLink className="w-4 h-4" />
                <span><strong>Help Center:</strong> trudat.com/help</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Response Times</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li><strong>Urgent Issues:</strong> Within 24 hours</li>
              <li><strong>General Support:</strong> Within 48 hours</li>
              <li><strong>Feature Requests:</strong> Within 1 week</li>
              <li><strong>Bug Reports:</strong> Within 3 business days</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg mb-2">Before Contacting Support</h3>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Check this help center first</li>
              <li>Try refreshing the page</li>
              <li>Clear your browser cache</li>
              <li>Check your internet connection</li>
              <li>Provide specific error details</li>
            </ul>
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
    setActiveSection(activeSection === sectionId ? null : sectionId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold">Help Center</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex h-full">
          {/* Sidebar */}
          <div className="w-1/3 border-r p-4">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search help topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              {filteredSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => handleSectionClick(section.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    activeSection === section.id
                      ? 'bg-blue-50 border-blue-200'
                      : 'hover:bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {section.icon}
                    <span className="font-medium">{section.title}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="w-2/3 p-4 overflow-y-auto">
            {activeSection ? (
              <div className="space-y-4">
                {helpSections
                  .filter(section => section.id === activeSection)
                  .map(section => (
                    <div key={section.id}>
                      <div className="flex items-center space-x-2 mb-4">
                        {section.icon}
                        <h2 className="text-xl font-semibold">{section.title}</h2>
                      </div>
                      {section.content}
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <HelpCircle className="w-12 h-12 mx-auto mb-4" />
                <p>Select a topic from the left to get help</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
