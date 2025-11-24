'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Comment } from '@/types/comment';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface CommentSectionProps {
  pollNumber: string;
  comments: Comment[];
  onCommentAdded: (comment: Comment) => void;
  onCommentUpdated?: (comment: Comment) => void;
  onCommentDeleted?: (commentId: string) => void;
}

export function CommentSection({
  pollNumber,
  comments: initialComments,
  onCommentAdded,
  onCommentUpdated,
  onCommentDeleted,
}: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const fetchComments = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(`/api/polls/${pollNumber}/comments`);
        if (!response.ok) {
          const errorData = await response.json();
          console.error('API Error:', errorData);
          throw new Error(errorData.error || 'Failed to fetch comments');
        }
        const data = await response.json();
        setComments(data.comments || []);
      } catch (err) {
        console.error('Error fetching comments:', err);
        setError(err instanceof Error ? err.message : 'An error occurred while fetching comments');
        toast({
          title: 'Error',
          description: 'Failed to load comments',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchComments();
  }, [pollNumber]);

  const handleCommentAdded = (newComment: Comment) => {
    setComments((prevComments) => {
      if (newComment.parentId) {
        // If it's a reply, find the parent comment and add the reply
        return prevComments.map((comment) => {
          if (comment.id === newComment.parentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), newComment],
            };
          }
          return comment;
        });
      }
      // If it's a top-level comment, add it to the beginning
      return [newComment, ...prevComments];
    });
    onCommentAdded(newComment);
  };

  const handleCommentUpdated = (updatedComment: Comment) => {
    setComments((prevComments) =>
      prevComments.map((comment) => {
        if (comment.id === updatedComment.id) {
          return updatedComment;
        }
        if (comment.replies) {
          return {
            ...comment,
            replies: comment.replies.map((reply) =>
              reply.id === updatedComment.id ? updatedComment : reply
            ),
          };
        }
        return comment;
      })
    );
    onCommentUpdated?.(updatedComment);
  };

  const handleCommentDeleted = (commentId: string) => {
    setComments((prevComments) =>
      prevComments.filter((comment) => {
        if (comment.id === commentId) {
          return false;
        }
        if (comment.replies) {
          comment.replies = comment.replies.filter(
            (reply) => reply.id !== commentId
          );
        }
        return true;
      })
    );
    onCommentDeleted?.(commentId);
  };

  // Helper to normalize IDs to strings
  function normalizeId(id: any): string | null {
    if (!id) return null;
    if (typeof id === 'string') return id;
    if (typeof id === 'object' && id.$oid) return id.$oid;
    if (typeof id === 'object' && id.toString) return id.toString();
    return String(id);
  }

  // Helper to build a nested comment tree from a flat array
  function buildCommentTree(flatComments: Comment[]): Comment[] {
    // Normalize IDs and parentIds
    const normalized = flatComments.map(comment => ({
      ...comment,
      id: normalizeId(comment.id),
      parentId: normalizeId(comment.parentId),
    }));
    const idToComment: Record<string, Comment & { replies: Comment[] }> = {};
    const roots: (Comment & { replies: Comment[] })[] = [];
    // Sort comments by creation date (newest first)
    const sortedComments = [...normalized].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    // Initialize map with empty replies arrays
    sortedComments.forEach(comment => {
      idToComment[comment.id] = { ...comment, replies: [] };
    });
    // Build tree structure
    sortedComments.forEach(comment => {
      const commentWithReplies = idToComment[comment.id];
      if (comment.parentId && idToComment[comment.parentId]) {
        idToComment[comment.parentId].replies.push(commentWithReplies);
      } else {
        roots.push(commentWithReplies);
      }
    });
    return roots;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) throw new Error('Failed to post comment');

      const comment = await response.json();
      setComments((prevComments: Comment[]) => [comment, ...prevComments]);
      setNewComment('');
      toast({
        title: 'Success',
        description: 'Comment posted successfully',
      });
    } catch (error) {
      console.error('Error posting comment:', error);
      toast({
        title: 'Error',
        description: 'Failed to post comment',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 bg-gray-700 rounded animate-pulse" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comments</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="min-h-[100px]"
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Posting...' : 'Post Comment'}
          </Button>
        </form>

        <div className="mt-6 space-y-4">
          {comments.length === 0 ? (
            <p className="text-gray-400 text-center py-4">No comments yet. Be the first to comment!</p>
          ) : (
            buildCommentTree(comments).map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                pollNumber={pollNumber}
                onCommentAdded={handleCommentAdded}
                onCommentUpdated={handleCommentUpdated}
                onCommentDeleted={handleCommentDeleted}
              />
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default CommentSection; 