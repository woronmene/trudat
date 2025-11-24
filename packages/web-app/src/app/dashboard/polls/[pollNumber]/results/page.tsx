'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FiArrowLeft, FiShare2, FiDownload, FiClock } from 'react-icons/fi';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import MobileShareAnalytics from '@/components/MobileShareAnalytics';
import { useUserLevel } from '@/contexts/UserLevelContext';
import VoteHistory from '@/components/VoteHistory';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface PollOption {
  id: string;
  text: string;
  color: string;
  _count?: {
    votes: number;
  };
}

interface Poll {
  id: string;
  title: string;
  userPollNumber: string;
  status: string;
  options: PollOption[];
  _count?: {
    votes: number;
  };
}

export default function PollResultsPage({ params }: { params: Promise<{ pollNumber: string }> }) {
  const router = useRouter();
  const [pollNumber, setPollNumber] = useState<string>('');
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { userLevel } = useUserLevel();

  useEffect(() => {
    const loadParams = async () => {
      const { pollNumber: pn } = await params;
      setPollNumber(pn);
    };
    loadParams();
  }, [params]);

  useEffect(() => {
    if (pollNumber) {
    fetchPoll();
    }
  }, [pollNumber]);

  const fetchPoll = async () => {
    try {
      const response = await fetch(`/api/polls/${pollNumber}`);
      if (!response.ok) throw new Error('Failed to fetch poll');
      const data = await response.json();
      setPoll(data);
    } catch (err) {
      setError('Failed to load poll');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/polls/${poll?.userPollNumber}`);
      alert('Poll link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleDownloadResults = () => {
    if (!poll) return;

    const csvContent = [
      ['Option', 'Color', 'Votes', 'Percentage'],
      ...poll.options.map(option => {
        const voteCount = option._count?.votes || 0;
        const percentage = poll._count?.votes 
          ? ((voteCount / poll._count.votes) * 100).toFixed(1) 
          : '0';
        return [option.text, option.color, voteCount, `${percentage}%`];
      }),
      ['', '', 'Total Votes', poll._count?.votes || 0],
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `poll-results-${poll.userPollNumber}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error || !poll) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
            {error || 'Poll not found'}
          </div>
        </div>
      </div>
    );
  }

  const totalVotes = poll._count?.votes || 0;

  // Prepare chart data
  const chartData = {
    labels: poll.options.map(option => option.text),
    datasets: [
      {
        label: 'Votes',
        data: poll.options.map(option => option._count?.votes || 0),
        backgroundColor: poll.options.map(option => option.color),
        borderColor: poll.options.map(option => option.color),
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: 'Poll Results',
        color: 'white',
        font: {
          size: 16,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: 'white',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      x: {
        ticks: {
          color: 'white',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="min-h-screen bg-gradient-to-br from-[#8FAADC] to-[#6B8AC4] p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.back()}
                  className="p-2 text-white/70 hover:text-white transition-colors"
                >
                  <FiArrowLeft className="w-6 h-6" />
                </button>
                <h1 className="text-3xl font-bold text-white">{poll.title}</h1>
              </div>
              <div className="text-sm text-white/70">#{poll.userPollNumber}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-white/20 backdrop-blur-lg rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Results Chart</h2>
                  <Bar data={chartData} options={chartOptions} />
                </div>

              <div className="bg-white/20 backdrop-blur-lg rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Quick Stats</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-white/80">Total Votes:</span>
                    <span className="text-white font-semibold">{totalVotes}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/80">Options:</span>
                    <span className="text-white font-semibold">{poll.options.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/80">Status:</span>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      poll.status === 'live' ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'
                    }`}>
                      {poll.status}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleShare}
                    className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiShare2 className="w-4 h-4" />
                    Share Poll
                  </button>
                  <button
                    onClick={handleDownloadResults}
                    className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiDownload className="w-4 h-4" />
                    Download Results
                  </button>
                </div>
              </div>
              </div>

            <div className="bg-white/20 backdrop-blur-lg rounded-xl p-6">
                <h2 className="text-xl font-semibold text-white mb-4">Detailed Results</h2>
              <div className="space-y-3">
                {poll.options.map((option, index) => {
                    const voteCount = option._count?.votes || 0;
                    const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;

                    return (
                    <div key={option.id} className="flex items-center justify-between p-3 bg-white/10 rounded-lg">
                      <div className="flex items-center gap-3">
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: option.color }}
                            />
                        <span className="text-white font-medium">{option.text}</span>
                          </div>
                      <div className="text-right">
                        <div className="text-white font-semibold">{voteCount} votes</div>
                        <div className="text-white/70 text-sm">{percentage.toFixed(1)}%</div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {userLevel === 'gold' && (
              <div className="mt-8">
                <VoteHistory pollNumber={poll.userPollNumber} />
              </div>
            )}

            <MobileShareAnalytics pollNumber={poll.userPollNumber} />
          </div>
        </div>
      </div>
    </div>
  );
} 