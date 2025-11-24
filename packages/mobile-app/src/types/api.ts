import { Poll } from './poll';

export interface ApiError {
  error: string;
}

export interface ApiSuccess<T> {
  data: T;
  message?: string;
}

export interface VotedPollsResponse {
  polls: Poll[];
}

export interface RemovePollResponse {
  message: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError; 