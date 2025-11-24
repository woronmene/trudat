import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useSession } from 'next-auth/react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { UserLevel } from '@prisma/client';
import { PROFESSIONAL_COLORS, getAvailableColors } from '@/lib/utils/pollColors';

interface PollOption {
  text: string;
  color: string;
}

export default function MobilePollCreator() {
  const { data: session } = useSession();
  const { userLevel, maxActivePolls, maxDraftPolls } = useUserLevel();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [options, setOptions] = useState<PollOption[]>([
    { text: '', color: PROFESSIONAL_COLORS[0].value },
    { text: '', color: PROFESSIONAL_COLORS[1].value },
  ]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activePollsCount, setActivePollsCount] = useState(0);
  const [draftPollsCount, setDraftPollsCount] = useState(0);

  useEffect(() => {
    fetchPollCounts();
  }, []);

  const fetchPollCounts = async () => {
    try {
      const response = await fetch('/api/polls/user');
      if (response.ok) {
        const data = await response.json();
        const activeCount = data.filter((poll: any) => poll.status === 'live').length;
        const draftCount = data.filter((poll: any) => poll.status === 'draft').length;
        setActivePollsCount(activeCount);
        setDraftPollsCount(draftCount);
      }
    } catch (error) {
      console.error('Error fetching poll counts:', error);
    }
  };

  const handleAddOption = () => {
    if (options.length < 6) {
      // Get used colors
      const usedColors = options.map(opt => opt.color);
      const availableColors = getAvailableColors(usedColors);
      
      // Use the first available color, or default to first professional color
      const newColor = availableColors.length > 0 ? availableColors[0].value : PROFESSIONAL_COLORS[0].value;
      
      setOptions([...options, { text: '', color: newColor }]);
    } else {
      Alert.alert('Limit Reached', 'Maximum 6 options allowed');
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    } else {
      Alert.alert('Minimum Required', 'At least 2 options are required');
    }
  };

  const handleOptionChange = (index: number, text: string) => {
    const newOptions = [...options];
    newOptions[index].text = text;
    setOptions(newOptions);
  };

  const handleColorChange = (index: number) => {
    const newOptions = [...options];
    const currentColor = newOptions[index].color;
    const currentColorIndex = PROFESSIONAL_COLORS.findIndex(color => color.value === currentColor);
    const nextColorIndex = (currentColorIndex + 1) % PROFESSIONAL_COLORS.length;
    newOptions[index].color = PROFESSIONAL_COLORS[nextColorIndex].value;
    setOptions(newOptions);
  };

  const handleCreatePoll = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    if (options.some(option => !option.text.trim())) {
      Alert.alert('Error', 'All options must be filled');
      return;
    }

    if (activePollsCount >= maxActivePolls) {
      Alert.alert('Limit Reached', `You have reached the maximum number of active polls (${maxActivePolls}) for your ${userLevel} level`);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/polls/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          options: options.map(option => ({
            text: option.text,
            color: option.color,
          })),
          isAnonymous,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Poll created successfully');
        // Reset form with professional colors
        setTitle('');
        setDescription('');
        setOptions([
          { text: '', color: PROFESSIONAL_COLORS[0].value },
          { text: '', color: PROFESSIONAL_COLORS[1].value },
        ]);
        setIsAnonymous(false);
        fetchPollCounts();
      } else {
        const error = await response.json();
        Alert.alert('Error', error.message || 'Failed to create poll');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create poll');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create New Poll</Text>
        <Text style={styles.subtitle}>
          {userLevel} Level - {maxActivePolls - activePollsCount} active polls remaining
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter poll title"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Enter poll description"
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.optionsContainer}>
          <Text style={styles.label}>Options</Text>
          {options.map((option, index) => (
            <View key={index} style={styles.optionRow}>
              <TextInput
                style={[styles.input, styles.optionInput]}
                value={option.text}
                onChangeText={(text) => handleOptionChange(index, text)}
                placeholder={`Option ${index + 1}`}
              />
              <TouchableOpacity
                style={[styles.colorButton, { backgroundColor: option.color }]}
                onPress={() => handleColorChange(index)}
              />
              {options.length > 2 && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => handleRemoveOption(index)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          {options.length < 6 && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddOption}
            >
              <Text style={styles.addButtonText}>+ Add Option</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>Anonymous Poll</Text>
          <TouchableOpacity
            style={[styles.switch, isAnonymous && styles.switchActive]}
            onPress={() => setIsAnonymous(!isAnonymous)}
          >
            <View style={[styles.switchThumb, isAnonymous && styles.switchThumbActive]} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.createButton, isLoading && styles.createButtonDisabled]}
          onPress={handleCreatePoll}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.createButtonText}>Create Poll</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  form: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionInput: {
    flex: 1,
    marginRight: 8,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ff4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#666',
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  switchLabel: {
    fontSize: 16,
  },
  switch: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    padding: 2,
  },
  switchActive: {
    backgroundColor: '#4CAF50',
  },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
  },
  switchThumbActive: {
    transform: [{ translateX: 20 }],
  },
  createButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  colorButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
}); 