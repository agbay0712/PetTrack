import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ScrollView, Platform, ImageBackground, Dimensions, Alert 
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { supabase } from '../../config/supabase';
import { addReminder } from '../../data/petStore';
import { useTheme } from '../../data/themeContext';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';

const { width, height } = Dimensions.get('window');

export default function AddReminderScreen() {
  const [title, setTitle] = useState('');
  const [petId, setPetId] = useState('');
  const [pets, setPets] = useState<any[]>([]);
  const [category, setCategory] = useState('General');
  const [frequency, setFrequency] = useState('none');
  const { colors } = useTheme();
  const router = useRouter();
  const [date, setDate] = useState(new Date());
  const [showIOSPicker, setShowIOSPicker] = useState(false);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    const { data } = await supabase.from('pets').select('id, name');
    if (data) {
      setPets(data);
      if (data.length > 0) setPetId(data[0].id);
    }
  };

  // --- PICKER LOGIC ---
  const openAndroidPicker = () => {
    DateTimePickerAndroid.open({
      value: date,
      mode: 'date',
      onChange: (event, selectedDate) => {
        if (event.type === 'dismissed' || !selectedDate) return;
        DateTimePickerAndroid.open({
          value: selectedDate,
          mode: 'time',
          is24Hour: false,
          onChange: (timeEvent, selectedTime) => {
            if (timeEvent.type === 'dismissed' || !selectedTime) return;
            setDate(selectedTime);
          },
        });
      },
    });
  };

  const handleDatePress = () => {
    if (Platform.OS === 'android') {
      openAndroidPicker();
    } else {
      setShowIOSPicker(true);
    }
  };

  // --- SAVE LOGIC ---
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title for the reminder");
      return;
    }

    try {
      // 1. Save to Supabase
      await addReminder(petId, title, date, category);

      // 2. Handle Notifications
      if (frequency === 'monthly') {
        const promises = Array.from({ length: 12 }, (_, i) => {
          const futureDate = new Date(date);
          futureDate.setMonth(futureDate.getMonth() + i);
          if (futureDate < new Date()) return Promise.resolve();

          return Notifications.scheduleNotificationAsync({
            content: {
              title: `Pet Reminder: ${title}`,
              body: `It's time for ${title}!`,
              data: { petId },
              sound: true,
            },
            trigger: {
              type: SchedulableTriggerInputTypes.DATE,
              date: futureDate,
            },
          });
        });
        await Promise.all(promises);
      } else {
        let trigger: any;
        if (frequency === 'none') {
          trigger = { type: SchedulableTriggerInputTypes.DATE, date: date };
        } else if (frequency === 'daily') {
          trigger = { 
            type: SchedulableTriggerInputTypes.DAILY, 
            hour: date.getHours(), 
            minute: date.getMinutes(), 
            repeats: true 
          };
        } else if (frequency === 'weekly') {
          trigger = { 
            type: SchedulableTriggerInputTypes.WEEKLY, 
            weekday: date.getDay() + 1, 
            hour: date.getHours(), 
            minute: date.getMinutes(), 
            repeats: true 
          };
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Pet Reminder: ${title}`,
            body: `It's time for ${title}!`,
            data: { petId },
            sound: true,
          },
          trigger,
        });
      }

      // 3. Redirect to Reminders list instead of back
      router.replace('/(tabs)/reminders'); 
      
    } catch (error) {
      console.error('Save Error:', error);
      Alert.alert("Error", "Something went wrong saving your reminder.");
    }
  };

  return (
    <ImageBackground 
      source={require('../../assets/pet-bg.jpg')} 
      style={styles.fullScreenBg}
      resizeMode="repeat"
    >
      {/* Semi-transparent tint to make content readable over the pattern */}
      <View style={[styles.overlay, { backgroundColor: colors.background + 'EE' }]}>
        <Stack.Screen options={{ title: 'New Reminder' }} />
        
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={[styles.label, { color: colors.subtext }]}>Select Pet</Text>
          <View style={[styles.pickerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Picker
              selectedValue={petId}
              onValueChange={(itemValue) => setPetId(itemValue)}
              style={{ color: colors.text }}
            >
              {pets.map(pet => (
                <Picker.Item key={pet.id} label={pet.name} value={pet.id} />
              ))}
            </Picker>
          </View>

          <Text style={[styles.label, { color: colors.subtext }]}>Reminder Title</Text>
          <TextInput
            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
            placeholder="e.g., Anti-rabies Vaccine"
            placeholderTextColor={colors.subtext}
            value={title}
            onChangeText={setTitle}
          />

          <Text style={[styles.label, { color: colors.subtext }]}>Repeat Frequency</Text>
          <View style={[styles.pickerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Picker
              selectedValue={frequency}
              onValueChange={(itemValue) => setFrequency(itemValue)}
              style={{ color: colors.text }}
            >
              <Picker.Item label="One-time Only" value="none" />
              <Picker.Item label="Every Day" value="daily" />
              <Picker.Item label="Every Week" value="weekly" />
              <Picker.Item label="Every Month" value="monthly" />
            </Picker>
          </View>

          <Text style={[styles.label, { color: colors.subtext }]}>Date & Time</Text>
          <TouchableOpacity
            style={[styles.input, { justifyContent: 'center', borderColor: colors.border, backgroundColor: colors.card }]}
            onPress={handleDatePress}
          >
            <Text style={{ color: colors.text }}>{date.toLocaleString()}</Text>
          </TouchableOpacity>

          {/* iOS Picker handling */}
          {Platform.OS === 'ios' && showIOSPicker && (
            <View style={[styles.iosPickerWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <DateTimePicker
                value={date}
                mode="datetime"
                display="spinner"
                onChange={(_e, d) => d && setDate(d)}
                textColor={colors.text}
              />
              <TouchableOpacity onPress={() => setShowIOSPicker(false)} style={styles.confirmBtn}>
                <Text style={{color: colors.primary, fontWeight: 'bold'}}>Done</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: title.trim() ? 1 : 0.6 }]}
            onPress={handleSave}
            disabled={!title.trim()}
          >
            <Text style={styles.saveBtnText}>Save Reminder</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fullScreenBg: { flex: 1, width: width, height: height },
  overlay: { flex: 1 },
  container: { padding: 20, paddingTop: 100 },
  label: { fontSize: 13, marginBottom: 8, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  pickerBox: { borderRadius: 16, borderWidth: 1, marginBottom: 20, overflow: 'hidden' },
  input: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 20, fontSize: 16 },
  iosPickerWrap: { borderRadius: 16, borderWidth: 1, marginBottom: 20, padding: 10 },
  confirmBtn: { alignSelf: 'flex-end', padding: 10 },
  saveBtn: { padding: 20, borderRadius: 18, alignItems: 'center', marginTop: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, shadowOffset: {width: 0, height: 4} },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
});