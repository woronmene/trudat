import { z } from 'zod';

// MongoDB ObjectId validation regex
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

// Validation for comment ID (accept any non-empty string)
export const isValidObjectId = (id: string): boolean => {
  return typeof id === 'string' && id.length > 0;
};

// Convert string to ObjectId, returns null if invalid
export const toObjectId = (id: string): Types.ObjectId | null => {
  return isValidObjectId(id) ? new Types.ObjectId(id) : null;
};

// Base comment content validation
export const commentContentSchema = z.string()
  .min(1, 'Comment cannot be empty')
  .max(1000, 'Comment cannot exceed 1000 characters')
  .transform(str => str.replace(/\r\n/g, '\n').trim());

// Schema for first-level comments
export const firstLevelCommentSchema = z.object({
  content: commentContentSchema,
  // parentId must not be present for first-level comments
});

// Schema for replies
export const replySchema = z.object({
  content: commentContentSchema,
  // parentId is handled from URL, not in body
});

// Error messages
export const ERROR_MESSAGES = {
  INVALID_POLL_ID: 'Invalid poll identifier',
  INVALID_COMMENT_ID: 'Invalid comment identifier',
  POLL_NOT_FOUND: 'Poll not found or not active',
  COMMENT_NOT_FOUND: 'Parent comment not found',
  UNAUTHORIZED: 'You must be logged in to comment',
  SERVER_ERROR: 'An unexpected error occurred',
} as const; 