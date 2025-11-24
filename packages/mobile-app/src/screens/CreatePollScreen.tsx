import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import CategorySelector from '@/components/CategorySelector';
import LocationPicker from '@/components/LocationPicker';

interface PollOption {
  id: string;
  text: string;
  color: string;
}

const PROFESSIONAL_COLORS = [
  { name: 'Blue', value: '#3B82F6' },
  { name: 'Green', value: '#10B981' },
  { name: 'Purple', value: '#8B5CF6' },
  { name: 'Orange', value: '#F59E0B' },
  { name: 'Red', value: '#EF4444' },
  { name: 'Teal', value: '#14B8A6' },
  { name: 'Pink', value: '#EC4899' },
  { name: 'Indigo', value: '#6366F1' },
];

export default function CreatePollScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    options: [
      { id: '1', text: '', color: PROFESSIONAL_COLORS[0].value },
      { id: '2', text: '', color: PROFESSIONAL_COLORS[1].value },
    ],
    isAnonymous: false,
    youtubeUrl: '',
    locationFilterType: 'GLOBAL' as 'GLOBAL' | 'INCLUDE' | 'EXCLUDE',
    locationFilterLocations: [] as string[],
    endDate: (() => {
      const date = new Date();
      date.setMonth(date.getMonth() + 6);
      return date.toISOString().split('T')[0];
    })(),
  });
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [error, setError] = useState<string>('');

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      setError('Poll title is required');
      return false;
    }

    if (formData.title.length > 160) {
      setError('Poll title must be 160 characters or less');
      return false;
    }

    if (formData.options.some(opt => !opt.text.trim())) {
      setError('All options must be filled');
      return false;
    }

    if (formData.options.length < 2) {
      setError('At least 2 options are required');
      return false;
    }

    if (formData.options.length > 10) {
      setError('Maximum 10 options allowed');
      return false;
    }

    if (selectedCategoryIds.length === 0) {
      setError('Please select at least one category');
      return false;
    }

    setError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const pollData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        options: formData.options.map(opt => ({
          text: opt.text.trim(),
          color: opt.color
        })),
        visibility: 'public',
        status: 'draft',
        categoryIds: selectedCategoryIds,
        isAnonymous: formData.isAnonymous,
        allowComments: true,
        allowMultipleVotes: false,
        youtubeVideoUrl: formData.youtubeUrl || null,
        imageUrl: null,
        endDate: formData.endDate,
        locationFilterType: formData.locationFilterType,
        locationFilterLocations: formData.locationFilterLocations,
      };

      const response = await apiClient.post('/api/polls/create', pollData);

      if (response.data) {
        Alert.alert('Success', 'Poll created successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error: any) {
      console.error('Error creating poll:', error);
      Alert.alert(
        'Error',
        error.response?.data?.error || 'Failed to create poll'
      );
    } finally {
      setLoading(false);
    }
  };

  const addOption = () => {
    if (formData.options.length >= 10) {
      Alert.alert('Limit Reached', 'Maximum 10 options allowed');
      return;
    }

    const newId = (formData.options.length + 1).toString();
    const newColor = PROFESSIONAL_COLORS[formData.options.length % PROFESSIONAL_COLORS.length].value;
    
    setFormData(prev => ({
      ...prev,
      options: [...prev.options, { id: newId, text: '', color: newColor }]
    }));
  };

  const removeOption = (id: string) => {
    if (formData.options.length <= 2) {
      Alert.alert('Minimum Options', 'At least 2 options are required');
      return;
    }

    setFormData(prev => ({
      ...prev,
      options: prev.options.filter(opt => opt.id !== id)
    }));
  };

  const updateOption = (id: string, field: 'text' | 'color', value: string) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.map(opt =>
        opt.id === id ? { ...opt, [field]: value } : opt
      )
    }));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text.primary }]}>Create Poll</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {error ? (
          <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        ) : null}

        {/* Poll Title */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            Poll Question (max 160 characters)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border,
              },
            ]}
            value={formData.title}
            onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
            placeholder="Enter your poll question"
            placeholderTextColor={colors.text.secondary}
            maxLength={160}
            multiline
          />
          <Text style={[styles.charCount, { color: colors.text.secondary }]}>
            {formData.title.length}/160
          </Text>
        </View>

        {/* Description */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            Description (optional)
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border,
              },
            ]}
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            placeholder="Add more context to your poll"
            placeholderTextColor={colors.text.secondary}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Categories */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            Categories (Select up to 3)
          </Text>
          <CategorySelector
            selectedCategoryIds={selectedCategoryIds}
            onChange={setSelectedCategoryIds}
            maxCategories={3}
            allowCreate
            placeholder="Search categories..."
          />
        </View>

        {/* Poll Options */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            Options (2-10)
          </Text>
          {formData.options.map((option, index) => (
            <View key={option.id} style={styles.optionContainer}>
              <View style={styles.optionInputContainer}>
                <View
                  style={[
                    styles.colorIndicator,
                    { backgroundColor: option.color }
                  ]}
                />
                <TextInput
                  style={[
                    styles.optionInput,
                    {
                      backgroundColor: colors.background.secondary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border,
                    },
                  ]}
                  value={option.text}
                  onChangeText={(text) => updateOption(option.id, 'text', text)}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={colors.text.secondary}
                />
              </View>
              {formData.options.length > 2 && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeOption(option.id)}
                >
                  <X size={20} color={colors.error} />
                </TouchableOpacity>
              )}
            </View>
          ))}
          
          {formData.options.length < 10 && (
            <TouchableOpacity
              style={[styles.addButton, { borderColor: colors.ui.border }]}
              onPress={addOption}
            >
              <Plus size={20} color={colors.text.secondary} />
              <Text style={[styles.addButtonText, { color: colors.text.secondary }]}>
                Add Option
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* End Date */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            End Date (required)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border,
              },
            ]}
            value={formData.endDate}
            onChangeText={(text) => setFormData(prev => ({ ...prev, endDate: text }))}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.text.secondary}
          />
          <Text style={[styles.helpText, { color: colors.text.secondary }]}>
            Polls must have an end date. Maximum duration is 6 months.
          </Text>
        </View>

        {/* YouTube URL */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            YouTube URL (optional)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border,
              },
            ]}
            value={formData.youtubeUrl}
            onChangeText={(text) => setFormData(prev => ({ ...prev, youtubeUrl: text }))}
            placeholder="https://youtube.com/watch?v=..."
            placeholderTextColor={colors.text.secondary}
            keyboardType="url"
            autoCapitalize="none"
          />
        </View>

        {/* Location Filter */}
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>
            Location Filter
          </Text>
          <Text style={[styles.helpText, { color: colors.text.secondary }]}>
            Important: Location filters affect public display. This setting cannot be changed after the poll is created.
          </Text>
          
          {/* Filter Type Selection */}
          <View style={styles.filterTypeContainer}>
            <TouchableOpacity
              style={[
                styles.filterTypeButton,
                { borderColor: colors.ui.border },
                formData.locationFilterType === 'GLOBAL' && { backgroundColor: colors.brand.primary }
              ]}
              onPress={() => setFormData(prev => ({ 
                ...prev, 
                locationFilterType: 'GLOBAL',
                locationFilterLocations: []
              }))}
            >
              <Text style={[
                styles.filterTypeText,
                { color: formData.locationFilterType === 'GLOBAL' ? colors.text.inverse : colors.text.primary }
              ]}>
                Global
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterTypeButton,
                { borderColor: colors.ui.border },
                formData.locationFilterType === 'INCLUDE' && { backgroundColor: colors.brand.primary }
              ]}
              onPress={() => setFormData(prev => ({ 
                ...prev, 
                locationFilterType: 'INCLUDE'
              }))}
            >
              <Text style={[
                styles.filterTypeText,
                { color: formData.locationFilterType === 'INCLUDE' ? colors.text.inverse : colors.text.primary }
              ]}>
                Include
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.filterTypeButton,
                { borderColor: colors.ui.border },
                formData.locationFilterType === 'EXCLUDE' && { backgroundColor: colors.brand.primary }
              ]}
              onPress={() => setFormData(prev => ({ 
                ...prev, 
                locationFilterType: 'EXCLUDE'
              }))}
            >
              <Text style={[
                styles.filterTypeText,
                { color: formData.locationFilterType === 'EXCLUDE' ? colors.text.inverse : colors.text.primary }
              ]}>
                Exclude
              </Text>
            </TouchableOpacity>
          </View>

          {/* Location Picker */}
          {formData.locationFilterType !== 'GLOBAL' && (
            <LocationPicker
              selectedLocations={formData.locationFilterLocations}
              onLocationsChange={(locations) => setFormData(prev => ({ 
                ...prev, 
                locationFilterLocations: locations 
              }))}
              maxLocations={4}
              placeholder="Search for countries, states, or cities..."
            />
          )}
        </View>

        {/* Anonymous Poll */}
        <View style={styles.formGroup}>
          <View style={styles.switchContainer}>
            <View style={styles.switchLabelContainer}>
              <Text style={[styles.label, { color: colors.text.primary }]}>
                Anonymous Poll
              </Text>
              <Text style={[styles.helpText, { color: colors.text.secondary }]}>
                Hide your username from this poll
              </Text>
            </View>
            <Switch
              value={formData.isAnonymous}
              onValueChange={(value) => setFormData(prev => ({ ...prev, isAnonymous: value }))}
              trackColor={{ false: colors.ui.border, true: colors.brand.primary }}
              thumbColor={colors.text.inverse}
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            { backgroundColor: colors.brand.primary },
            loading && { opacity: 0.6 }
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.text.inverse} />
          ) : (
            <Text style={[styles.submitButtonText, { color: colors.text.inverse }]}>
              Create Poll
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  errorContainer: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 4,
  },
  helpText: {
    fontSize: 12,
    marginTop: 4,
  },
  optionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  optionInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    marginTop: 8,
  },
  addButtonText: {
    fontSize: 16,
    marginLeft: 8,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabelContainer: {
    flex: 1,
  },
  filterTypeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 8,
  },
  filterTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterTypeText: {
    fontSize: 14,
    fontWeight: '500',
  },
  submitButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
