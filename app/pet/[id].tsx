import React, { useEffect, useState } from 'react';
import { 
  View, Text, Image, StyleSheet, ScrollView, 
  ActivityIndicator, TouchableOpacity, Alert 
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../config/supabase';
import { useTheme } from '../../data/themeContext';
import { Ionicons } from '@expo/vector-icons';
import { deletePet } from '../../data/petStore';

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams();
  const [pet, setPet] = useState<any>(null);
  const [petReminders, setPetReminders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets(); // ← real safe area values

  useEffect(() => {
    fetchPetData();
  }, [id]);

  const fetchPetData = async () => {
    try {
      const { data: petData } = await supabase
        .from('pets').select('*').eq('id', id).single();
      setPet(petData);

      const { data: reminderData } = await supabase
        .from('reminders')
        .select('*')
        .eq('pet_id', id)
        .order('due_date', { ascending: false });

      setPetReminders(reminderData || []);
    } catch (error) {
      console.error("Error fetching pet data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Pet",
      "Are you sure? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await deletePet(id as string, pet?.image_url);
              router.replace('/(tabs)');
            } catch (error: any) {
              Alert.alert("Error", "Could not delete pet: " + error.message);
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;

  const pending = petReminders.filter(r => !r.completed);
  const done = petReminders.filter(r => r.completed);

  return (
    // Use View + insets instead of SafeAreaView for full control
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ 
        headerTitle: "Pet Profile", 
        headerShadowVisible: false,
        headerTransparent: true,
        headerTintColor: colors.text,
      }} />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO IMAGE SECTION */}
        <View style={styles.heroSection}>
          <View style={[styles.imageFrame, { borderColor: colors.primary + '40' }]}>
            {pet?.image_url ? (
              <Image source={{ uri: pet.image_url }} style={styles.petImage} />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.primary + '20' }]}>
                <Ionicons name="paw" size={80} color={colors.primary} />
              </View>
            )}
          </View>

          {/* Name + badge */}
          <Text style={[styles.name, { color: colors.text }]}>{pet?.name}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.typeBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.typeText, { color: colors.primary }]}>
                {pet?.type || 'Pet'}
              </Text>
            </View>
            <View style={[styles.typeBadge, { backgroundColor: colors.border }]}>
              <Text style={[styles.typeText, { color: colors.subtext }]}>
                {pet?.breed}
              </Text>
            </View>
          </View>
        </View>

        {/* STATS ROW */}
        {petReminders.length > 0 && (
          <View style={styles.statsRow}>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: colors.primary }]}>{petReminders.length}</Text>
              <Text style={[styles.statLabel, { color: colors.subtext }]}>Total</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: '#FF9800' }]}>{pending.length}</Text>
              <Text style={[styles.statLabel, { color: colors.subtext }]}>Pending</Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statNum, { color: '#4CAF50' }]}>{done.length}</Text>
              <Text style={[styles.statLabel, { color: colors.subtext }]}>Done</Text>
            </View>
          </View>
        )}

        {/* HEALTH & SCHEDULE SECTION */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="medical-outline" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Health & Schedule</Text>
          </View>

          <View style={[styles.recordsCard, { 
            backgroundColor: colors.card,
            borderColor: isDark ? colors.border : 'rgba(108,99,255,0.1)',
          }]}>
            {petReminders.length === 0 ? (
              <View style={styles.emptyRecords}>
                <Ionicons name="clipboard-outline" size={40} color={colors.subtext} style={{ opacity: 0.4 }} />
                <Text style={[styles.emptyText, { color: colors.subtext }]}>
                  No records found for {pet?.name}
                </Text>
              </View>
            ) : (
              petReminders.map((item, index) => (
                <View 
                  key={item.id} 
                  style={[
                    styles.recordRow, 
                    { borderBottomColor: colors.border + '50' },
                    index === petReminders.length - 1 && { borderBottomWidth: 0 }
                  ]}
                >
                  {/* Left: dot + info */}
                  <View style={[
                    styles.statusDot, 
                    { backgroundColor: item.completed ? '#4CAF50' : '#FF9800' }
                  ]} />
                  <View style={styles.recordInfo}>
                    <Text style={[
                      styles.recordTitle, 
                      { 
                        color: colors.text,
                        textDecorationLine: item.completed ? 'line-through' : 'none',
                        opacity: item.completed ? 0.6 : 1,
                      }
                    ]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.recordDate, { color: colors.subtext }]}>
                      {new Date(item.due_date).toLocaleDateString(undefined, { 
                        month: 'short', day: 'numeric', year: 'numeric' 
                      })}
                    </Text>
                  </View>

                  {/* Right: badge */}
                  <View style={[
                    styles.statusBadge, 
                    { backgroundColor: item.completed ? '#4CAF5020' : '#FF980020' }
                  ]}>
                    <Text style={[
                      styles.statusText, 
                      { color: item.completed ? '#4CAF50' : '#FF9800' }
                    ]}>
                      {item.completed ? 'Done' : 'Pending'}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push(`/pet/edit/${id}`)}
          >
            <Ionicons name="create-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.deleteBtn, { borderColor: '#ff4d4d' }]}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={18} color="#ff4d4d" style={{ marginRight: 8 }} />
            <Text style={styles.deleteBtnText}>Delete Pet Profile</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: 'transparent',
  },
  scrollContent: { 
    paddingBottom: 40,
  },

  // Hero
  heroSection: { 
    alignItems: 'center', 
    paddingTop: 110, // space for transparent header
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  imageFrame: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    marginBottom: 16,
  },
  petImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  name: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8 },
  typeBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  typeText: { fontWeight: '700', fontSize: 12, textTransform: 'uppercase' },

  // Stats
  statsRow: { 
    flexDirection: 'row', 
    gap: 10, 
    marginHorizontal: 20, 
    marginBottom: 24 
  },
  statBox: { 
    flex: 1, 
    alignItems: 'center', 
    padding: 14, 
    borderRadius: 16, 
    borderWidth: 1,
    elevation: 2,
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  statNum: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },

  // Section
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginLeft: 8 },

  // Records card
  recordsCard: { 
    borderRadius: 20, 
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 4,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  emptyRecords: { 
    alignItems: 'center', 
    padding: 30, 
    gap: 10 
  },
  emptyText: { fontSize: 14, textAlign: 'center' },
  recordRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  statusDot: { 
    width: 8, height: 8, 
    borderRadius: 4, 
    marginRight: 12 
  },
  recordInfo: { flex: 1 },
  recordTitle: { fontSize: 15, fontWeight: '600' },
  recordDate: { fontSize: 12, marginTop: 2 },
  statusBadge: { 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 8 
  },
  statusText: { fontSize: 11, fontWeight: '700' },

  // Actions
  actions: { 
    paddingHorizontal: 20, 
    gap: 12,
  },
  editBtn: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  editBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  deleteBtn: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: { color: '#ff4d4d', fontWeight: 'bold', fontSize: 16 },
});