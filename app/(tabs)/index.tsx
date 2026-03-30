import { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { useRouter, useFocusEffect, Stack } from 'expo-router';
import { getPets, Pet } from '../../data/petStore';
import { useTheme } from '../../data/themeContext';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const loadData = async () => {
    try {
      const data = await getPets();
      setPets(data);
    } catch (e) {
      console.log("Error loading pets");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{
        title: 'My Pets',
        headerRight: () => (
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/add')}
            style={[styles.addButton, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.addButtonText}>+ New</Text>
          </TouchableOpacity>
        ),
      }} />

      <FlatList
        data={pets}
        keyExtractor={(item) => item.id!}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="paw" size={60} color={colors.primary} style={{ opacity: 0.4, marginBottom: 16 }} />
            <Text style={[styles.emptyText, { color: colors.text }]}>No pets yet</Text>
            <Text style={{ color: colors.subtext, fontSize: 13, marginTop: 4 }}>
              Tap + New to add your first pet.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                // stronger shadow in light mode, subtle in dark
                shadowColor: isDark ? '#000' : '#6C63FF',
                borderColor: isDark ? colors.border : 'rgba(108, 99, 255, 0.15)',
              }
            ]}
            onPress={() => router.push(`/pet/${item.id}`)}
            activeOpacity={0.85}
          >
            {/* Left accent bar */}
            <View style={[styles.accentBar, { backgroundColor: colors.primary }]} />

            {/* PET IMAGE */}
            <View style={[styles.imageFrame, { backgroundColor: colors.border }]}>
              {item.image_url ? (
                <Image source={{ uri: item.image_url }} style={styles.petImage} />
              ) : (
                <View style={[styles.placeholder, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="paw" size={30} color={colors.primary} />
                </View>
              )}
            </View>

            {/* PET INFO */}
            <View style={styles.info}>
              <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.breed, { color: colors.subtext }]}>{item.breed}</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  listContent: {
    padding: 16,
    paddingTop: 20,
    paddingBottom: 30,
  },
  addButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginRight: 15,
  },
  addButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  card: {
    flexDirection: 'row',
    borderRadius: 20,
    marginBottom: 14,
    alignItems: 'center',
    paddingVertical: 12,
    paddingRight: 16,
    overflow: 'hidden',
    borderWidth: 1,
    // stronger elevation for more separation from bg
    elevation: 6,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  // colored left bar for visual pop
  accentBar: {
    width: 4,
    height: '70%',
    borderRadius: 4,
    marginHorizontal: 10,
  },
  imageFrame: {
    width: 65,
    height: 65,
    borderRadius: 33,
    overflow: 'hidden',
  },
  petImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
  },
  breed: {
    fontSize: 13,
    marginTop: 3,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 120,
  },
  emptyText: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
});