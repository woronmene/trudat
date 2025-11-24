import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { apiClient } from '@/api/client';

type Category = {
  id: string;
  name: string;
  approved?: boolean;
};

interface CategorySelectorProps {
  selectedCategoryIds: string[];
  onChange: (nextCategoryIds: string[]) => void;
  maxCategories?: number;
  allowCreate?: boolean;
  placeholder?: string;
}

export default function CategorySelector({
  selectedCategoryIds,
  onChange,
  maxCategories = 3,
  allowCreate = true,
  placeholder = 'Search categories...'
}: CategorySelectorProps) {
  const { colors } = useTheme();
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [creating, setCreating] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/categories');
        const data = res.data;
        const list = Array.isArray(data) ? data : (Array.isArray(data?.categories) ? data.categories : []);
        const normalized = list
          .map((c: any) => ({ id: c?.id || c?._id || c?.value || '', name: c?.name || c?.label || '' }))
          .filter((c: any) => c.id && c.name);
        setAllCategories(normalized);
      } catch (e) {
        // Silent fail; caller can handle toasts if desired
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const selectedCategories = useMemo(
    () => allCategories.filter(c => selectedCategoryIds.includes(c.id)),
    [allCategories, selectedCategoryIds]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [] as Category[];
    return allCategories.filter(
      c => !selectedCategoryIds.includes(c.id) && c.name.toLowerCase().includes(term)
    );
  }, [allCategories, selectedCategoryIds, search]);

  const handleSelect = (id: string) => {
    if (selectedCategoryIds.includes(id)) return;
    if (selectedCategoryIds.length >= maxCategories) return;
    onChange([...selectedCategoryIds, id]);
    setSearch('');
  };

  const handleRemove = (id: string) => {
    onChange(selectedCategoryIds.filter(cid => cid !== id));
  };

  const handleCreate = async () => {
    if (!allowCreate) return;
    const name = search.trim();
    if (!name) return;
    if (selectedCategoryIds.length >= maxCategories) return;

    setCreating(true);
    try {
      const res = await apiClient.post('/categories', {
        name,
        description: `Category for ${name}`
      });
      const created: Category = res.data;
      // Ensure our local list contains the created category
      setAllCategories(prev => {
        if (prev.find(c => c.id === created.id)) return prev;
        return [...prev, created];
      });
      onChange([...selectedCategoryIds, created.id]);
      setSearch('');
    } catch (e) {
      // Silent fail
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Selected chips */}
      <View style={styles.chipsRow}>
        {selectedCategories.map(cat => (
          <View key={cat.id} style={[styles.chip, { backgroundColor: colors.brand.primary }]}> 
            <Text style={[styles.chipText, { color: colors.text.inverse }]}>{cat.name}</Text>
            <TouchableOpacity onPress={() => handleRemove(cat.id)}>
              <Text style={[styles.removeText, { color: colors.text.inverse }]}> × </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Search input */}
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder={placeholder}
        placeholderTextColor={colors.text.secondary}
        style={[
          styles.input,
          {
            backgroundColor: colors.background.secondary,
            color: colors.text.primary,
            borderColor: colors.ui.border,
            opacity: selectedCategoryIds.length >= maxCategories ? 0.6 : 1
          }
        ]}
        editable={selectedCategoryIds.length < maxCategories}
      />

      {/* Suggestions */}
      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator />
        </View>
      ) : null}

      {!!search && filtered.length > 0 && (
        <View style={[styles.suggestionsContainer, { backgroundColor: colors.background.secondary, borderColor: colors.ui.border }]}> 
          <ScrollView style={{ maxHeight: 160 }}>
            {filtered.map(cat => (
              <TouchableOpacity key={cat.id} style={styles.suggestionItem} onPress={() => handleSelect(cat.id)}>
                <Text style={{ color: colors.text.primary }}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Create */}
      {!!search && filtered.length === 0 && allowCreate && selectedCategoryIds.length < maxCategories && (
        <TouchableOpacity style={[styles.createBtn, { backgroundColor: colors.success }]} onPress={handleCreate} disabled={creating}>
          {creating ? (
            <ActivityIndicator color={colors.text.inverse} />
          ) : (
            <Text style={[styles.createText, { color: colors.text.inverse }]}>Add "{search}" as new category</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 14,
  },
  removeText: {
    fontSize: 16,
    marginLeft: 6,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  suggestionsContainer: {
    borderWidth: 1,
    borderRadius: 8,
  },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  loadingRow: {
    height: 32,
    justifyContent: 'center',
  },
  createBtn: {
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createText: {
    fontSize: 16,
    fontWeight: '600',
  },
});


