import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';

type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
type Ethnicity = 'WHITE' | 'BLACK' | 'HISPANIC' | 'ASIAN' | 'NATIVE_AMERICAN' | 'PACIFIC_ISLANDER' | 'MIXED' | 'OTHER' | 'PREFER_NOT_TO_SAY';

export default function DemographicsScreen() {
  const [dateOfBirth, setDateOfBirth] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<Gender>('PREFER_NOT_TO_SAY');
  const [ethnicity, setEthnicity] = useState<Ethnicity>('PREFER_NOT_TO_SAY');
  const [isLoading, setIsLoading] = useState(false);
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { t } = useTranslation();

  const handleSave = async () => {
    // Calculate age
    const today = new Date();
    const age = today.getFullYear() - dateOfBirth.getFullYear();
    const monthDiff = today.getMonth() - dateOfBirth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
      // User hasn't had birthday this year yet
      if (age < 13) {
        Alert.alert('Age Restriction', 'You must be at least 13 years old to use this platform.');
        return;
      }
    } else if (age < 13) {
      Alert.alert('Age Restriction', 'You must be at least 13 years old to use this platform.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/user/update-profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dateOfBirth: dateOfBirth.toISOString(),
          gender,
          ethnicity,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Profile completed successfully!', [
          {
            text: 'Continue',
            onPress: () => {
              // Navigate to main app
              // This will be handled by the AppNavigator based on auth state
            },
          },
        ]);
      } else {
        Alert.alert('Error', data.error || 'Failed to update profile');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Complete Your Profile
            </Text>
          </View>

          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            Help us provide better insights by sharing some demographic information. This data is used for poll analytics and is completely anonymous.
          </Text>

          {/* Date of Birth */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
              Date of Birth *
            </Text>
            <TouchableOpacity
              style={[styles.dateButton, { 
                backgroundColor: colors.background.secondary, 
                borderColor: colors.ui.border 
              }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.dateButtonText, { color: colors.text.primary }]}>
                {formatDate(dateOfBirth)}
              </Text>
              <Ionicons name="calendar" size={20} color={colors.text.primary} />
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dateOfBirth}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setDateOfBirth(selectedDate);
                  }
                }}
                maximumDate={new Date()}
                minimumDate={new Date(1900, 0, 1)}
              />
            )}
          </View>

          {/* Gender */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
              Gender
            </Text>
            <View style={[styles.pickerContainer, { 
              backgroundColor: colors.background.secondary, 
              borderColor: colors.ui.border 
            }]}>
              <Picker
                selectedValue={gender}
                onValueChange={(value) => setGender(value)}
                style={{ color: colors.text.primary }}
              >
                <Picker.Item label="Prefer not to say" value="PREFER_NOT_TO_SAY" />
                <Picker.Item label="Male" value="MALE" />
                <Picker.Item label="Female" value="FEMALE" />
                <Picker.Item label="Other" value="OTHER" />
              </Picker>
            </View>
          </View>

          {/* Ethnicity */}
          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
              Ethnicity
            </Text>
            <View style={[styles.pickerContainer, { 
              backgroundColor: colors.background.secondary, 
              borderColor: colors.ui.border 
            }]}>
              <Picker
                selectedValue={ethnicity}
                onValueChange={(value) => setEthnicity(value)}
                style={{ color: colors.text.primary }}
              >
                <Picker.Item label="Prefer not to say" value="PREFER_NOT_TO_SAY" />
                <Picker.Item label="White" value="WHITE" />
                <Picker.Item label="Black or African American" value="BLACK" />
                <Picker.Item label="Hispanic or Latino" value="HISPANIC" />
                <Picker.Item label="Asian" value="ASIAN" />
                <Picker.Item label="Native American" value="NATIVE_AMERICAN" />
                <Picker.Item label="Pacific Islander" value="PACIFIC_ISLANDER" />
                <Picker.Item label="Mixed" value="MIXED" />
                <Picker.Item label="Other" value="OTHER" />
              </Picker>
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.brand.primary }]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <Text style={[styles.primaryButtonText, { color: colors.text.inverse }]}>
                Complete Profile
              </Text>
            )}
          </TouchableOpacity>

          {/* Privacy Info */}
          <View style={styles.infoContainer}>
            <Ionicons name="shield-checkmark" size={20} color={colors.text.tertiary} />
            <Text style={[styles.infoText, { color: colors.text.tertiary }]}>
              Your demographic information is used only for poll analytics and is completely anonymous. It helps us provide better insights into poll results.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  dateButtonText: {
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
