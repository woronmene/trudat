export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  Poll: { id: string };
  PollDetail: { pollNumber: string };
  PollAnalytics: { pollNumber: string };
  CreatePoll: undefined;
  Profile: undefined;
  Notifications: undefined;
  Search: undefined;
  HeatMap: undefined;
  VoteHistory: undefined;
  VotedPolls: undefined;
  ManagePolls: undefined;
  Marketplace: undefined;
  SubscriptionManagement: undefined;
  SubscriptionCompare: undefined;
  Testimonials: undefined;
  Legal: undefined;
  Contact: undefined;
  Forum: undefined;
  ForumList: undefined;
  Scanner: undefined;
  // Add more screens as needed
  [key: string]: undefined | { [key: string]: any };
};