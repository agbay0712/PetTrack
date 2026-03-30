import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { uploadPetImage, addPet } from '../../data/petStore';
import { useTheme } from '../../data/themeContext';

export default function AddPetScreen() {
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { colors } = useTheme();
  const router = useRouter();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name || !breed) {
      Alert.alert("Missing Info", "Please provide a name and breed");
      return;
    }

    setLoading(true);
    try {
      let imageUrl = "";
      if (image) {
        imageUrl = await uploadPetImage(image, name);
      }
      
      await addPet(name, breed, "Dog", imageUrl);
      
      Alert.alert("Success", "Pet added!");
      setName('');
      setBreed('');
      setImage(null);
      router.push('/(tabs)'); // Go back to the home list
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container]}>
      <TouchableOpacity onPress={pickImage} style={[styles.imageBtn, { backgroundColor: colors.card }]}>
        {image ? (
          <Image source={{ uri: image }} style={styles.fullImage} />
        ) : (
          <Text style={{ color: colors.subtext }}>Tap to add photo</Text>
        )}
      </TouchableOpacity>

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
        placeholder="Pet Name"
        placeholderTextColor={colors.subtext}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
        placeholder="Breed"
        placeholderTextColor={colors.subtext}
        value={breed}
        onChangeText={setBreed}
      />

      <TouchableOpacity 
        style={[styles.saveBtn, { backgroundColor: colors.primary }]} 
        onPress={handleSave}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Save Pet</Text>}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'transparent' },
  imageBtn: { height: 200, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 20, overflow: 'hidden' },
  fullImage: { width: '100%', height: '100%' },
  input: { padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
  saveBtn: { padding: 18, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});