import { Poll, PollStatus } from '@prisma/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow, format } from 'date-fns';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface PollSummaryProps {
  poll: Poll & {
    options: {
      id: string;
      text: string;
      votes: number;
    }[];
    user: {
      id: string;
      username: string;
    };
  };
}

export function PollSummary({ poll }: PollSummaryProps) {
  const totalVotes = poll.options.reduce((sum, option) => sum + option.votes, 0);
  const isEnded = poll.status === PollStatus.inactive;

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold">{poll.title}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Total votes: {totalVotes}</span>
              {isEnded && poll.endDate && (
                <div className="flex items-center gap-2">
                  <Badge variant="destructive" className="ml-2">
                    Poll Ended
                  </Badge>
                  <span className="text-xs">
                    (Results as of {format(new Date(poll.endDate), 'MMM d, yyyy')})
                  </span>
                </div>
              )}
            </div>
          </div>
          {poll.status !== PollStatus.archived && (
            <Link
              href={`/polls/${poll.secureHash}`}
              className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
            >
              View Full Poll
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {poll.options.map((option) => {
            const percentage = totalVotes > 0 
              ? Math.round((option.votes / totalVotes) * 100) 
              : 0;

            return (
              <div key={option.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>{option.text}</span>
                  <span className="text-muted-foreground">
                    {option.votes} votes ({percentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
} 