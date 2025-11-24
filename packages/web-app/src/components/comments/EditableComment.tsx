import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'react-hot-toast';
import { FiEdit2, FiCheck, FiX } from 'react-icons/fi';

interface EditableCommentProps {
  comment: {
    id: string;
    content: string;
    createdAt: string;
    userId: string;
    editedAt?: string;
  };
  onUpdate: (commentId: string, newContent: string) => void;
}

export default function EditableComment({ comment, onUpdate }: EditableCommentProps) {
  const { data: session } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [canEdit, setCanEdit] = useState(false);
  const [editTimeLimit, setEditTimeLimit] = useState(5);

  useEffect(() => {
    // Fetch the edit time limit setting
    const fetchEditTimeLimit = async () => {
      try {
        const response = await fetch('/api/settings/comment-edit-time');
        if (response.ok) {
          const data = await response.json();
          setEditTimeLimit(data.editTimeLimit);
        }
      } catch (error) {
        console.error('Error fetching edit time limit:', error);
      }
    };

    fetchEditTimeLimit();
  }, []);

  useEffect(() => {
    // Check if comment is within edit time limit
    const checkEditability = () => {
      if (!session?.user || comment.userId !== session.user.id) {
        setCanEdit(false);
        return;
      }

      const timeSinceCreation = (Date.now() - new Date(comment.createdAt).getTime()) / (1000 * 60);
      setCanEdit(timeSinceCreation <= editTimeLimit);
    };

    checkEditability();
    const interval = setInterval(checkEditability, 1000); // Check every second

    return () => clearInterval(interval);
  }, [comment.createdAt, comment.userId, session?.user, editTimeLimit]);

  // Add keyboard shortcut handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isEditing) {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
          e.preventDefault();
          handleSave();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          handleCancel();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isEditing, editedContent]);

  const handleEdit = () => {
    setIsEditing(true);
    setEditedContent(comment.content);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedContent(comment.content);
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/comments/${comment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editedContent })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update comment');
      }

      onUpdate(comment.id, editedContent);
      setIsEditing(false);
      toast.success('Comment updated successfully');
    } catch (error) {
      console.error('Error updating comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update comment');
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows={3}
        />
        <div className="flex justify-end space-x-2">
          <button
            onClick={handleCancel}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
          >
            <FiX className="inline mr-1" /> Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            <FiCheck className="inline mr-1" /> Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group relative">
      <div className="prose max-w-none">
        {comment.content}
        {comment.editedAt && (
          <span className="text-xs text-gray-500 ml-2">(edited)</span>
        )}
      </div>
      {canEdit && (
        <button
          onClick={handleEdit}
          className="absolute top-0 right-0 p-2 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <FiEdit2 />
        </button>
      )}
    </div>
  );
} 