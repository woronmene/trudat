import { formatDistanceToNow } from 'date-fns';
import { useTheme } from '@/contexts/ThemeContext';

interface Testimonial {
  id: string;
  username: string;
  text: string;
  originalText?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  userId?: string;
  aiAnalysis?: {
    sentiment: string;
    topics: string[];
    suggestions: string[];
  };
}

interface TestimonialCardProps {
  testimonial: Testimonial;
}

export default function TestimonialCard({ testimonial }: TestimonialCardProps) {
  const { username, text, aiAnalysis } = testimonial;
  const { colors } = useTheme();
  const MAX_TOPICS = 3;
  const MAX_TOPIC_LENGTH = 15; // Maximum characters per topic

  const truncateTopic = (topic: string) => {
    if (topic.length > MAX_TOPIC_LENGTH) {
      return topic.slice(0, MAX_TOPIC_LENGTH) + '...';
    }
    return topic;
  };

  return (
    <div className="rounded-lg p-3 sm:p-4 h-full flex flex-col" style={{ backgroundColor: colors.background.card }}>
      <div className="flex items-center gap-2 sm:gap-3 mb-2">
        <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.background.tertiary }}>
          <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style={{ color: colors.text.tertiary }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 className="text-xs sm:text-sm font-medium truncate" style={{ color: colors.text.primary }}>{username}</h3>
      </div>
      
      <p className="text-xs sm:text-sm mb-2 sm:mb-3 line-clamp-3" style={{ color: colors.text.secondary }}>{text}</p>
      
      {aiAnalysis && aiAnalysis.topics && aiAnalysis.topics.length > 0 && (
        <div className="mt-auto">
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {aiAnalysis.topics.slice(0, MAX_TOPICS).map((topic, index) => (
              <span
                key={index}
                className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium max-w-[120px] truncate"
                style={{ backgroundColor: colors.background.tertiary, color: colors.text.tertiary }}
                title={topic} // Show full text on hover
              >
                {truncateTopic(topic)}
              </span>
            ))}
            {aiAnalysis.topics.length > MAX_TOPICS && (
              <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium" style={{ backgroundColor: colors.background.tertiary, color: colors.text.tertiary }}>
                +{aiAnalysis.topics.length - MAX_TOPICS} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 