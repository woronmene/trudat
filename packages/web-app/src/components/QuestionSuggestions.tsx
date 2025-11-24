import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSession } from 'next-auth/react';

interface QuestionSuggestionsProps {
  pollNumber: string;
  onApplySuggestion: (suggestion: string) => void;
}

export default function QuestionSuggestions({ pollNumber, onApplySuggestion }: QuestionSuggestionsProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiSuggestionsEnabled, setAiSuggestionsEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPreferences();
    }
  }, [session]);

  const fetchUserPreferences = async () => {
    try {
      const response = await fetch('/api/user/preferences');
      const data = await response.json();
      
      if (data.success) {
        setAiSuggestionsEnabled(data.preferences.aiSuggestionsEnabled);
      } else {
        console.error('Failed to load user preferences');
        setAiSuggestionsEnabled(true); // Default to enabled if we can't load preferences
      }
    } catch (err) {
      console.error('Error fetching user preferences:', err);
      setAiSuggestionsEnabled(true); // Default to enabled if there's an error
    }
  };

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/ai/insights?pollNumber=${pollNumber}`);
      const data = await response.json();
      
      if (data.success && data.insights.suggestions) {
        setSuggestions(data.insights.suggestions.suggestions);
      } else {
        setError('Failed to load suggestions');
      }
    } catch (err) {
      setError('An error occurred while fetching suggestions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplySuggestion = (suggestion: string) => {
    if (onApplySuggestion) {
      onApplySuggestion(suggestion);
    }
  };

  // If AI suggestions are disabled, don't render the component
  if (aiSuggestionsEnabled === false) {
    return null;
  }

  // If we're still loading preferences, show a loading state
  if (aiSuggestionsEnabled === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Question Suggestions</Text>
      
      {!suggestions && !loading && !error && (
        <TouchableOpacity 
          style={styles.button}
          onPress={fetchSuggestions}
        >
          <Text style={styles.buttonText}>Get AI Suggestions</Text>
        </TouchableOpacity>
      )}
      
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#0000ff" />
          <Text style={styles.loadingText}>Analyzing your question...</Text>
        </View>
      )}
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchSuggestions}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {suggestions && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsText}>{suggestions}</Text>
          
          {onApplySuggestion && (
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => handleApplySuggestion(suggestions)}
            >
              <Text style={styles.applyButtonText}>Apply Suggestions</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={fetchSuggestions}
          >
            <Text style={styles.refreshButtonText}>Get New Suggestions</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginVertical: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#4285f4',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  loadingText: {
    marginLeft: 8,
    color: '#666',
  },
  errorContainer: {
    padding: 12,
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    marginBottom: 8,
  },
  retryButton: {
    backgroundColor: '#f1f1f1',
    padding: 8,
    borderRadius: 4,
  },
  retryButtonText: {
    color: '#333',
  },
  suggestionsContainer: {
    padding: 12,
  },
  suggestionsText: {
    lineHeight: 20,
    marginBottom: 16,
  },
  applyButton: {
    backgroundColor: '#34a853',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  applyButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  refreshButton: {
    backgroundColor: '#f1f1f1',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#333',
  },
}); 