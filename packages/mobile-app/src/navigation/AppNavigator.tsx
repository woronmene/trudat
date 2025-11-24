import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '@/contexts/MobileThemeContext';

// Import screens
import HomeScreen from '../screens/HomeScreen';
import PollScreen from '../screens/PollScreen';
import PollDetailScreen from '../screens/PollDetailScreen';
import ForumScreen from '../screens/ForumScreen';
import ForumPostScreen from '../screens/ForumPostScreen';
import ProfileScreen from '../screens/ProfileUpdateScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import PhoneVerificationScreen from '../screens/PhoneVerificationScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import SubscriptionCompareScreen from '@/screens/SubscriptionCompareScreen';
import PollAnalyticsScreen from '@/screens/PollAnalyticsScreen';
import SubscriptionManagementScreen from '@/screens/SubscriptionManagementScreen';
// FindMe removed
import ScannerScreen from '../screens/ScannerScreen';
import DashboardScreen from '../screens/DashboardScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import BidPollScreen from '../screens/BidPollScreen';
import LegalScreen from '../screens/LegalScreen';
import AboutUsScreen from '../screens/AboutUsScreen';

// New screens
import CreatePollScreen from '../screens/CreatePollScreen';
import EditPollScreen from '../screens/EditPollScreen';
import ManagePollsScreen from '../screens/ManagePollsScreen';
import VoteHistoryScreen from '../screens/VoteHistoryScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import AnalyticsDashboardScreen from '../screens/AnalyticsDashboardScreen';
import TestimonialsScreen from '../screens/TestimonialsScreen';
import CookieSettingsScreen from '../screens/CookieSettingsScreen';
import LanguageSettingsScreen from '../screens/LanguageSettingsScreen';
import ThemeLanguageTest from '../components/ThemeLanguageTest';
import AdvertiseScreen from '../screens/AdvertiseScreen';
import ContactScreen from '../screens/ContactScreen';

import { useSession } from '../hooks/useSession';

type RootStackParamList = {
  Home: undefined;
  Poll: { id: string };
  PollDetail: { pollNumber: string };
  ForumList: undefined;
  ForumPost: { id: string };
  PollForum: { pollNumber: string; pollTitle?: string };
  Profile: undefined;
  Settings: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  PhoneVerification: undefined;
  Bookmarks: undefined;
  SubscriptionCompare: undefined;
  PollAnalytics: { pollId: string };
  SubscriptionManagement: undefined;
  // FindMe removed
  Scanner: undefined;
  Dashboard: undefined;
  Marketplace: undefined;
  BidPoll: { listingId: string };
  Legal: undefined;
  AboutUs: undefined;
  Advertise: undefined;
  
  // New screens
  CreatePoll: undefined;
  EditPoll: { pollNumber: string };
  ManagePolls: undefined;
  VoteHistory: undefined;
  Notifications: undefined;
  AnalyticsDashboard: undefined;
  Testimonials: undefined;
  CookieSettings: undefined;
  LanguageSettings: undefined;
  ThemeLanguageTest: undefined;
  Contact: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function HomeStack() {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerTintColor: '#FFFFFF',
      }}
    >
      <Stack.Screen
        name="Advertise"
        component={AdvertiseScreen}
        options={{
          title: 'Advertise',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
        }}
      />
      <Stack.Screen
        name="Poll"
        component={PollScreen}
        options={{
          title: 'Poll Details',
        }}
      />
      <Stack.Screen
        name="PollForum"
        component={ForumPostScreen}
        options={{
          title: 'Forum',
        }}
      />
      <Stack.Screen
        name="PollAnalytics"
        component={PollAnalyticsScreen}
        options={{
          title: 'Poll Analytics',
        }}
      />
      <Stack.Screen
        name="SubscriptionCompare"
        component={SubscriptionCompareScreen}
        options={{
          title: 'Subscription Compare',
        }}
      />
      <Stack.Screen
        name="Bookmarks"
        component={BookmarksScreen}
        options={{
          title: 'Bookmarks',
        }}
      />
      {/** FindMe screens removed */}
      <Stack.Screen
        name="Scanner"
        component={ScannerScreen}
        options={{
          title: 'Scan QR Code',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PollDetail"
        component={PollDetailScreen}
        options={{
          title: 'Poll Details',
        }}
      />
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{
          title: 'Marketplace',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="BidPoll"
        component={BidPollScreen}
        options={{
          title: 'Place Bid',
          headerShown: false,
        }}
      />
      
      {/* New screens */}
      <Stack.Screen
        name="CreatePoll"
        component={CreatePollScreen}
        options={{
          title: 'Create Poll',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditPoll"
        component={EditPollScreen}
        options={{
          title: 'Edit Poll',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ManagePolls"
        component={ManagePollsScreen}
        options={{
          title: 'Manage Polls',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="VoteHistory"
        component={VoteHistoryScreen}
        options={{
          title: 'Vote History',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AnalyticsDashboard"
        component={AnalyticsDashboardScreen}
        options={{
          title: 'Analytics',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Testimonials"
        component={TestimonialsScreen}
        options={{
          title: 'Testimonials',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CookieSettings"
        component={CookieSettingsScreen}
        options={{
          title: 'Cookie Settings',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="LanguageSettings"
        component={LanguageSettingsScreen}
        options={{
          title: 'Language Settings',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ThemeLanguageTest"
        component={ThemeLanguageTest}
        options={{
          title: 'Theme & Language Test',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Contact"
        component={ContactScreen}
        options={{
          title: 'Contact',
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
}

function ForumStack() {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.primary },
        headerTintColor: '#FFFFFF',
      }}
    >
      <Stack.Screen
        name="Forums"
        component={ForumScreen}
        options={{
          title: 'Forums',
        }}
      />
      <Stack.Screen
        name="ForumPost"
        component={ForumPostScreen}
        options={{
          title: 'Forum',
        }}
      />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  const { colors } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { 
          backgroundColor: colors.background.primary,
          borderBottomWidth: 1,
          borderBottomColor: '#333333',
        },
        headerTintColor: '#FFFFFF',
      }}
    >
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Settings',
        }}
      />
      <Stack.Screen
        name="SubscriptionManagement"
        component={SubscriptionManagementScreen}
        options={{
          title: 'Subscription',
        }}
      />
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{
          title: 'Marketplace',
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="BidPoll"
        component={BidPollScreen}
        options={{
          title: 'Place Bid',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Legal"
        component={LegalScreen}
        options={{
          title: 'Legal Information',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AboutUs"
        component={AboutUsScreen}
        options={{
          title: 'About TruDat',
          headerShown: false,
        }}
      />
      
      {/* New screens */}
      <Stack.Screen
        name="CreatePoll"
        component={CreatePollScreen}
        options={{
          title: 'Create Poll',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="EditPoll"
        component={EditPollScreen}
        options={{
          title: 'Edit Poll',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ManagePolls"
        component={ManagePollsScreen}
        options={{
          title: 'Manage Polls',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="VoteHistory"
        component={VoteHistoryScreen}
        options={{
          title: 'Vote History',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="AnalyticsDashboard"
        component={AnalyticsDashboardScreen}
        options={{
          title: 'Analytics',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="Testimonials"
        component={TestimonialsScreen}
        options={{
          title: 'Testimonials',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="CookieSettings"
        component={CookieSettingsScreen}
        options={{
          title: 'Cookie Settings',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="LanguageSettings"
        component={LanguageSettingsScreen}
        options={{
          title: 'Language Settings',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ThemeLanguageTest"
        component={ThemeLanguageTest}
        options={{
          title: 'Theme & Language Test',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { data: session } = useSession();
  const { colors } = useTheme();

  if (!session) {
    return (
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background.primary },
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="PhoneVerification" component={PhoneVerificationScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'HomeTab') {
              iconName = 'home';
            } else if (route.name === 'ForumTab') {
              iconName = 'message-square';
            } else if (route.name === 'ProfileTab') {
              iconName = 'user';
            } else if (route.name === 'BookmarksTab') {
              iconName = 'bookmark';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#9BB3BF',
          tabBarInactiveTintColor: '#D1D5DB',
          tabBarStyle: {
            backgroundColor: colors.background.primary,
            borderTopColor: '#2A2A2A',
          },
          headerShown: false,
        })}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStack}
          options={{
            title: 'Home',
          }}
        />
        <Tab.Screen
          name="ForumTab"
          component={ForumStack}
          options={{
            title: 'Forums',
          }}
        />
        <Tab.Screen
          name="BookmarksTab"
          component={BookmarksScreen}
          options={{
            title: 'Bookmarks',
          }}
        />
        <Tab.Screen
          name="ProfileTab"
          component={ProfileStack}
          options={{
            title: 'Profile',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
} 