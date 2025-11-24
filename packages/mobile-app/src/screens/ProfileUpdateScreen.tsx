import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import UserDropdownMenu from '@/components/UserDropdownMenu';
import CategorySelector from '@/components/CategorySelector';
import { useEffect } from 'react';

interface ProfileFormData {
  name: string;
  email: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  dateOfBirth?: string;
  gender?: string;
  ethnicity?: string;
}

export default function ProfileUpdateScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session, signOut } = useSession();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    dateOfBirth: session?.user?.dateOfBirth || '',
    gender: session?.user?.gender || '',
    ethnicity: session?.user?.ethnicity || '',
  });
  const [errors, setErrors] = useState<Partial<ProfileFormData>>({});

  // Preload user's existing preferred categories from API
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const res = await apiClient.get('/user/profile');
        const payload = res.data;
        const user = payload?.user || payload; // support { user } or raw user
        const pref = Array.isArray(user?.preferredCategories) ? user.preferredCategories : [];
        // Ensure all entries are strings
        const ids = pref.map((c: any) => typeof c === 'string' ? c : (c?.id || c?._id || c?.value)).filter(Boolean);
        setSelectedCategoryIds(ids);
        // Optionally hydrate form gender if not set
        if (!formData.gender && user?.gender) {
          setFormData(prev => ({ ...prev, gender: String(user.gender) }));
        }
      } catch (e) {
        // Silent; page still usable
      }
    };
    loadUserProfile();
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Partial<ProfileFormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.newPassword) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Current password is required to set a new password';
      }
      if (formData.newPassword.length < 8) {
        newErrors.newPassword = 'Password must be at least 8 characters';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    // Validate date of birth if provided
    if (formData.dateOfBirth) {
      const dob = new Date(formData.dateOfBirth);
      const today = new Date();
      const age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      
      if (age < 13) {
        newErrors.dateOfBirth = 'You must be at least 13 years old';
      }
      
      if (dob > today) {
        newErrors.dateOfBirth = 'Date of birth cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData({ ...formData, dateOfBirth: selectedDate.toISOString().split('T')[0] });
    }
  };

  const handleUpdateProfile = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.put('/user/profile', {
        name: formData.name,
        email: formData.email,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        ethnicity: formData.ethnicity,
        preferredCategories: selectedCategoryIds,
        ...(formData.newPassword && {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      });

      if (response.data) {
        Alert.alert(t('profile.success'), t('profile.updateSuccess'));
        navigation.goBack();
      }
    } catch (error: any) {
      Alert.alert(
        t('profile.error'),
        error.response?.data?.message || t('profile.updateFailed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header with User Menu */}
      <View style={[styles.header, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.title, { color: colors.text.primary }]}>{t('profile.settings')}</Text>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowUserMenu(true)}
        >
          <Ionicons name="menu" size={24} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.qrScannerButton}
        onPress={() => navigation.navigate('Scanner')}
      >
        <Text style={styles.qrScannerButtonText}>📷 Scan TruDat QR Code</Text>
      </TouchableOpacity>
      <View style={styles.content}>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('profile.firstName.label')}</Text>
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: errors.name ? colors.error : colors.ui.border,
              },
            ]}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder={t('profile.firstName.label')}
            placeholderTextColor={colors.text.secondary}
          />
          {errors.name && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.name}</Text>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('profile.email.label')}</Text>
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: errors.email ? colors.error : colors.ui.border,
              },
            ]}
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            placeholder={t('profile.email.label')}
            placeholderTextColor={colors.text.secondary}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.email}</Text>
          )}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Demographics</Text>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('profile.dateOfBirth.label')}</Text>
          <TouchableOpacity
            style={[
              styles.input,
              styles.pickerInput,
              { 
                backgroundColor: colors.background.secondary,
                borderColor: errors.dateOfBirth ? colors.error : colors.ui.border,
              },
            ]}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={[styles.pickerText, { color: formData.dateOfBirth ? colors.text.primary : colors.text.secondary }]}>
              {formData.dateOfBirth || t('profile.dateOfBirth.label')}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={formData.dateOfBirth ? new Date(formData.dateOfBirth) : new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}
          {errors.dateOfBirth && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.dateOfBirth}</Text>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('profile.gender.label')}</Text>
          <View style={[
            styles.pickerContainer,
            { 
              backgroundColor: colors.background.secondary,
              borderColor: colors.ui.border,
            },
          ]}>
            <Picker
              selectedValue={formData.gender}
              onValueChange={(itemValue) => setFormData({ ...formData, gender: itemValue })}
              style={[styles.picker, { color: colors.text.primary }]}
            >
              <Picker.Item label={t('profile.selectGender')} value="" />
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
              <Picker.Item label="Other" value="other" />
              <Picker.Item label="Prefer not to say" value="prefer_not_to_say" />
            </Picker>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('profile.ethnicity.label')}</Text>
          <View style={[
            styles.pickerContainer,
            { 
              backgroundColor: colors.background.secondary,
              borderColor: colors.ui.border,
            },
          ]}>
            <Picker
              selectedValue={formData.ethnicity}
              onValueChange={(itemValue) => setFormData({ ...formData, ethnicity: itemValue })}
              style={[styles.picker, { color: colors.text.primary }]}
            >
              <Picker.Item label={t('profile.selectEthnicity')} value="" />
              
              {/* African & African Diaspora */}
              <Picker.Item label="--- African & African Diaspora ---" value="" enabled={false} />
              <Picker.Item label="Black African" value="african_black" />
              <Picker.Item label="White African" value="white_african" />
              <Picker.Item label="Afrikaner" value="afrikaner" />
              <Picker.Item label="African American" value="african_american" />
              <Picker.Item label="Caribbean Black" value="caribbean_black" />
              <Picker.Item label="African Canadian" value="african_canadian" />
              <Picker.Item label="African British" value="african_british" />
              <Picker.Item label="African Australian" value="african_australian" />
              <Picker.Item label="Other African" value="african_other" />
              
              {/* Asian & Pacific Islander */}
              <Picker.Item label="--- Asian & Pacific Islander ---" value="" enabled={false} />
              <Picker.Item label="East Asian" value="east_asian" />
              <Picker.Item label="Southeast Asian" value="southeast_asian" />
              <Picker.Item label="South Asian" value="south_asian" />
              <Picker.Item label="Central Asian" value="central_asian" />
              <Picker.Item label="Pacific Islander" value="pacific_islander" />
              <Picker.Item label="Asian American" value="asian_american" />
              <Picker.Item label="Asian Canadian" value="asian_canadian" />
              <Picker.Item label="Asian British" value="asian_british" />
              <Picker.Item label="Asian Australian" value="asian_australian" />
              <Picker.Item label="Other Asian" value="asian_other" />
              
              {/* European & White */}
              <Picker.Item label="--- European & White ---" value="" enabled={false} />
              <Picker.Item label="White/Caucasian" value="white_caucasian" />
              <Picker.Item label="White American" value="white_american" />
              <Picker.Item label="White Canadian" value="white_canadian" />
              <Picker.Item label="White British" value="white_british" />
              <Picker.Item label="White Australian" value="white_australian" />
              <Picker.Item label="Eastern European" value="eastern_european" />
              <Picker.Item label="Southern European" value="southern_european" />
              <Picker.Item label="Northern European" value="northern_european" />
              <Picker.Item label="Western European" value="western_european" />
              <Picker.Item label="Other European" value="european_other" />
              
              {/* Hispanic & Latino */}
              <Picker.Item label="--- Hispanic & Latino ---" value="" enabled={false} />
              <Picker.Item label="Hispanic/Latino" value="hispanic_latino" />
              <Picker.Item label="Mexican" value="mexican" />
              <Picker.Item label="Puerto Rican" value="puerto_rican" />
              <Picker.Item label="Cuban" value="cuban" />
              <Picker.Item label="Dominican" value="dominican" />
              <Picker.Item label="Central American" value="central_american" />
              <Picker.Item label="South American" value="south_american" />
              <Picker.Item label="Spanish" value="spanish" />
              <Picker.Item label="Other Hispanic/Latino" value="hispanic_other" />
              
              {/* Middle Eastern & North African */}
              <Picker.Item label="--- Middle Eastern & North African ---" value="" enabled={false} />
              <Picker.Item label="Middle Eastern" value="middle_eastern" />
              <Picker.Item label="Arab" value="arab" />
              <Picker.Item label="Persian/Iranian" value="persian" />
              <Picker.Item label="Turkish" value="turkish" />
              <Picker.Item label="Kurdish" value="kurdish" />
              <Picker.Item label="North African" value="north_african" />
              <Picker.Item label="Other Middle Eastern" value="middle_eastern_other" />
              
              {/* Indigenous & Native */}
              <Picker.Item label="--- Indigenous & Native ---" value="" enabled={false} />
              <Picker.Item label="Native American" value="native_american" />
              <Picker.Item label="First Nations" value="first_nations" />
              <Picker.Item label="Aboriginal Australian" value="aboriginal" />
              <Picker.Item label="Māori" value="maori" />
              <Picker.Item label="Other Indigenous" value="indigenous_other" />
              
              {/* Mixed Race & Multi-Ethnic */}
              <Picker.Item label="--- Mixed Race & Multi-Ethnic ---" value="" enabled={false} />
              <Picker.Item label="Mixed Race" value="mixed_race" />
              <Picker.Item label="Biracial" value="biracial" />
              <Picker.Item label="Multi-Ethnic" value="multi_ethnic" />
              <Picker.Item label="Other Mixed" value="mixed_other" />
              
              {/* Other & Prefer Not to Say */}
              <Picker.Item label="--- Other & Prefer Not to Say ---" value="" enabled={false} />
              <Picker.Item label="Other" value="other" />
              <Picker.Item label="Prefer not to say" value="prefer_not_to_say" />
              <Picker.Item label="Unknown" value="unknown" />
            </Picker>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>{t('profile.preferredCategories')}</Text>
        <View style={styles.formGroup}>
          <CategorySelector
            selectedCategoryIds={selectedCategoryIds}
            onChange={setSelectedCategoryIds}
            maxCategories={3}
            allowCreate
            placeholder={t('profile.searchCategories')}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Change Password</Text>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>Current Password</Text>
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: errors.currentPassword ? colors.error : colors.ui.border,
              },
            ]}
            value={formData.currentPassword}
            onChangeText={(text) => setFormData({ ...formData, currentPassword: text })}
            placeholder="Enter current password"
            placeholderTextColor={colors.text.secondary}
            secureTextEntry
          />
          {errors.currentPassword && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.currentPassword}</Text>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>New Password</Text>
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: errors.newPassword ? colors.error : colors.ui.border,
              },
            ]}
            value={formData.newPassword}
            onChangeText={(text) => setFormData({ ...formData, newPassword: text })}
            placeholder="Enter new password"
            placeholderTextColor={colors.text.secondary}
            secureTextEntry
          />
          {errors.newPassword && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.newPassword}</Text>
          )}
        </View>

        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: colors.text.primary }]}>Confirm New Password</Text>
          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: errors.confirmPassword ? colors.error : colors.ui.border,
              },
            ]}
            value={formData.confirmPassword}
            onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
            placeholder="Confirm new password"
            placeholderTextColor={colors.text.secondary}
            secureTextEntry
          />
          {errors.confirmPassword && (
            <Text style={[styles.errorText, { color: colors.error }]}>{errors.confirmPassword}</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.brand.primary }]}
          onPress={handleUpdateProfile}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.text.inverse} />
          ) : (
            <Text style={[styles.buttonText, { color: colors.text.inverse }]}>{t('profile.save')}</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* User Dropdown Menu */}
      <UserDropdownMenu
        visible={showUserMenu}
        onClose={() => setShowUserMenu(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 20,
  },
  menuButton: {
    padding: 8,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 24,
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  pickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  pickerText: {
    fontSize: 16,
  },
  pickerContainer: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  picker: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
  button: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  qrScannerButton: {
    backgroundColor: '#4A90E2', // Default brand primary color
    padding: 16,
    alignItems: 'center',
  },
  qrScannerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary, // Default inverse text color
  },
}); 