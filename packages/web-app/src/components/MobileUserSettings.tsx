import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, ActivityIndicator, Alert } from 'react-native';
import { useSession } from 'next-auth/react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { UserLevel } from '@prisma/client';

interface UserPreferences {
  aiSuggestions: boolean;
}

export default function MobileUserSettings() {
  const { data: session } = useSession();
  const { userLevel, maxActivePolls, maxDraftPolls } = useUserLevel();
  const [preferences, setPreferences] = useState<UserPreferences>({ aiSuggestions: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchUserPreferences();
  }, []);

  const fetchUserPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences');
      if (!response.ok) throw new Error('Failed to fetch preferences');
      const data = await response.json();
      setPreferences(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAiSuggestions = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aiSuggestions: !preferences.aiSuggestions,
        }),
      });

      if (!response.ok) throw new Error('Failed to update preferences');
      
      setPreferences(prev => ({
        ...prev,
        aiSuggestions: !prev.aiSuggestions,
      }));
    } catch (error) {
      Alert.alert('Error', 'Failed to update preferences');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Level</Text>
        <Text style={styles.levelText}>{userLevel}</Text>
        <Text style={styles.limitText}>
          {maxActivePolls} active polls, {maxDraftPolls} draft polls
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.preferenceItem}>
          <Text style={styles.preferenceLabel}>AI Suggestions</Text>
          <Switch
            value={preferences.aiSuggestions}
            onValueChange={handleToggleAiSuggestions}
            disabled={saving}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  levelText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  limitText: {
    fontSize: 14,
    color: '#888',
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  preferenceLabel: {
    fontSize: 16,
  },
}); 