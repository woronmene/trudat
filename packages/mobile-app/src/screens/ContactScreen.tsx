import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { getApiBaseUrl } from '@/utils/api-config';

export default function ContactScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !message) {
      Alert.alert(t('common.error'), t('form.validation.required'));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/admin/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message })
      });
      if (!res.ok) throw new Error('Request failed');
      setName('');
      setEmail('');
      setMessage('');
      setSubject('');
      Alert.alert(t('success'), t('contact.form.success'));
    } catch (e) {
      Alert.alert(t('common.error'), t('contact.form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]} contentContainerStyle={{ padding: 16 }}>
      <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.ui.border }]}> 
        <Text style={[styles.title, { color: colors.text.primary }]}>{t('contact.title')}</Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>{t('contact.subtitle')}</Text>

        <View style={styles.field}> 
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('contact.form.name')}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('contact.form.namePlaceholder')}
            placeholderTextColor={colors.text.tertiary}
            style={[styles.input, { backgroundColor: colors.background.input, borderColor: colors.ui.border, color: colors.text.primary }]}
          />
        </View>

        <View style={styles.field}> 
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('contact.form.email')}</Text>
          <TextInput
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            placeholder={t('contact.form.emailPlaceholder')}
            placeholderTextColor={colors.text.tertiary}
            style={[styles.input, { backgroundColor: colors.background.input, borderColor: colors.ui.border, color: colors.text.primary }]}
          />
        </View>

        <View style={styles.field}> 
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('contact.form.subject')}</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder={t('contact.form.subjectPlaceholder')}
            placeholderTextColor={colors.text.tertiary}
            style={[styles.input, { backgroundColor: colors.background.input, borderColor: colors.ui.border, color: colors.text.primary }]}
          />
        </View>

        <View style={styles.field}> 
          <Text style={[styles.label, { color: colors.text.primary }]}>{t('contact.form.message')}</Text>
          <TextInput
            multiline
            numberOfLines={6}
            value={message}
            onChangeText={setMessage}
            placeholder={t('contact.form.messagePlaceholder')}
            placeholderTextColor={colors.text.tertiary}
            style={[styles.textarea, { backgroundColor: colors.background.input, borderColor: colors.ui.border, color: colors.text.primary }]}
          />
        </View>

        <TouchableOpacity
          disabled={isSubmitting}
          onPress={handleSubmit}
          style={[styles.button, { backgroundColor: colors.brand.primary, opacity: isSubmitting ? 0.6 : 1 }]}
        >
          <Text style={[styles.buttonText, { color: colors.background.primary }]}>
            {isSubmitting ? t('contact.form.sending') : t('contact.form.send')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  subtitle: { fontSize: 14, marginBottom: 16 },
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12 },
  textarea: { borderWidth: 1, borderRadius: 10, padding: 12, minHeight: 120, textAlignVertical: 'top' },
  button: { padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  buttonText: { fontSize: 16, fontWeight: '700' },
});


