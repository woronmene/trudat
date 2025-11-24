import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useSession } from 'next-auth/react';
import { Emoticon } from '@/types/emoticon';

interface CommentItemProps {
  comment: {
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    userId: string;
    user: {
      id: string;
      username: string;
    };
    emoticons?: Emoticon[];
  };
  onReply: (commentId: string) => void;
  onEdit: (comment: any) => void;
  onDelete: (commentId: string) => void;
  onAddEmoticon: (commentId: string, emoticonId: string) => void;
  onRemoveEmoticon: (commentId: string, emoticonId: string) => void;
}

export const CommentItem: React.FC<CommentItemProps> = ({
  comment, 
  onReply, 
  onEdit, 
  onDelete,
  onAddEmoticon,
  onRemoveEmoticon,
}) => {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const handleEdit = () => {
    setIsEditing(true);
    setEditContent(comment.content);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(comment.content);
  };

  const handleSaveEdit = () => {
    onEdit({ ...comment, content: editContent });
    setIsEditing(false);
  };

  const handleEmoticonClick = (emoticonId: string) => {
    const hasEmoticon = comment.emoticons?.some(e => e.id === emoticonId);
    if (hasEmoticon) {
      onRemoveEmoticon(comment.id, emoticonId);
    } else {
      onAddEmoticon(comment.id, emoticonId);
    }
  };

  const renderEmoticons = () => {
    if (!comment.emoticons?.length) return null;

    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {comment.emoticons.map((emoticon) => (
          <button
            key={emoticon.id}
            onClick={() => handleEmoticonClick(emoticon.id)}
            className="inline-flex items-center space-x-1 px-2 py-1 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
          >
            <span className="text-sm">{emoticon.name}</span>
            <span className="text-xs text-gray-400">({emoticon.count})</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="flex space-x-3">
      <div className="flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
          {comment.user.username.charAt(0).toUpperCase()}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-white">{comment.user.username}</span>
        <span className="text-xs text-gray-400">
          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
        </span>
      </div>
        {isEditing ? (
          <div className="mt-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
            <div className="mt-2 flex space-x-2">
          <button 
                onClick={handleSaveEdit}
                className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
                Save
          </button>
          <button 
                onClick={handleCancelEdit}
                className="px-3 py-1 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
                Cancel
          </button>
            </div>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-gray-300">{comment.content}</p>
            {renderEmoticons()}
          </>
        )}
        <div className="mt-2 flex items-center space-x-4">
          {session && (
            <button
              onClick={() => onReply(comment.id)}
              className="text-sm text-gray-400 hover:text-white focus:outline-none"
            >
              Reply
            </button>
          )}
          {session?.user?.id === comment.userId && !isEditing && (
            <>
              <button
                onClick={handleEdit}
                className="text-sm text-gray-400 hover:text-white focus:outline-none"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(comment.id)}
                className="text-sm text-red-400 hover:text-red-300 focus:outline-none"
              >
                Delete
              </button>
            </>
          )}
        </div>
        </div>
    </div>
  );
}; 