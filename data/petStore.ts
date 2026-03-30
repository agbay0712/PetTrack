import { supabase } from '../config/supabase';

export interface Pet {
  id?: string;
  name: string;
  breed: string;
  type: string;
  image_url?: string | null;
  user_id?: string;
  created_at?: string;
}

// FETCH ALL PETS FOR LOGGED IN USER
export const getPets = async () => {
  const { data, error } = await supabase
    .from('pets')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Fetch Error:", error.message);
    throw error;
  }
  return data as Pet[];
};

// UPLOAD PHOTO TO STORAGE
export const uploadPetImage = async (uri: string, petName: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Auth required");

  const fileExt = uri.split('.').pop();
  const fileName = `${user.id}/${Date.now()}.${fileExt}`;
  
  const formData = new FormData();
  formData.append('file', {
    uri,
    name: fileName,
    type: `image/${fileExt}`,
  } as any);

  const { error: uploadError } = await supabase.storage
    .from('pet-photos')
    .upload(fileName, formData);

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage
    .from('pet-photos')
    .getPublicUrl(fileName);

  return publicUrl;
};

// ADD NEW PET
export const addPet = async (name: string, breed: string, type: string, imageUrl: string) => {
  // Get the current user's ID directly from the auth session
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User session not found. Please log in again.");
  }

  const { data, error } = await supabase
    .from('pets')
    .insert([
      { 
        name: name, 
        breed: breed, 
        type: type, 
        image_url: imageUrl, 
        user_id: user.id // This MUST be the user.id from the auth service
      }
    ])
    .select(); // Adding .select() helps debug by returning the new row

  if (error) {
    console.error("Policy Violation Details:", error);
    throw error;
  }

  return data;
};

export const deletePet = async (id: string, imageUrl: string | null) => {
  // 1. Delete the image from storage if it exists
  if (imageUrl) {
    const fileName = imageUrl.split('/').pop(); // Extracts the filename from the URL
    if (fileName) {
      await supabase.storage
        .from('pet-photos')
        .remove([fileName]);
    }
  }

  // 2. Delete the record from the database
  const { error } = await supabase
    .from('pets')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const getReminders = async () => {
  const { data, error } = await supabase
    .from('reminders')
    .select(`
      *,
      pets (
        name,
        image_url
      )
    `)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return data;
};

export const addReminder = async (petId: string, title: string, date: Date, category: string) => {
  const { data: { user } } = await supabase.auth.getUser();
  
  const { error } = await supabase
    .from('reminders')
    .insert([{
      pet_id: petId,
      user_id: user?.id,
      title: title,
      due_date: date.toISOString(),
      category: category
    }]);

  if (error) throw error;
};