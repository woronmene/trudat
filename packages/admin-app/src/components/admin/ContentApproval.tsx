import React, { useState, useEffect, useReducer } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Switch,
  FormControlLabel,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Select,
  FormControl,
  InputLabel,
  Badge,
  DialogContentText,
  Checkbox,
  Stack,
} from '@mui/material';
import { TabPanel, TabContext, TabList } from '@mui/lab';
import { format } from 'date-fns';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';
import CloseIcon from '@mui/icons-material/Close';
import CommentIcon from '@mui/icons-material/Comment';
import HistoryIcon from '@mui/icons-material/History';
import DownloadIcon from '@mui/icons-material/Download';
import PersonIcon from '@mui/icons-material/Person';
import PollIcon from '@mui/icons-material/Poll';
import CampaignIcon from '@mui/icons-material/Campaign';
import { Parser } from 'json2csv';
import type { ElementType } from 'react';
import { toast } from 'react-hot-toast';
import { withErrorHandling, AppError } from '../../lib/error-handling';

interface ContentApprovalProps {
  onError?: (error: string) => void;
}

interface Content {
  id: string;
  type: 'ad' | 'poll';
  title: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    level: string;
    createdAt: string;
    history?: UserHistory[];
  };
  advertisement?: {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    targetUrl: string;
    budget: number;
    startDate: string;
    endDate: string;
    impressions: number;
    clicks: number;
    spent: number;
    approvalStatus: 'pending' | 'approved' | 'rejected';
  };
  poll?: {
    id: string;
    title: string;
    description: string;
    options: {
      id: string;
      text: string;
      color: string;
      votes: number;
    }[];
    endDate?: string;
    totalVotes: number;
    totalComments: number;
    approvalStatus: 'pending' | 'approved' | 'rejected';
  };
  comments?: Comment[];
}

interface Comment {
  id: string;
  text: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

interface UserHistory {
  id: string;
  contentType: 'ad' | 'poll';
  title: string;
  status: string;
  createdAt: string;
}

interface ApprovalSettings {
  bypassAdApproval: boolean;
  bypassPollApproval: boolean;
}

interface FilterOptions {
  status: string;
  dateRange: string;
  search: string;
  userLevel: string;
  contentType: string;
  metrics: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  dateFrom?: string;
  dateTo?: string;
  minVotes?: number;
  minComments?: number;
  minImpressions?: number;
  minClicks?: number;
  minEngagementRate?: number;
  maxEngagementRate?: number;
  minBudget?: number;
  maxBudget?: number;
  contentAge?: string;
  duration?: string;
  tags?: string[];
  performanceThreshold?: string;
  userActivity?: string;
  contentQuality?: string;
}

interface ContentState {
  activeTab: number;
  content: Content[];
  loading: boolean;
  settings: ApprovalSettings;
  page: number;
  totalPages: number;
  previewOpen: boolean;
  selectedContent: Content | null;
  filterOpen: boolean;
  filters: FilterOptions;
  previewTab: string;
  comments: Comment[];
  userHistory: UserHistory[];
  exportDialogOpen: boolean;
  exportFormat: string;
  exportDateRange: string;
  selectedItems: string[];
  adminNotes: string;
  bulkActionDialogOpen: boolean;
  bulkAction: 'approved' | 'rejected';
}

type ContentAction =
  | { type: 'SET_ACTIVE_TAB'; payload: number }
  | { type: 'SET_CONTENT'; payload: Content[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SETTINGS'; payload: ApprovalSettings }
  | { type: 'SET_PAGE'; payload: number }
  | { type: 'SET_TOTAL_PAGES'; payload: number }
  | { type: 'SET_PREVIEW_OPEN'; payload: boolean }
  | { type: 'SET_SELECTED_CONTENT'; payload: Content | null }
  | { type: 'SET_FILTER_OPEN'; payload: boolean }
  | { type: 'SET_FILTERS'; payload: FilterOptions }
  | { type: 'SET_PREVIEW_TAB'; payload: string }
  | { type: 'SET_COMMENTS'; payload: Comment[] }
  | { type: 'SET_USER_HISTORY'; payload: UserHistory[] }
  | { type: 'SET_EXPORT_DIALOG_OPEN'; payload: boolean }
  | { type: 'SET_EXPORT_FORMAT'; payload: string }
  | { type: 'SET_EXPORT_DATE_RANGE'; payload: string }
  | { type: 'SET_SELECTED_ITEMS'; payload: string[] }
  | { type: 'SET_ADMIN_NOTES'; payload: string }
  | { type: 'SET_BULK_ACTION_DIALOG_OPEN'; payload: boolean }
  | { type: 'SET_BULK_ACTION'; payload: 'approved' | 'rejected' };

const initialState: ContentState = {
  activeTab: 0,
  content: [],
  loading: true,
  settings: {
    bypassAdApproval: true,
    bypassPollApproval: true,
  },
  page: 1,
  totalPages: 1,
  previewOpen: false,
  selectedContent: null,
  filterOpen: false,
  filters: {
    status: 'all',
    dateRange: 'all',
    search: '',
    userLevel: 'all',
    contentType: 'all',
    metrics: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    dateFrom: '',
    dateTo: '',
    minVotes: 0,
    minComments: 0,
    minImpressions: 0,
    minClicks: 0,
    minEngagementRate: 0,
    maxEngagementRate: 100,
    minBudget: 0,
    maxBudget: 1000000,
    contentAge: 'all',
    duration: 'all',
    tags: [],
    performanceThreshold: 'all',
    userActivity: 'all',
    contentQuality: 'all'
  },
  previewTab: 'details',
  comments: [],
  userHistory: [],
  exportDialogOpen: false,
  exportFormat: 'csv',
  exportDateRange: 'all',
  selectedItems: [],
  adminNotes: '',
  bulkActionDialogOpen: false,
  bulkAction: 'approved'
};

function contentReducer(state: ContentState, action: ContentAction): ContentState {
  switch (action.type) {
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    case 'SET_CONTENT':
      return { ...state, content: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_SETTINGS':
      return { ...state, settings: action.payload };
    case 'SET_PAGE':
      return { ...state, page: action.payload };
    case 'SET_TOTAL_PAGES':
      return { ...state, totalPages: action.payload };
    case 'SET_PREVIEW_OPEN':
      return { ...state, previewOpen: action.payload };
    case 'SET_SELECTED_CONTENT':
      return { ...state, selectedContent: action.payload };
    case 'SET_FILTER_OPEN':
      return { ...state, filterOpen: action.payload };
    case 'SET_FILTERS':
      return { ...state, filters: action.payload };
    case 'SET_PREVIEW_TAB':
      return { ...state, previewTab: action.payload };
    case 'SET_COMMENTS':
      return { ...state, comments: action.payload };
    case 'SET_USER_HISTORY':
      return { ...state, userHistory: action.payload };
    case 'SET_EXPORT_DIALOG_OPEN':
      return { ...state, exportDialogOpen: action.payload };
    case 'SET_EXPORT_FORMAT':
      return { ...state, exportFormat: action.payload };
    case 'SET_EXPORT_DATE_RANGE':
      return { ...state, exportDateRange: action.payload };
    case 'SET_SELECTED_ITEMS':
      return { ...state, selectedItems: action.payload };
    case 'SET_ADMIN_NOTES':
      return { ...state, adminNotes: action.payload };
    case 'SET_BULK_ACTION_DIALOG_OPEN':
      return { ...state, bulkActionDialogOpen: action.payload };
    case 'SET_BULK_ACTION':
      return { ...state, bulkAction: action.payload };
    default:
      return state;
  }
}

export default function ContentApproval({ onError }: ContentApprovalProps) {
  const [state, dispatch] = useReducer(contentReducer, initialState);

  useEffect(() => {
    fetchContent();
    fetchSettings();
  }, [state.activeTab, state.page, state.filters]);

  const fetchContent = async () => {
    await withErrorHandling(async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const contentType = state.activeTab === 0 ? 'ad' : 'poll';
      const queryParams = new URLSearchParams({
        contentType,
        page: state.page.toString(),
        ...(state.filters.status !== 'all' && { status: state.filters.status }),
        ...(state.filters.dateRange !== 'all' && { dateRange: state.filters.dateRange }),
        ...(state.filters.search && { search: state.filters.search }),
        ...(state.filters.userLevel !== 'all' && { userLevel: state.filters.userLevel }),
        ...(state.filters.metrics !== 'all' && { metrics: state.filters.metrics }),
      });

      const response = await fetch(`/api/content/pending?${queryParams}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new AppError(data.error || 'Failed to fetch content', undefined, response.status);
      }

      dispatch({ type: 'SET_CONTENT', payload: data.content });
      dispatch({ type: 'SET_TOTAL_PAGES', payload: data.pagination.pages });
    }, 'fetchContent');
  };

  const fetchSettings = async () => {
    await withErrorHandling(async () => {
      const response = await fetch('/api/content/settings');
      const data = await response.json();
      
      if (!response.ok) {
        throw new AppError(data.error || 'Failed to fetch settings', undefined, response.status);
      }

      dispatch({ type: 'SET_SETTINGS', payload: data });
    }, 'fetchSettings');
  };

  const fetchComments = async (contentId: string, contentType: 'ad' | 'poll') => {
    try {
      const response = await fetch(`/api/admin/content-comments?contentId=${contentId}&contentType=${contentType}`);
      const data = await response.json();
      
      if (response.ok) {
        dispatch({ type: 'SET_COMMENTS', payload: data.comments });
      } else {
        onError?.(data.error || 'Failed to fetch comments');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      onError?.(errorMessage);
      toast.error(errorMessage);
    }
  };

  const fetchUserHistory = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/user-history?userId=${userId}`);
      const data = await response.json();
      
      if (response.ok) {
        dispatch({ type: 'SET_USER_HISTORY', payload: data.history });
      } else {
        onError?.(data.error || 'Failed to fetch user history');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      onError?.(errorMessage);
      toast.error(errorMessage);
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      dispatch({ type: 'SET_SELECTED_ITEMS', payload: state.content.map(item => item.id) });
    } else {
      dispatch({ type: 'SET_SELECTED_ITEMS', payload: [] });
    }
  };

  const handleSelectItem = (id: string) => {
    dispatch({ type: 'SET_SELECTED_ITEMS', payload: state.selectedItems.includes(id) ? state.selectedItems.filter(item => item !== id) : [...state.selectedItems, id] });
  };

  const handleBulkAction = async () => {
    await withErrorHandling(async () => {
      const promises = state.selectedItems.map(id => {
        const item = state.content.find(c => c.id === id);
        if (!item) return Promise.resolve();
        
        return fetch('/api/content/approve', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contentType: item.type,
            contentId: item.type === 'ad' ? item.advertisement?.id : item.poll?.id,
            action: state.bulkAction,
            adminNotes: state.adminNotes,
          }),
        });
      });

      await Promise.all(promises);
      dispatch({ type: 'SET_SELECTED_ITEMS', payload: [] });
      dispatch({ type: 'SET_ADMIN_NOTES', payload: '' });
      dispatch({ type: 'SET_BULK_ACTION_DIALOG_OPEN', payload: false });
      await fetchContent();
    }, 'handleBulkAction');
  };

  const handleApproval = async (contentId: string, contentType: 'ad' | 'poll', action: 'approved' | 'rejected') => {
    await withErrorHandling(async () => {
      const response = await fetch('/api/content/approve', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType, contentId, action, adminNotes: state.adminNotes }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new AppError(data.error || 'Failed to update approval status', undefined, response.status);
      }

      dispatch({ type: 'SET_ADMIN_NOTES', payload: '' });
      await fetchContent();
    }, 'handleApproval');
  };

  const handleBypassChange = async (type: 'ad' | 'poll', checked: boolean) => {
    await withErrorHandling(async () => {
      const response = await fetch('/api/content/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bypassAdApproval: type === 'ad' ? checked : state.settings.bypassAdApproval,
          bypassPollApproval: type === 'poll' ? checked : state.settings.bypassPollApproval,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new AppError(data.error || 'Failed to update bypass settings', undefined, response.status);
      }

      dispatch({ type: 'SET_SETTINGS', payload: {
        ...state.settings,
        [type === 'ad' ? 'bypassAdApproval' : 'bypassPollApproval']: checked,
      }});
    }, 'handleBypassChange');
  };

  const handlePreviewOpen = (content: Content) => {
    dispatch({ type: 'SET_SELECTED_CONTENT', payload: content });
    dispatch({ type: 'SET_PREVIEW_OPEN', payload: true });
    dispatch({ type: 'SET_PREVIEW_TAB', payload: 'details' });
    
    // Fetch comments and user history when preview opens
    if (content.type === 'ad' && content.advertisement) {
      fetchComments(content.advertisement.id, 'ad');
    } else if (content.type === 'poll' && content.poll) {
      fetchComments(content.poll.id, 'poll');
    }
    
    fetchUserHistory(content.user.id);
  };

  const handlePreviewClose = () => {
    dispatch({ type: 'SET_PREVIEW_OPEN', payload: false });
    dispatch({ type: 'SET_SELECTED_CONTENT', payload: null });
  };

  const handleFilterChange = (field: keyof FilterOptions, value: any) => {
    dispatch({ type: 'SET_FILTERS', payload: { ...state.filters, [field]: value } });
    dispatch({ type: 'SET_PAGE', payload: 1 }); // Reset to first page when filters change
  };

  const handleExport = () => {
    try {
      const fields = [
        { label: 'Type', value: 'type' },
        { label: 'Title', value: 'title' },
        { label: 'Status', value: 'approvalStatus' },
        { label: 'Created At', value: 'createdAt' },
        { label: 'Created By', value: 'user.name' },
        { label: 'User Email', value: 'user.email' },
        { label: 'User Level', value: 'user.level' },
      ];

      const data = state.content.map(item => ({
        ...item,
        createdAt: format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm:ss'),
      }));

      const parser = new Parser({ fields });
      const csv = parser.parse(data);

      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `content_approval_${format(new Date(), 'yyyy-MM-dd')}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
      onError?.(errorMessage);
      toast.error(errorMessage);
    }
  };

  const renderUserStats = () => (
    <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
      <Typography variant="subtitle1" gutterBottom>
        User Information
      </Typography>
      <Grid container spacing={2} component="div">
        <Grid size={{ xs: 12, sm: 6 }} component="div">
          <Typography variant="body2" color="text.secondary">
            Name: {state.selectedContent?.user.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Email: {state.selectedContent?.user.email}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Level: {state.selectedContent?.user.level}
          </Typography>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }} component="div">
          <Typography variant="body2" color="text.secondary">
            Member Since: {state.selectedContent?.user.createdAt && format(new Date(state.selectedContent.user.createdAt), 'PP')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Content Created: {state.selectedContent?.createdAt && format(new Date(state.selectedContent.createdAt), 'PP')}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );

  const renderContentPreview = () => {
    if (!state.selectedContent) return null;

    if (state.selectedContent.type === 'ad' && state.selectedContent.advertisement) {
      return (
        <Box>
          <Typography variant="h6" gutterBottom>
            {state.selectedContent.advertisement.title}
          </Typography>
          <Card sx={{ mb: 2 }}>
            <CardMedia
              component="img"
              height="200"
              image={state.selectedContent.advertisement.imageUrl}
              alt={state.selectedContent.advertisement.title}
            />
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Target URL: {state.selectedContent.advertisement.targetUrl || 'None'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Budget: ${state.selectedContent.advertisement.budget}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Duration: {format(new Date(state.selectedContent.advertisement.startDate), 'PP')} - {format(new Date(state.selectedContent.advertisement.endDate), 'PP')}
              </Typography>
            </CardContent>
          </Card>

          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="subtitle1" gutterBottom>
              Ad Performance Metrics
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Impressions: {state.selectedContent.advertisement.impressions}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Clicks: {state.selectedContent.advertisement.clicks}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Spent: ${state.selectedContent.advertisement.spent}
                </Typography>
              </Grid>
            </Grid>
          </Box>

          {renderUserStats()}
        </Box>
      );
    } else if (state.selectedContent.type === 'poll' && state.selectedContent.poll) {
      return (
        <Box>
          <Typography variant="h6" gutterBottom>
            {state.selectedContent.poll.title}
          </Typography>
          {state.selectedContent.poll.description && (
            <Typography variant="body1" paragraph>
              {state.selectedContent.poll.description}
            </Typography>
          )}
          
          <Box sx={{ mt: 2, mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Poll Options
            </Typography>
            <Grid container spacing={1}>
              {state.selectedContent.poll.options.map(option => (
                <Grid size={{ xs: 12 }} key={option.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Chip 
                      label={option.text} 
                      sx={{ 
                        backgroundColor: option.color,
                        color: 'white',
                        minWidth: '120px',
                        '&:hover': {
                          backgroundColor: option.color,
                          opacity: 0.8,
                        },
                      }} 
                    />
                    <Typography variant="body2" sx={{ ml: 2 }}>
                      {option.votes} votes ({state.selectedContent?.poll?.totalVotes ? ((option.votes / state.selectedContent.poll.totalVotes) * 100).toFixed(1) : '0'}%)
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="subtitle1" gutterBottom>
              Poll Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Votes: {state.selectedContent.poll.totalVotes}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Total Comments: {state.selectedContent.poll.totalComments}
                </Typography>
              </Grid>
              {state.selectedContent.poll.endDate && (
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Typography variant="body2" color="text.secondary">
                    End Date: {format(new Date(state.selectedContent.poll.endDate), 'PP')}
                  </Typography>
                </Grid>
              )}
            </Grid>
          </Box>

          {renderUserStats()}
        </Box>
      );
    }
    return null;
  };

  const renderComments = () => {
    if (!state.selectedContent?.comments?.length) {
      return (
        <Typography variant="body2" color="text.secondary">
          No comments yet
        </Typography>
      );
    }

    return (
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Comments
        </Typography>
        {state.selectedContent.comments.map((comment) => (
          <Box key={comment.id} sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {comment.user.name} - {format(new Date(comment.createdAt), 'PP')}
            </Typography>
            <Typography variant="body1">{comment.text}</Typography>
          </Box>
        ))}
      </Box>
    );
  };

  const renderUserHistory = () => {
    if (!state.selectedContent?.user?.history?.length) {
      return (
        <Typography variant="body2" color="text.secondary">
          No previous content
        </Typography>
      );
    }

    return (
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          User History
        </Typography>
        {state.selectedContent.user.history.map((item) => (
          <Box key={item.id} sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {item.contentType} - {format(new Date(item.createdAt), 'PP')}    
            </Typography>
            <Typography variant="body1">{item.title}</Typography>
            <Typography variant="body2" color="text.secondary">
              Status: {item.status}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  const renderFilterDialog = () => (
    <Dialog
      open={state.filterOpen}
      onClose={() => dispatch({ type: 'SET_FILTER_OPEN', payload: false })}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        Filter Content
        <IconButton
          aria-label="close"
          onClick={() => dispatch({ type: 'SET_FILTER_OPEN', payload: false })}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Status"
              value={state.filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Content Type"
              value={state.filters.contentType}
              onChange={(e) => handleFilterChange('contentType', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="ad">Advertisements</MenuItem>
              <MenuItem value="poll">Polls</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="User Level"
              value={state.filters.userLevel}
              onChange={(e) => handleFilterChange('userLevel', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Levels</MenuItem>
              <MenuItem value="AP1">AP1</MenuItem>
              <MenuItem value="AP2">AP2</MenuItem>
              <MenuItem value="AP3">AP3</MenuItem>
              <MenuItem value="AP4">AP4</MenuItem>
              <MenuItem value="AP5">AP5</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Content Age"
              value={state.filters.contentAge}
              onChange={(e) => handleFilterChange('contentAge', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Time</MenuItem>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="week">Last 7 Days</MenuItem>
              <MenuItem value="month">Last 30 Days</MenuItem>
              <MenuItem value="quarter">Last 90 Days</MenuItem>
              <MenuItem value="year">Last Year</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Performance Threshold"
              value={state.filters.performanceThreshold}
              onChange={(e) => handleFilterChange('performanceThreshold', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Performance</MenuItem>
              <MenuItem value="high">High Performing</MenuItem>
              <MenuItem value="medium">Medium Performing</MenuItem>
              <MenuItem value="low">Low Performing</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="User Activity"
              value={state.filters.userActivity}
              onChange={(e) => handleFilterChange('userActivity', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Users</MenuItem>
              <MenuItem value="active">Active Users</MenuItem>
              <MenuItem value="new">New Users</MenuItem>
              <MenuItem value="inactive">Inactive Users</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Content Quality"
              value={state.filters.contentQuality}
              onChange={(e) => handleFilterChange('contentQuality', e.target.value)}
              fullWidth
            >
              <MenuItem value="all">All Quality</MenuItem>
              <MenuItem value="high">High Quality</MenuItem>
              <MenuItem value="medium">Medium Quality</MenuItem>
              <MenuItem value="low">Low Quality</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="number"
              label="Min Engagement Rate (%)"
              value={state.filters.minEngagementRate}
              onChange={(e) => handleFilterChange('minEngagementRate', parseFloat(e.target.value))}
              fullWidth
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              type="number"
              label="Max Engagement Rate (%)"
              value={state.filters.maxEngagementRate}
              onChange={(e) => handleFilterChange('maxEngagementRate', parseFloat(e.target.value))}
              fullWidth
            />
          </Grid>
          {state.activeTab === 0 && (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Min Budget ($)"
                  value={state.filters.minBudget}
                  onChange={(e) => handleFilterChange('minBudget', parseFloat(e.target.value))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Max Budget ($)"
                  value={state.filters.maxBudget}
                  onChange={(e) => handleFilterChange('maxBudget', parseFloat(e.target.value))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Min Impressions"
                  value={state.filters.minImpressions}
                  onChange={(e) => handleFilterChange('minImpressions', parseInt(e.target.value))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Min Clicks"
                  value={state.filters.minClicks}
                  onChange={(e) => handleFilterChange('minClicks', parseInt(e.target.value))}
                  fullWidth
                />
              </Grid>
            </>
          )}
          {state.activeTab === 1 && (
            <>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Min Votes"
                  value={state.filters.minVotes}
                  onChange={(e) => handleFilterChange('minVotes', parseInt(e.target.value))}
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  type="number"
                  label="Min Comments"
                  value={state.filters.minComments}
                  onChange={(e) => handleFilterChange('minComments', parseInt(e.target.value))}
                  fullWidth
                />
              </Grid>
            </>
          )}
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Search"
              value={state.filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search by title, description, or user name"
              fullWidth
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => dispatch({ type: 'SET_FILTER_OPEN', payload: false })}>Cancel</Button>
        <Button onClick={() => {
          dispatch({ type: 'SET_FILTER_OPEN', payload: false });
          fetchContent();
        }} variant="contained" color="primary">
          Apply Filters
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={state.activeTab} onChange={(_, newValue) => dispatch({ type: 'SET_ACTIVE_TAB', payload: newValue })}>
          <Tab label="Advertisements" />
          <Tab label="Polls" />
        </Tabs>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Approval Bypass Settings
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={state.settings.bypassAdApproval}
              onChange={(e) => handleBypassChange('ad', e.target.checked)}
            />
          }
          label="Bypass Ad Approval"
        />
        <FormControlLabel
          control={
            <Switch
              checked={state.settings.bypassPollApproval}
              onChange={(e) => handleBypassChange('poll', e.target.checked)}
            />
          }
          label="Bypass Poll Approval"
        />
      </Box>

      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          {state.activeTab === 0 ? 'Advertisements' : 'Polls'} Pending Approval
        </Typography>
        <Box>
          <Button
            startIcon={<FilterListIcon />}
            variant="outlined"
            onClick={() => dispatch({ type: 'SET_FILTER_OPEN', payload: true })}
            sx={{ mr: 1 }}
          >
            Filters
          </Button>
          <Button
            startIcon={<DownloadIcon />}
            variant="outlined"
            onClick={handleExport}
          >
            Export
          </Button>
        </Box>
      </Box>

      {state.loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      ) : state.content.length === 0 ? (
        <Alert severity="info">No content pending approval</Alert>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={state.selectedItems.length === state.content.length}
                    indeterminate={state.selectedItems.length > 0 && state.selectedItems.length < state.content.length}
                    onChange={handleSelectAll}
                  />
                </TableCell>
                <TableCell>Title</TableCell>
                <TableCell>Created By</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {state.content.map((item) => (
                <TableRow key={item.id}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={state.selectedItems.includes(item.id)}
                      onChange={() => handleSelectItem(item.id)}
                    />
                  </TableCell>
                  <TableCell>
                    {state.activeTab === 0 ? item.advertisement?.title : item.poll?.title}
                  </TableCell>
                  <TableCell>
                    {item.user.name} ({item.user.email})
                  </TableCell>
                  <TableCell>
                    {format(new Date(item.createdAt), 'PPp')}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={state.activeTab === 0
                        ? item.advertisement?.approvalStatus
                        : item.poll?.approvalStatus} 
                      color={
                        state.activeTab === 0
                          ? item.advertisement?.approvalStatus === 'approved'
                            ? 'success'
                            : item.advertisement?.approvalStatus === 'rejected'
                              ? 'error'
                              : 'warning'
                          : item.poll?.approvalStatus === 'approved'
                            ? 'success'
                            : item.poll?.approvalStatus === 'rejected'
                              ? 'error'
                              : 'warning'
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <Tooltip title="Preview">
                      <IconButton 
                        size="small" 
                        onClick={() => handlePreviewOpen(item)}
                        sx={{ mr: 1 }}
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                    <Button
                      variant="contained"
                      color="success"
                      size="small"
                      onClick={() =>
                        handleApproval(
                          state.activeTab === 0 ? item.advertisement!.id : item.poll!.id,
                          state.activeTab === 0 ? 'ad' : 'poll',
                          'approved'
                        )
                      }
                      sx={{ mr: 1 }}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      size="small"
                      onClick={() =>
                        handleApproval(
                          state.activeTab === 0 ? item.advertisement!.id : item.poll!.id,
                          state.activeTab === 0 ? 'ad' : 'poll',
                          'rejected'
                        )
                      }
                    >
                      Reject
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {state.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <Button
            disabled={state.page === 1}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: state.page - 1 })}
            sx={{ mr: 1 }}
          >
            Previous
          </Button>
          <Typography sx={{ mx: 2, alignSelf: 'center' }}>
            Page {state.page} of {state.totalPages}
          </Typography>
          <Button
            disabled={state.page === state.totalPages}
            onClick={() => dispatch({ type: 'SET_PAGE', payload: state.page + 1 })}
            sx={{ ml: 1 }}
          >
            Next
          </Button>
        </Box>
      )}

      {/* Content Preview Dialog */}
      <Dialog
        open={state.previewOpen}
        onClose={handlePreviewClose}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Content Preview
          <IconButton
            aria-label="close"
            onClick={handlePreviewClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TabContext value={state.previewTab}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <TabList onChange={(_, newValue) => dispatch({ type: 'SET_PREVIEW_TAB', payload: newValue })}>
                <Tab label="Details" value="details" />
                <Tab label="Comments" value="comments" />
                <Tab label="User History" value="history" />
              </TabList>
            </Box>
            <TabPanel value="details">
              {renderContentPreview()}
            </TabPanel>
            <TabPanel value="comments">
              {renderComments()}
            </TabPanel>
            <TabPanel value="history">
              {renderUserHistory()}
            </TabPanel>
          </TabContext>
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePreviewClose}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Filter Dialog */}
      {renderFilterDialog()}

      {/* Bulk Action Dialog */}
      <Dialog
        open={state.bulkActionDialogOpen}
        onClose={() => dispatch({ type: 'SET_BULK_ACTION_DIALOG_OPEN', payload: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Bulk Action
          <IconButton
            aria-label="close"
            onClick={() => dispatch({ type: 'SET_BULK_ACTION_DIALOG_OPEN', payload: false })}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Action</InputLabel>
              <Select
                value={state.bulkAction}
                label="Action"
                onChange={(e) => dispatch({ type: 'SET_BULK_ACTION', payload: e.target.value as 'approved' | 'rejected' })}
              >
                <MenuItem value="approved">Approve</MenuItem>
                <MenuItem value="rejected">Reject</MenuItem>
              </Select>
            </FormControl>
            
            <TextField
              label="Admin Notes"
              value={state.adminNotes}
              onChange={(e) => dispatch({ type: 'SET_ADMIN_NOTES', payload: e.target.value })}
              multiline
              rows={4}
              fullWidth
              placeholder="Add notes about your decision..."
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => dispatch({ type: 'SET_BULK_ACTION_DIALOG_OPEN', payload: false })}>Cancel</Button>
          <Button 
            onClick={handleBulkAction} 
            variant="contained"
            color={state.bulkAction === 'approved' ? 'success' : 'error'}
          >
            {state.bulkAction === 'approved' ? 'Approve' : 'Reject'} Selected Items
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Action Button */}
      {state.selectedItems.length > 0 && (
        <Box sx={{ position: 'fixed', bottom: 16, right: 16 }}>
          <Button
            variant="contained"
            onClick={() => dispatch({ type: 'SET_BULK_ACTION_DIALOG_OPEN', payload: true })}
            startIcon={<Badge badgeContent={state.selectedItems.length} color="error">
              <HistoryIcon />
            </Badge>}
          >
            Bulk Action
          </Button>
        </Box>
      )}
    </Box>
  );
} 
