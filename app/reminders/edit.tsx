import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Platform, Alert, ActivityIndicator
} from 'react-native';
import { useRouter, Stack, useLocalSearchParams } from 'expo-router';
import { supabase } from '../../config/supabase';
import { useTheme } from '../../data/themeContext';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';

export default function EditReminderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [petId, setPetId] = useState('');
  const [pets, setPets] = useState<any[]>([]);
  const [category, setCategory] = useState('General');
  const [frequency, setFrequency] = useState('none');
  const [date, setDate] = useState(new Date());
  const [showIOSPicker, setShowIOSPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPets();
    fetchReminder();
  }, []);

  const fetchPets = async () => {
    const { data } = await supabase.from('pets').select('id, name');
    if (data) setPets(data);
  };

  const fetchReminder = async () => {
    try {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setTitle(data.title);
      setPetId(data.pet_id);
      setCategory(data.category || 'General');
      setFrequency(data.frequency || 'none');
      setDate(new Date(data.due_date));
    } catch (e) {
      Alert.alert("Error", "Could not load reminder.");
      router.back();
    } finally {
      setLoading(false);
    }
  };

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

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title.");
      return;
    }

    setSaving(true);
    try {
      // Update in Supabase
      const { error } = await supabase
        .from('reminders')
        .update({
          title,
          pet_id: petId,
          category,
          frequency,
          due_date: date.toISOString(),
          completed: false, // reset to pending on edit
        })
        .eq('id', id);

      if (error) throw error;

      // Reschedule notification (cancel old ones first if you store the id)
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
            trigger: { type: SchedulableTriggerInputTypes.DATE, date: futureDate },
          });
        });
        await Promise.all(promises);
      } else {
        let trigger: any;
        if (frequency === 'none') {
          trigger = { type: SchedulableTriggerInputTypes.DATE, date };
        } else if (frequency === 'daily') {
          trigger = { type: SchedulableTriggerInputTypes.DAILY, hour: date.getHours(), minute: date.getMinutes() };
        } else if (frequency === 'weekly') {
          trigger = { type: SchedulableTriggerInputTypes.WEEKLY, weekday: date.getDay() + 1, hour: date.getHours(), minute: date.getMinutes() };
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

      router.replace('/(tabs)/reminders');
    } catch (error) {
      console.error('Save Error:', error);
      Alert.alert("Error", "Something went wrong saving your reminder.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Edit Reminder' }} />

      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Text style={[styles.label, { color: colors.subtext }]}>Select Pet</Text>
        <View style={[styles.pickerBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Picker
            selectedValue={petId}
            onValueChange={(val) => setPetId(val)}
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
            onValueChange={(val) => setFrequency(val)}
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
          onPress={() => Platform.OS === 'android' ? openAndroidPicker() : setShowIOSPicker(true)}
        >
          <Text style={{ color: colors.text }}>{date.toLocaleString()}</Text>
        </TouchableOpacity>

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
              <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Done</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary, opacity: title.trim() ? 1 : 0.6 }]}
          onPress={handleSave}
          disabled={!title.trim() || saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Update Reminder</Text>
          }
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  scrollContent: { padding: 20, paddingTop: 20 },
  label: { fontSize: 13, marginBottom: 8, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  pickerBox: { borderRadius: 16, borderWidth: 1, marginBottom: 20, overflow: 'hidden' },
  input: { padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 20, fontSize: 16 },
  iosPickerWrap: { borderRadius: 16, borderWidth: 1, marginBottom: 20, padding: 10 },
  confirmBtn: { alignSelf: 'flex-end', padding: 10 },
  saveBtn: { padding: 20, borderRadius: 18, alignItems: 'center', marginTop: 20, elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, shadowOffset: { width: 0, height: 4 } },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
});