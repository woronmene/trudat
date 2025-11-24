import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import Link from "next/link";
import { Poll } from "@prisma/client";
import { IconContext } from "react-icons";
import { FiBarChart2, FiUsers, FiMessageSquare, FiTrendingUp } from "react-icons/fi";
import { TitleTaglineSequence } from "./TitleTaglineSequence";

interface HomePageProps {
  initialHomepageContent?: {
    tagline: string;
    subtitle: string;
    language: string;
  } | null;
}

interface HomepageContent {
  title: string;
  tagline: string;
  heroDescription: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
}

interface PollWithStats extends Omit<Poll, 'imageUrl'> {
  imageUrl: string | null;
  secureHash?: string;
  _count?: {
    votes: number;
    comments: number;
  };
}

export default function HomePage({ initialHomepageContent }: HomePageProps) {
  const [polls, setPolls] = useState<PollWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [homepageContent, setHomepageContent] = useState<HomepageContent | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch polls
        const pollsResponse = await api.get<{ polls: PollWithStats[] }>("/api/public/polls?page=1");
        if (pollsResponse.error) {
          console.error('Error fetching polls:', pollsResponse.error);
        } else if (pollsResponse.data?.polls) {
          setPolls(pollsResponse.data.polls);
        }

        // Fetch homepage content from public API
        const settingsResponse = await api.get<{ homepageContent: HomepageContent }>("/api/public/settings");
        if (settingsResponse.error) {
          console.error('Error fetching settings:', settingsResponse.error);
        } else if (settingsResponse.data?.homepageContent) {
          setHomepageContent(settingsResponse.data.homepageContent);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <IconContext.Provider value={{ className: "w-full h-full" }}>
      <div className="min-h-screen">
        {/* Hero Section */}
        <div className="relative bg-gradient-to-r from-[#2C5282] to-[#4299E1] text-white pt-24">
          <div className="absolute inset-0 bg-gradient-to-r from-[#2C5282] to-[#4299E1]"></div>
          <div className="relative container mx-auto px-4 py-16">
            <div className="max-w-3xl mx-auto">
              <TitleTaglineSequence initialContent={initialHomepageContent} />
              <div className="text-center mt-8">
                <Link
                  href={homepageContent?.ctaLink || '/signup'}
                  className="inline-block bg-white text-[#2C5282] px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  {homepageContent?.ctaText || 'Get Started'}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <div className="w-10 h-10 mx-auto mb-3 text-[#4299E1]">
                  <FiBarChart2 />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">Real-time Analytics</h3>
                <p className="text-sm text-gray-400">Get instant insights from your polls and surveys</p>
              </div>
              <div className="text-center p-4">
                <div className="w-10 h-10 mx-auto mb-3 text-[#4299E1]">
                  <FiUsers />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">Community Driven</h3>
                <p className="text-sm text-gray-400">Engage with a vibrant community of users</p>
              </div>
              <div className="text-center p-4">
                <div className="w-10 h-10 mx-auto mb-3 text-[#4299E1]">
                  <FiMessageSquare />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">Rich Discussions</h3>
                <p className="text-sm text-gray-400">Foster meaningful conversations around your polls</p>
              </div>
              <div className="text-center p-4">
                <div className="w-10 h-10 mx-auto mb-3 text-[#4299E1]">
                  <FiTrendingUp />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-white">Trending Topics</h3>
                <p className="text-sm text-gray-400">Stay updated with the latest trending polls</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trending Polls Section */}
        <div className="py-8">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-6 text-white">Trending Polls</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {polls.map((poll) => (
                <Link href={`/polls/${poll.secureHash}`} key={poll.id}>
                  <div className="p-3">
                    <h3 className="text-base font-semibold mb-1 truncate text-white">{poll.title}</h3>
                    {poll.description && (
                      <p className="text-sm text-gray-400 mb-2 line-clamp-2">{poll.description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center space-x-2">
                        {/* Quality Score Stars */}
                        {typeof poll.qualityScore === 'number' && poll.qualityScore > 0 && (
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <svg
                                key={star}
                                className="w-3 h-3"
                                style={{
                                  fill: star <= Math.round(poll.qualityScore || 0) ? '#fff' : 'none',
                                  stroke: '#fff',
                                  strokeWidth: 1.5,
                                  opacity: 0.5,
                                }}
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 00.95.69h4.175c.969 0 1.371 1.24.588 1.81l-3.38 2.455a1 1 0 00-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.38-2.454a1 1 0 00-1.175 0l-3.38 2.454c-.784.57-1.838-.196-1.54-1.118l1.287-3.966a1 1 0 00-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.175a1 1 0 00.95-.69l1.286-3.967z" />
                              </svg>
                            ))}
                          </div>
                        )}
                        <span className="flex items-center">
                          <div className="mr-1">
                            <FiUsers />
                          </div>
                          {poll.voteCount}
                        </span>
                        <span className="flex items-center">
                          <div className="mr-1">
                            <FiMessageSquare />
                          </div>
                          {poll.commentCount}
                        </span>
                      </div>
                      {poll.user && !poll.isAnonymous && (
                      <span className="px-2 py-0.5 bg-[#4299E1] text-white rounded-full text-xs">
                          {poll.user.username}
                      </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </IconContext.Provider>
  );
} 