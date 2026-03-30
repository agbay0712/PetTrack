import React, { useEffect, useState } from 'react';
import { Platform, ImageBackground, StyleSheet, View, Dimensions } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { supabase } from '../config/supabase';
import { ThemeProvider, useTheme } from '../data/themeContext';
import { Session } from '@supabase/supabase-js';
import * as Notifications from 'expo-notifications';

const { width, height } = Dimensions.get('window');

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function RootContent() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const { isDark } = useTheme(); // ← use isDark directly, not colors.background
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const setupNotifications = async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();

      if (existingStatus !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        });
      }
    };

    setupNotifications();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!initialized) return;
    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, initialized, segments]);

  // Derived directly from isDark — no string comparison, no race condition
  const overlayColor = isDark
    ? 'rgba(18, 18, 18, 0.82)'
    : 'rgba(255, 255, 255, 0.82)';

  return (
    <ImageBackground
      source={require('../assets/pet-bg.jpg')}
      style={styles.fullScreen}
      resizeMode="repeat"
      imageStyle={{ opacity: 0.4 }} // ← controls how visible the bg pattern is
    >
      <View style={[styles.overlay, { backgroundColor: overlayColor }]}>
        <Slot />
      </View>
    </ImageBackground>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    width: width,
    height: height,
  },
  overlay: {
    flex: 1,
  },
});