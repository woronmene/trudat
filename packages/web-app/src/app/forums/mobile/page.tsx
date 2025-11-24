import Link from 'next/link';
import { FiMessageSquare, FiUsers, FiTrendingUp, FiClock, FiArrowRight } from 'react-icons/fi';

export default function MobileDiscussionPage() {
  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white">
      <div className="px-4 py-6">
        {/* Header */}
        <div className="text-center mb-8">
          <FiMessageSquare className="w-16 h-16 text-blue-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-3">Discussion Forums</h1>
          <p className="text-gray-400 text-base">
            Where polls evolve into lasting community discussions.
          </p>
        </div>

        {/* How It Works */}
        <div className="bg-[#2A2A2A] rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 text-center">How It Works</h2>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="bg-[#1A1A1A] rounded-full w-12 h-12 flex items-center justify-center mr-4 flex-shrink-0">
                <FiUsers className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1">1. Poll Engagement</h3>
                <p className="text-gray-400 text-sm">
                  Polls start with comments. When they reach 1,000+ comments, they qualify for forum creation.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-[#1A1A1A] rounded-full w-12 h-12 flex items-center justify-center mr-4 flex-shrink-0">
                <FiTrendingUp className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1">2. Automatic Creation</h3>
                <p className="text-gray-400 text-sm">
                  When the threshold is met, a dedicated discussion forum is automatically created.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="bg-[#1A1A1A] rounded-full w-12 h-12 flex items-center justify-center mr-4 flex-shrink-0">
                <FiClock className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1">3. Continued Discussion</h3>
                <p className="text-gray-400 text-sm">
                  Even after polls end, the forum continues as an independent community space.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="bg-[#2A2A2A] rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Forum Features</h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <FiMessageSquare className="w-4 h-4 text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-white text-sm">Comment Migration</p>
                <p className="text-xs text-gray-400">All existing comments are preserved and moved to the forum</p>
              </div>
            </div>
            <div className="flex items-start">
              <FiUsers className="w-4 h-4 text-green-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-white text-sm">Community Continuity</p>
                <p className="text-xs text-gray-400">Discussions continue independently of poll status</p>
              </div>
            </div>
            <div className="flex items-start">
              <FiTrendingUp className="w-4 h-4 text-purple-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-white text-sm">Enhanced Organization</p>
                <p className="text-xs text-gray-400">Better structure and tools for ongoing discussions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Access Info */}
        <div className="bg-[#2A2A2A] rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Accessing Forums</h3>
          <div className="space-y-3">
            <div className="bg-[#1A1A1A] rounded-lg p-3">
              <h4 className="font-medium text-white text-sm mb-1">From Poll Pages</h4>
              <p className="text-xs text-gray-400 mb-2">
                Visit any poll page and look for the "Discussion Forum" section.
              </p>
              <Link 
                href="/polls"
                className="inline-flex items-center text-blue-400 hover:text-blue-300 text-xs"
              >
                Browse Polls <FiArrowRight className="w-3 h-3 ml-1" />
              </Link>
            </div>
            
            <div className="bg-[#1A1A1A] rounded-lg p-3">
              <h4 className="font-medium text-white text-sm mb-1">Direct Access</h4>
              <p className="text-xs text-gray-400">
                Add "/forums" to any poll URL to access its forum directly.
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-center">
          <h2 className="text-xl font-bold mb-3">Ready to Join?</h2>
          <p className="text-blue-100 text-sm mb-4">
            Find a poll that interests you and start contributing to the conversation!
          </p>
          <div className="space-y-3">
            <Link
              href="/polls"
              className="block bg-white text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Browse Polls
            </Link>
            <Link
              href="/forums"
              className="block bg-transparent border-2 border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-blue-600 transition-colors"
            >
              View Active Forums
            </Link>
          </div>
        </div>

        {/* Quick FAQ */}
        <div className="mt-6 bg-[#2A2A2A] rounded-lg p-6">
          <h2 className="text-lg font-bold mb-4 text-center">Quick FAQ</h2>
          
          <div className="space-y-4 text-sm">
            <div>
              <h3 className="font-semibold text-white mb-1">What happens to my comments?</h3>
              <p className="text-gray-400 text-xs">
                All existing comments are automatically migrated to the new forum and preserved.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-1">Can I still comment on the original poll?</h3>
              <p className="text-gray-400 text-xs">
                Once a forum is created, original poll comments become read-only. New discussions continue in the forum.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold text-white mb-1">How do I know if a poll has a forum?</h3>
              <p className="text-gray-400 text-xs">
                Visit any poll page and look for the "Discussion Forum" section to see the current status.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 