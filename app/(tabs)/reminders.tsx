import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { getReminders } from '../../data/petStore';
import { useTheme } from '../../data/themeContext';
import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useFocusEffect } from 'expo-router';
import { supabase } from '../../config/supabase';

export default function RemindersScreen() {
  const [reminders, setReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors, isDark } = useTheme();

  const loadReminders = async () => {
    try {
      const data = await getReminders();
      setReminders(data);
    } catch (e) {
      console.log("Error loading reminders");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadReminders(); }, []));

  const handleToggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('reminders')
        .update({ completed: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      setReminders(prev =>
        prev.map(item => item.id === id ? { ...item, completed: !currentStatus } : item)
      );
    } catch (error) {
      console.error("Error updating reminder:", error);
    }
  };

  const handleDeleteReminder = (id: string) => {
    Alert.alert("Delete Reminder", "Remove this reminder?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await supabase.from('reminders').delete().eq('id', id);
          loadReminders();
        }
      }
    ]);
  };

  const handleCompleteAll = async () => {
    Alert.alert("Complete All", "Mark all pending reminders as finished?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes, Complete All",
        onPress: async () => {
          try {
            const { data: { user } } = await supabase.auth.getUser();
            const { error } = await supabase
              .from('reminders')
              .update({ completed: true })
              .eq('user_id', user?.id)
              .eq('completed', false);
            if (error) throw error;
            setReminders(prev => prev.map(item => ({ ...item, completed: true })));
          } catch (error) {
            console.error("Error completing all:", error);
          }
        }
      }
    ]);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;

  const pending = reminders.filter(r => !r.completed);
  const completed = reminders.filter(r => r.completed);
  const hasUnchecked = pending.length > 0; // ← condition for showing complete-all

  return (
    <View style={styles.container}>
      <Stack.Screen options={{
        headerTitle: "Reminders",
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
            {/* Only show complete-all if there are unchecked reminders */}
            {hasUnchecked && (
              <TouchableOpacity onPress={handleCompleteAll} style={{ marginRight: 15 }}>
                <Ionicons name="checkmark-done-circle-outline" size={28} color={colors.primary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => router.push('/reminders/add')}
              style={[styles.addButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.addButtonText}>+ New</Text>
            </TouchableOpacity>
          </View>
        ),
      }} />

      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          reminders.length > 0 ? (
            <View style={styles.statsRow}>
              <View style={[styles.statBadge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.statNum, { color: colors.primary }]}>{pending.length}</Text>
                <Text style={[styles.statLabel, { color: colors.primary }]}>Pending</Text>
              </View>
              <View style={[styles.statBadge, { backgroundColor: '#4CAF5020' }]}>
                <Text style={[styles.statNum, { color: '#4CAF50' }]}>{completed.length}</Text>
                <Text style={[styles.statLabel, { color: '#4CAF50' }]}>Done</Text>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={60} color={colors.primary} style={{ opacity: 0.4, marginBottom: 12 }} />
            <Text style={{ color: colors.text, fontWeight: 'bold', fontSize: 18 }}>No reminders yet</Text>
            <Text style={{ color: colors.subtext, marginTop: 4, fontSize: 13 }}>Tap + New to add one.</Text>
          </View>
        }
        renderItem={({ item }) => (
          // ← Tap the card to open edit screen
          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                shadowColor: isDark ? '#000' : '#6C63FF',
                borderColor: item.completed
                  ? '#4CAF5030'
                  : isDark ? colors.border : 'rgba(108, 99, 255, 0.15)',
                opacity: item.completed ? 0.75 : 1,
              }
            ]}
            onPress={() => router.push(`/reminders/edit?id=${item.id}`)}
            activeOpacity={0.85}
          >
            {/* Accent bar */}
            <View style={[styles.accentBar, { backgroundColor: item.completed ? '#4CAF50' : colors.primary }]} />

            {/* Pet image */}
            <View style={[styles.imageFrame, { backgroundColor: colors.border }]}>
              {item.pets?.image_url ? (
                <Image source={{ uri: item.pets.image_url }} style={styles.petThumb} />
              ) : (
                <View style={[styles.placeholderIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="paw" size={22} color={colors.primary} />
                </View>
              )}
            </View>

            {/* Info */}
            <View style={styles.info}>
              <Text style={[
                styles.title,
                { color: colors.text, textDecorationLine: item.completed ? 'line-through' : 'none' }
              ]}>
                {item.title}
              </Text>
              <Text style={[styles.subtitle, { color: colors.subtext }]}>
                {item.pets?.name} • {new Date(item.due_date).toLocaleString([], {
                  month: 'short', day: 'numeric',
                  hour: '2-digit', minute: '2-digit'
                })}
              </Text>
            </View>

            {/* Checkbox */}
            <TouchableOpacity
              onPress={() => handleToggleComplete(item.id, item.completed)}
              style={styles.actionBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={item.completed ? "checkbox" : "square-outline"}
                size={26}
                color={item.completed ? "#4CAF50" : colors.subtext}
              />
            </TouchableOpacity>

            {/* Delete */}
            <TouchableOpacity
              onPress={() => handleDeleteReminder(item.id)}
              style={styles.actionBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="trash-outline" size={22} color="#e74c3c" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  listContent: { padding: 16, paddingTop: 12, paddingBottom: 30 },
  addButton: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  addButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statBadge: { flex: 1, borderRadius: 16, padding: 12, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  card: {
    flexDirection: 'row', borderRadius: 20, marginBottom: 12,
    alignItems: 'center', paddingVertical: 12, paddingRight: 12,
    overflow: 'hidden', borderWidth: 1, elevation: 6,
    shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
  accentBar: { width: 4, height: '70%', borderRadius: 4, marginHorizontal: 10 },
  imageFrame: { width: 55, height: 55, borderRadius: 28, overflow: 'hidden' },
  petThumb: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderIcon: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 3 },
  actionBtn: { marginLeft: 10, padding: 4 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 120 },
});