import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://aykuudxjflvrbyxfbhxk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF5a3V1ZHhqZmx2cmJ5eGZiaHhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2ODIwNDEsImV4cCI6MjA5MDI1ODA0MX0.tYUO0zLdvahMAoU8UO9HqsGdC1Fz0gmmMeEiZLt1Ccs';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});