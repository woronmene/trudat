interface PollOption {
  id: string;
  text: string;
  color: string;
  votes: number;
}

interface PollOptionsProps {
  options: PollOption[];
  totalVotes: number;
  onVoteClick: () => void;
  isAuthenticated?: boolean;
  userVotes?: { optionId: string; timestamp: string }[];
}

export default function PollOptions({ options, totalVotes, onVoteClick, isAuthenticated, userVotes }: PollOptionsProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        {options.map((option) => {
          const voteCount = option.votes || 0;
          const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
          const hasVoted = userVotes?.some(vote => vote.optionId === option.id);
          
          return (
            <button
              key={option.id}
              onClick={onVoteClick}
              className="w-full p-4 bg-white/10 hover:bg-white/15 rounded-lg transition-all transform hover:scale-[1.01] relative overflow-hidden group"
            >
              <div className="relative z-10 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-white">{option.text}</span>
                  {hasVoted && (
                    <span className="text-xs px-2 py-1 bg-[#8FAADC]/20 text-[#8FAADC] rounded-full">
                      Your Choice
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-300">{voteCount} votes</span>
                  <span className="text-sm text-gray-400">({percentage.toFixed(1)}%)</span>
                </div>
              </div>
              
              {/* Progress bar */}
              <div 
                className="absolute left-0 top-0 h-full transition-all duration-500 ease-out"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: option.color + '20'
                }}
              />

              {/* Hover effect */}
              <div 
                className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"
              />

              {!isAuthenticated && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 flex items-center justify-end pr-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm text-gray-300">Download App to vote</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {isAuthenticated && (
        <div className="text-sm text-gray-400 bg-white/5 p-4 rounded-lg">
          {userVotes && userVotes.length > 0 ? (
            <>
              <p>You have participated in this poll. You can change your vote anytime using the mobile app.</p>
              <p className="mt-2">Last voted: {new Date(userVotes[userVotes.length - 1].timestamp).toLocaleDateString()}</p>
            </>
          ) : (
            <p>Web voting is not available. Please use the mobile app to cast your vote.</p>
          )}
        </div>
      )}
    </div>
  );
} 