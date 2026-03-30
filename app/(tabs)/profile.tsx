import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, SafeAreaView, ScrollView, Image, FlatList } from 'react-native';
import { supabase } from '../../config/supabase';
import { useTheme } from '../../data/themeContext';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

// Cartoonish Avatar Options - Humans and Dogs
const AVATAR_OPTIONS = [
  // HUMANS (Adventurer Style)
  'https://api.dicebear.com/8.x/adventurer/png?seed=Felix',
  'https://api.dicebear.com/8.x/adventurer/png?seed=Aneka',
  'https://api.dicebear.com/8.x/adventurer/png?seed=Daisy',
  'https://api.dicebear.com/8.x/adventurer/png?seed=Lucky',
  // DOGS (Thumbs/Minimal Style)
  'https://api.dicebear.com/8.x/thumbs/png?seed=Max&backgroundColor=f88c6b',
  'https://api.dicebear.com/8.x/thumbs/png?seed=Buddy&backgroundColor=ffd5dc',
  'https://api.dicebear.com/8.x/thumbs/png?seed=Chloe&backgroundColor=f0d2c8',
];

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const [userEmail, setUserEmail] = useState<string | null>('Loading...');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUserEmail(user?.email || 'Pet Parent');
        
        // FUTURE: If you save avatar to metadata, fetch it here:
        // const avatarUrl = user?.user_metadata?.avatar_url;
        // if (avatarUrl) setSelectedAvatar(avatarUrl);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const updateAvatar = async (url: string) => {
    setSelectedAvatar(url);
    // OPTIONAL: Save this choice to Supabase metadata so it persists
    // await supabase.auth.updateUser({ data: { avatar_url: url } });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerTitle: "My Profile", headerShadowVisible: false }} />
      
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ACCOUNT HEADER */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: selectedAvatar }} style={[styles.mainAvatar, { borderColor: colors.primary }]} />
          <Text style={[styles.userName, { color: colors.text }]}>{userEmail}</Text>
          <Text style={[styles.userStatus, { color: colors.subtext }]}>Active Pet Parent</Text>
        </View>

        {/* AVATAR SELECTOR SECTION */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.subtext }]}>CHOOSE YOUR AVATAR</Text>
          <FlatList 
            horizontal
            showsHorizontalScrollIndicator={false}
            data={AVATAR_OPTIONS}
            keyExtractor={(item) => item}
            contentContainerStyle={{ paddingVertical: 10 }}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => updateAvatar(item)}>
                <Image 
                  source={{ uri: item }} 
                  style={[
                    styles.avatarOption, 
                    { borderColor: selectedAvatar === item ? colors.primary : 'transparent' }
                  ]} 
                />
              </TouchableOpacity>
            )}
          />
        </View>

        {/* SETTINGS SECTION */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.subtext }]}>PREFERENCES</Text>
          
          <View style={[styles.row, { backgroundColor: colors.card }]}>
            <View style={styles.rowLeft}>
              <Ionicons name={isDark ? "moon" : "sunny"} size={22} color={colors.primary} />
              <Text style={[styles.rowText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch 
              value={isDark} 
              onValueChange={toggleTheme} 
              trackColor={{ false: "#767577", true: colors.primary }}
            />
          </View>
        </View>

        {/* ACCOUNT ACTION BUTTONS */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.subtext }]}>ACCOUNT</Text>
          
          <TouchableOpacity 
            style={[styles.row, { backgroundColor: colors.card }]} 
            onPress={handleLogout}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="log-out-outline" size={22} color="#ff4d4d" />
              <Text style={[styles.rowText, { color: "#ff4d4d" }]}>Log Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.border} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20 },
  profileHeader: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  mainAvatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 3, marginBottom: 15 },
  userName: { fontSize: 20, fontWeight: 'bold', letterSpacing: -0.5 },
  userStatus: { fontSize: 14, marginTop: 4 },
  
  section: { marginBottom: 35 },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', marginBottom: 15, marginLeft: 5, textTransform: 'uppercase' },
  
  avatarOption: { width: 66, height: 66, borderRadius: 33, marginRight: 15, borderWidth: 3 },
  
  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    padding: 18, 
    borderRadius: 20,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  rowText: { fontSize: 16, fontWeight: '600', marginLeft: 12 },
});