import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../data/themeContext';

export default function TabLayout() {
  const { colors } = useTheme();

    return (
      <Tabs screenOptions={{
        // ✅ This is the critical part: 
        // Making the 'scene' (the area where the content is) transparent
        sceneStyle: { backgroundColor: 'transparent' }, 
        
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.subtext,
        
        // ✅ If you want to see the background behind the header, make this transparent too
        headerStyle: { backgroundColor: colors.card }, 
        headerTintColor: colors.text,
      }}>

        <Tabs.Screen
        name="index"
        options={{
          title: 'My Pets',
          tabBarIcon: ({ color }) => <Ionicons name="paw" size={24} color={color} />,
        }}
      />
      
      {/* HIDE THE ADD TAB FROM THE BOTTOM BAR */}
      <Tabs.Screen
        name="add"
        options={{
          href: null, // This hides it from the bottom bar
        }}
      />

      <Tabs.Screen
        name="reminders"
        options={{
          title: 'Reminders',
          tabBarIcon: ({ color }) => <Ionicons name="notifications" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color }) => <Ionicons name="book-outline" size={24} color={color} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person" size={24} color={color} />,
        }}
      />

    </Tabs>
  );
}