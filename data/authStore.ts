import { supabase } from '../config/supabase';

// Register User
export const registerUser = async (email: string, password: string, name: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name, // This saves the name to the user's profile metadata
      },
    },
  });

  if (error) throw error;
  return data.user;
};

// Login User
export const loginUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data.user;
};

// Logout User
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};