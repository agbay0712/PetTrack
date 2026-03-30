import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Image, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
// REMOVED Firebase imports - we use Supabase now
import { supabase } from '../../../config/supabase'; 
import { uploadPetImage } from '../../../data/petStore';
import { useTheme } from '../../../data/themeContext';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

export default function EditPetScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPet = async () => {
      try {
        const { data, error } = await supabase
          .from('pets')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;

        if (data) {
          setName(data.name);
          setBreed(data.breed);
          setImageUri(data.image_url);
        }
      } catch (e: any) {
        Alert.alert("Error", "Could not load pet data.");
      } finally {
        setLoading(false);
      }
    };
    loadPet();
  }, [id]);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      let finalUrl = imageUri;

      // Check if the user picked a NEW image (it will be a local file path)
      if (imageUri && (imageUri.startsWith('file') || imageUri.startsWith('content'))) {
        finalUrl = await uploadPetImage(imageUri, name);
      }

      // Update the record in Supabase
      const { error } = await supabase
        .from('pets')
        .update({ 
          name, 
          breed, 
          image_url: finalUrl 
        })
        .eq('id', id);

      if (error) throw error;

      Alert.alert("Success", "Profile updated!");
      router.back();
    } catch (e: any) {
      Alert.alert("Error", "Update failed: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );

  return (
    <ScrollView style={[styles.container]}>
      <Stack.Screen options={{ title: 'Edit Pet' }} />
      
      <TouchableOpacity style={[styles.imagePicker, { borderColor: colors.border }]} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera" size={40} color={colors.subtext} />
          </View>
        )}
      </TouchableOpacity>

      <Text style={[styles.label, { color: colors.subtext }]}>Pet Name</Text>
      <TextInput 
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]} 
        value={name} 
        onChangeText={setName} 
        placeholder="Enter name"
      />

      <Text style={[styles.label, { color: colors.subtext }]}>Breed</Text>
      <TextInput 
        style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]} 
        value={breed} 
        onChangeText={setBreed} 
        placeholder="Enter breed"
      />

      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: colors.primary }]} 
        onPress={handleUpdate}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>Update Pet</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: 'transparent' },
  imagePicker: { alignSelf: 'center', marginBottom: 30, overflow: 'hidden' },
  imagePreview: { width: 150, height: 150, borderRadius: 75 },
  placeholder: { width: 150, height: 150, borderRadius: 75, borderWidth: 1, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center' },
  label: { fontSize: 14, marginBottom: 5, marginLeft: 5 },
  input: { borderWidth: 1, borderRadius: 12, padding: 15, marginBottom: 20, fontSize: 16 },
  btn: { padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 }
});