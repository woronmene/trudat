import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';

interface MaintenanceContent {
  title: string;
  message: string;
  quote: string;
  author: string;
  location: string;
}

export default function MaintenanceScreen() {
  const { colors } = useTheme();
  const [content, setContent] = useState<MaintenanceContent>({
    title: 'We are working on the backend to improve the platform and will be live shortly',
    message: 'We are working on the backend to improve the platform and will be live shortly',
    quote: 'Silence in the face of injustice can never bring Peace.\nPeace demands action and not absence.\nPeace is not about building borders, Peace is about building communities.\nPeace is not the silence of guns, but the harmony of voices',
    author: 'Kailash Satyarthi',
    location: 'The Vatican 2025'
  });

  useEffect(() => {
    fetchMaintenanceContent();
  }, []);

  const fetchMaintenanceContent = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/maintenance-content`);
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error('Error fetching maintenance content:', error);
    }
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.mainContent}>
        {/* Maintenance Icon */}
        <View style={[styles.iconContainer, { backgroundColor: colors.brand.primary + '20' }]}>
          <Text style={[styles.icon, { color: colors.brand.primary }]}>🔧</Text>
        </View>

        {/* Main Message */}
        <Text style={[styles.mainMessage, { color: colors.text.primary }]}>
          {content.title}
        </Text>

        {/* Subtitle */}
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {content.message}
        </Text>

        {/* Quote Section */}
        <View style={[styles.quoteContainer, { backgroundColor: colors.background.secondary, borderLeftColor: colors.brand.primary }]}>
          <Text style={[styles.quote, { color: colors.text.primary }]}>
            "{content.quote}"
          </Text>
          
          <View style={styles.quoteSignature}>
            <Text style={[styles.author, { color: colors.text.primary }]}>
              {content.author}
            </Text>
            <Text style={[styles.location, { color: colors.text.secondary }]}>
              {content.location}
            </Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={[styles.footer, { color: colors.text.secondary }]}>
          Thank you for your patience
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  mainContent: {
    alignItems: 'center',
    maxWidth: 400,
    alignSelf: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  icon: {
    fontSize: 40,
  },
  mainMessage: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  quoteContainer: {
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    marginBottom: 24,
    width: '100%',
  },
  quote: {
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
    textAlign: 'left',
    marginBottom: 16,
  },
  quoteSignature: {
    alignItems: 'flex-end',
  },
  author: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
  },
  footer: {
    fontSize: 14,
    textAlign: 'center',
  },
});
