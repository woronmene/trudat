import React, { useEffect, useState } from 'react';
import { Modal, View, Text, ActivityIndicator, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { getVDTBreakdown, type VDTBreakdownResponse } from '@/api/polls';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  pollNumber: string;
  type: 'location' | 'age' | 'ethnicity';
  optionNumber: number; // 1-4
  selectedDate?: Date | null;
  locationFilter?: string | null;
}

export const DemographicBreakdownModal: React.FC<Props> = ({
  isOpen,
  onClose,
  pollNumber,
  type,
  optionNumber,
  selectedDate,
  locationFilter
}) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<VDTBreakdownResponse | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getVDTBreakdown(
          pollNumber,
          type,
          optionNumber,
          selectedDate ?? undefined,
          locationFilter ?? undefined
        );
        setData(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load breakdown');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isOpen, pollNumber, type, optionNumber, selectedDate, locationFilter]);

  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop]}> 
        <View style={[styles.container, { backgroundColor: colors.background.secondary }]}> 
          <View style={styles.header}> 
            <Text style={[styles.title, { color: colors.text.primary }]}>
              {type === 'location' ? 'Location' : type === 'age' ? 'Age Group' : 'Ethnicity'} Breakdown
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={{ color: colors.brand.primary }}>Close</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <View style={styles.center}> 
              <ActivityIndicator color={colors.brand.primary} />
            </View>
          ) : error ? (
            <View style={styles.center}> 
              <Text style={{ color: colors.error.text }}>{error}</Text>
            </View>
          ) : (
            <ScrollView>
              {data?.data?.map((row) => (
                <View key={row.label} style={[styles.row, { borderBottomColor: colors.ui.border }]}> 
                  <Text style={[styles.label, { color: colors.text.primary }]}>{row.label}</Text>
                  <Text style={[styles.value, { color: colors.text.secondary }]}>{row.count} ({row.percentage.toFixed(1)}%)</Text>
                </View>
              ))}
              <View style={styles.footer}> 
                <Text style={{ color: colors.text.secondary }}>Total: {data?.total ?? 0}</Text>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  container: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 12,
    padding: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  title: {
    fontSize: 16,
    fontWeight: '600'
  },
  center: {
    paddingVertical: 24,
    alignItems: 'center'
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth
  },
  label: { fontSize: 14 },
  value: { fontSize: 14 },
  footer: { paddingVertical: 12 }
});

export default DemographicBreakdownModal;


