import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../data/themeContext';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import YoutubeIframe from 'react-native-youtube-iframe';

const FUN_FACTS = [
    "A dog's nose print is unique, much like a human's fingerprint!",
    "Dogs can understand up to 250 words and gestures.",
    "A dog's sense of smell is 40x better than humans.",
    "Puppies are born blind, deaf, and toothless.",
    "Dogs dream just like humans do!",
    "The Basenji dog is known as the 'barkless dog' because it doesn't bark, but it can yodel!",
    "Dogs have three eyelids: an upper lid, a lower lid, and a third lid called a nictitating membrane.",
    "The Greyhound is the fastest dog breed, capable of reaching speeds up to 45 mph.",
];

const FAMOUS_BREEDS = [
  { id: 1, name: 'Labrador Retriever', group: 'Sporting', origin: 'Canada', life_span: '10-12 years', weight: '25-36 kg', temperament: 'Friendly, Active, Outgoing', bred_for: 'Water retrieving', aggression: 'Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/labrador/images/random' },
  { id: 2, name: 'German Shepherd', group: 'Herding', origin: 'Germany', life_span: '9-13 years', weight: '22-40 kg', temperament: 'Confident, Courageous, Smart', bred_for: 'Herding, Guard dog', aggression: 'Medium', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/german/images/random' },
  { id: 3, name: 'Golden Retriever', group: 'Sporting', origin: 'Scotland', life_span: '10-12 years', weight: '25-34 kg', temperament: 'Intelligent, Friendly, Reliable', bred_for: 'Retrieving game', aggression: 'Very Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/retriever/golden/images/random' },
  { id: 4, name: 'French Bulldog', group: 'Non-Sporting', origin: 'France', life_span: '10-12 years', weight: '8-13 kg', temperament: 'Playful, Adaptable, Smart', bred_for: 'Companion', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/bulldog/french/images/random' },
  { id: 5, name: 'Bulldog', group: 'Non-Sporting', origin: 'England', life_span: '8-10 years', weight: '18-25 kg', temperament: 'Docile, Willful, Friendly', bred_for: 'Bull baiting', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/bulldog/english/images/random' },
  { id: 6, name: 'Poodle', group: 'Non-Sporting', origin: 'Germany', life_span: '12-15 years', weight: '20-32 kg', temperament: 'Intelligent, Active, Alert', bred_for: 'Water retrieving', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/poodle/standard/images/random' },
  { id: 7, name: 'Beagle', group: 'Hound', origin: 'England', life_span: '12-15 years', weight: '9-11 kg', temperament: 'Curious, Merry, Friendly', bred_for: 'Rabbit hunting', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/beagle/images/random' },
  { id: 8, name: 'Rottweiler', group: 'Working', origin: 'Germany', life_span: '8-10 years', weight: '35-60 kg', temperament: 'Loyal, Loving, Confident', bred_for: 'Cattle herding, Guard', aggression: 'Medium-High', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/rottweiler/images/random' },
  { id: 9, name: 'Yorkshire Terrier', group: 'Toy', origin: 'England', life_span: '13-16 years', weight: '2-3 kg', temperament: 'Bold, Confident, Intelligent', bred_for: 'Rat hunting', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/terrier/yorkshire/images/random' },
  { id: 10, name: 'Dachshund', group: 'Hound', origin: 'Germany', life_span: '12-16 years', weight: '7-15 kg', temperament: 'Stubborn, Playful, Curious', bred_for: 'Badger hunting', aggression: 'Low-Medium', loyalty: 'High', image: 'https://dog.ceo/api/breed/dachshund/images/random' },
  { id: 11, name: 'Siberian Husky', group: 'Working', origin: 'Russia', life_span: '12-14 years', weight: '16-27 kg', temperament: 'Outgoing, Mischievous, Loyal', bred_for: 'Sled pulling', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/husky/images/random' },
  { id: 12, name: 'Doberman Pinscher', group: 'Working', origin: 'Germany', life_span: '10-13 years', weight: '27-45 kg', temperament: 'Energetic, Alert, Loyal', bred_for: 'Guard dog', aggression: 'Medium-High', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/doberman/images/random' },
  { id: 13, name: 'Great Dane', group: 'Working', origin: 'Germany', life_span: '7-10 years', weight: '45-90 kg', temperament: 'Friendly, Patient, Dependable', bred_for: 'Boar hunting', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/dane/great/images/random' },
  { id: 14, name: 'Shih Tzu', group: 'Toy', origin: 'China', life_span: '10-16 years', weight: '4-7 kg', temperament: 'Affectionate, Playful, Outgoing', bred_for: 'Companion', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/shihtzu/images/random' },
  { id: 15, name: 'Boxer', group: 'Working', origin: 'Germany', life_span: '10-12 years', weight: '25-32 kg', temperament: 'Fun-loving, Bright, Active', bred_for: 'Guard, Bull baiting', aggression: 'Medium', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/boxer/images/random' },
  { id: 16, name: 'Australian Shepherd', group: 'Herding', origin: 'USA', life_span: '12-15 years', weight: '16-32 kg', temperament: 'Smart, Work-oriented, Exuberant', bred_for: 'Livestock herding', aggression: 'Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/australian/shepherd/images/random' },
  { id: 17, name: 'Cavalier King Charles Spaniel', group: 'Toy', origin: 'England', life_span: '12-15 years', weight: '5-8 kg', temperament: 'Gentle, Affectionate, Graceful', bred_for: 'Companion', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/spaniel/cocker/images/random' },
  { id: 18, name: 'Maltese', group: 'Toy', origin: 'Malta', life_span: '12-15 years', weight: '2-4 kg', temperament: 'Gentle, Playful, Charming', bred_for: 'Companion', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/maltese/images/random' },
  { id: 19, name: 'Border Collie', group: 'Herding', origin: 'Scotland', life_span: '12-15 years', weight: '14-20 kg', temperament: 'Energetic, Keen, Alert', bred_for: 'Sheep herding', aggression: 'Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/collie/border/images/random' },
  { id: 20, name: 'Pomeranian', group: 'Toy', origin: 'Germany', life_span: '12-16 years', weight: '1-3 kg', temperament: 'Lively, Bold, Inquisitive', bred_for: 'Companion', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/pomeranian/images/random' },
  { id: 21, name: 'Chihuahua', group: 'Toy', origin: 'Mexico', life_span: '12-20 years', weight: '1-3 kg', temperament: 'Charming, Graceful, Sassy', bred_for: 'Companion', aggression: 'Medium', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/chihuahua/images/random' },
  { id: 22, name: 'Pug', group: 'Toy', origin: 'China', life_span: '12-15 years', weight: '6-8 kg', temperament: 'Charming, Mischievous, Loving', bred_for: 'Companion', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/pug/images/random' },
  { id: 23, name: 'Cocker Spaniel', group: 'Sporting', origin: 'England', life_span: '10-14 years', weight: '7-14 kg', temperament: 'Gentle, Smart, Happy', bred_for: 'Bird flushing', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/spaniel/cocker/images/random' },
  { id: 24, name: 'Weimaraner', group: 'Sporting', origin: 'Germany', life_span: '10-13 years', weight: '23-36 kg', temperament: 'Friendly, Fearless, Obedient', bred_for: 'Hunting large game', aggression: 'Medium', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/weimaraner/images/random' },
  { id: 25, name: 'Akita', group: 'Working', origin: 'Japan', life_span: '10-13 years', weight: '32-45 kg', temperament: 'Courageous, Dignified, Loyal', bred_for: 'Large game hunting', aggression: 'Medium-High', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/akita/images/random' },
  { id: 26, name: 'Samoyed', group: 'Working', origin: 'Russia', life_span: '12-14 years', weight: '16-30 kg', temperament: 'Adaptable, Friendly, Gentle', bred_for: 'Herding reindeer, Sled pulling', aggression: 'Very Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/samoyed/images/random' },
  { id: 27, name: 'Shiba Inu', group: 'Non-Sporting', origin: 'Japan', life_span: '13-16 years', weight: '8-11 kg', temperament: 'Alert, Active, Attentive', bred_for: 'Hunting small game', aggression: 'Medium', loyalty: 'High', image: 'https://dog.ceo/api/breed/shiba/images/random' },
  { id: 28, name: 'Bernese Mountain Dog', group: 'Working', origin: 'Switzerland', life_span: '6-8 years', weight: '32-52 kg', temperament: 'Affectionate, Loyal, Intelligent', bred_for: 'Drafting, Herding', aggression: 'Very Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/mountain/bernese/images/random' },
  { id: 29, name: 'Corgi (Pembroke)', group: 'Herding', origin: 'Wales', life_span: '12-13 years', weight: '10-14 kg', temperament: 'Playful, Tenacious, Friendly', bred_for: 'Cattle herding', aggression: 'Low', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/corgi/cardigan/images/random' },
  { id: 30, name: 'Alaskan Malamute', group: 'Working', origin: 'USA', life_span: '10-14 years', weight: '34-39 kg', temperament: 'Playful, Devoted, Friendly', bred_for: 'Sled hauling', aggression: 'Low', loyalty: 'High', image: 'https://dog.ceo/api/breed/malamute/images/random' },
  { id: 31, name: 'Belgian Malinois', group: 'Herding', origin: 'Belgium', life_span: '12-14 years', weight: '20-30 kg', temperament: 'Confident, Smart, Hardworking', bred_for: 'Herding, Police work', aggression: 'Medium-High', loyalty: 'Very High', image: 'https://dog.ceo/api/breed/malinois/images/random' },
];

const VIDEOS = [
  { id: 'v1', title: 'Top 10 Most Loyal Dog Breeds', category: 'Breed Spotlights', videoId: 'mhepVVOmgV0', thumbnail: 'https://img.youtube.com/vi/mhepVVOmgV0/hqdefault.jpg' },
  { id: 'v2', title: 'Funniest Dog Moments Compilation', category: 'Cute & Funny', videoId: '-AdteE-KuIg', thumbnail: 'https://img.youtube.com/vi/-AdteE-KuIg/hqdefault.jpg' },
  { id: 'v3', title: '5 Basic Dog Training Commands', category: 'Training Tips', videoId: '76TCrr-Pt6E', thumbnail: 'https://img.youtube.com/vi/76TCrr-Pt6E/hqdefault.jpg' },
  { id: 'v4', title: 'How to Groom Your Dog at Home', category: 'Care & Grooming', videoId: '3GIbxJJMbCw', thumbnail: 'https://img.youtube.com/vi/3GIbxJJMbCw/hqdefault.jpg' },
  { id: 'v5', title: 'German Shepherd — Breed Spotlight', category: 'Breed Spotlights', videoId: '7iZNDOtRFJ4', thumbnail: 'https://img.youtube.com/vi/7iZNDOtRFJ4/hqdefault.jpg' },
  { id: 'v6', title: 'Cute Puppies Being Adorable', category: 'Cute & Funny', videoId: 'VAH-ixdFWFs', thumbnail: 'https://img.youtube.com/vi/VAH-ixdFWFs/hqdefault.jpg' },
  { id: 'v7', title: 'How to Stop Leash Pulling', category: 'Training Tips', videoId: 'v1ftuJIJjTw', thumbnail: 'https://img.youtube.com/vi/v1ftuJIJjTw/hqdefault.jpg' },
  { id: 'v8', title: '14 Signs Your Dog Doesn’t Love You (Even if You Think They Do', category: 'Awareness', videoId: 'AuRv0Vu55nA', thumbnail: 'https://img.youtube.com/vi/AuRv0Vu55nA/hqdefault.jpg' },
];

const VIDEO_CATEGORIES = ['All', 'Breed Spotlights', 'Cute & Funny', 'Training Tips', 'Care & Grooming'];

const AGGRESSION_COLOR: Record<string, string> = {
  'Very Low': '#4CAF50',
  'Low': '#8BC34A',
  'Low-Medium': '#FFC107',
  'Medium': '#FF9800',
  'Medium-High': '#FF5722',
  'High': '#F44336',
  'Very High': '#B71C1C',
};

// ✅ Helper component to fetch image from dog.ceo API endpoint
const BreedImage = ({ apiUrl, style }: { apiUrl: string; style: any }) => {
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    fetch(apiUrl)
      .then(res => res.json())
      .then(data => {
        if (data.message) {
          // message can be a string (single image) or array
          setImageUri(Array.isArray(data.message) ? data.message[0] : data.message);
        }
      })
      .catch(() => setImageUri(null));
  }, [apiUrl]);

  if (!imageUri) {
    return (
      <View style={[style, { justifyContent: 'center', alignItems: 'center' }]}>
        <Ionicons name="paw" size={40} color="#bbb" />
      </View>
    );
  }

  return <Image source={{ uri: imageUri }} style={style} />;
};

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'breeds' | 'videos'>('breeds');
  const [activeVideoCategory, setActiveVideoCategory] = useState('All');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [funFact] = useState(FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]);

  const filteredBreeds = FAMOUS_BREEDS.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    b.group.toLowerCase().includes(search.toLowerCase()) ||
    b.origin.toLowerCase().includes(search.toLowerCase())
  );

  const filteredVideos = activeVideoCategory === 'All'
    ? VIDEOS
    : VIDEOS.filter(v => v.category === activeVideoCategory);

  const renderBreedItem = ({ item }: { item: typeof FAMOUS_BREEDS[0] }) => {
    const isExpanded = expandedId === item.id;
    const aggressionColor = AGGRESSION_COLOR[item.aggression] || colors.subtext;
    const tags = item.temperament.split(',').map(t => t.trim());

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() => setExpandedId(isExpanded ? null : item.id)}
      >
        {/* ✅ Uses BreedImage to fetch real image from API */}
        <BreedImage apiUrl={item.image} style={styles.breedImage} />

        <View style={styles.cardBody}>
          {/* NAME + GROUP */}
          <View style={styles.headerRow}>
            <Text style={[styles.breedName, { color: colors.text }]}>{item.name}</Text>
            <View style={[styles.groupBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.groupBadgeText, { color: colors.primary }]}>{item.group}</Text>
            </View>
          </View>

          {/* QUICK STATS */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="location-outline" size={12} color={colors.subtext} />
              <Text style={[styles.statText, { color: colors.subtext }]}>{item.origin}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="heart-outline" size={12} color={colors.subtext} />
              <Text style={[styles.statText, { color: colors.subtext }]}>{item.life_span}</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="barbell-outline" size={12} color={colors.subtext} />
              <Text style={[styles.statText, { color: colors.subtext }]}>{item.weight}</Text>
            </View>
          </View>

          {/* TEMPERAMENT TAGS */}
          <View style={styles.tagsRow}>
            {tags.slice(0, 3).map((tag, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: colors.border }]}>
                <Text style={[styles.tagText, { color: colors.subtext }]}>{tag}</Text>
              </View>
            ))}
          </View>

          {/* EXPANDED SECTION */}
          {isExpanded && (
            <View style={[styles.expandedSection, { borderTopColor: colors.border }]}>
              <View style={styles.detailRow}>
                <Ionicons name="ribbon-outline" size={14} color={colors.primary} />
                <Text style={[styles.detailLabel, { color: colors.subtext }]}>Bred for</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{item.bred_for}</Text>
              </View>

              <View style={styles.indicatorRow}>
                <View style={styles.indicator}>
                  <Text style={[styles.indicatorLabel, { color: colors.subtext }]}>Loyalty</Text>
                  <View style={[styles.indicatorBadge, { backgroundColor: '#4CAF5020' }]}>
                    <Text style={[styles.indicatorValue, { color: '#4CAF50' }]}>{item.loyalty}</Text>
                  </View>
                </View>
                <View style={styles.indicator}>
                  <Text style={[styles.indicatorLabel, { color: colors.subtext }]}>Aggression</Text>
                  <View style={[styles.indicatorBadge, { backgroundColor: aggressionColor + '20' }]}>
                    <Text style={[styles.indicatorValue, { color: aggressionColor }]}>{item.aggression}</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.fullTemperament, { color: colors.subtext }]}>
                {item.temperament}
              </Text>

              <Text style={[styles.tapHint, { color: colors.subtext }]}>Tap to collapse</Text>
            </View>
          )}

          {!isExpanded && (
            <Text style={[styles.tapHint, { color: colors.primary }]}>Tap for more details</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerTitle: 'Discover', headerShadowVisible: false }} />

      {/* FUN FACT */}
      <View style={[styles.factCard, { backgroundColor: colors.primary }]}>
        <Ionicons name="bulb-outline" size={20} color="#fff" />
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.factLabel}>DID YOU KNOW?</Text>
          <Text style={styles.factText}>{funFact}</Text>
        </View>
      </View>

      {/* TAB SWITCHER */}
      <View style={[styles.tabRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'breeds' && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab('breeds')}
        >
          <Ionicons name="paw-outline" size={16} color={activeTab === 'breeds' ? '#fff' : colors.subtext} />
          <Text style={[styles.tabText, { color: activeTab === 'breeds' ? '#fff' : colors.subtext }]}>
            Breeds
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'videos' && { backgroundColor: colors.primary }]}
          onPress={() => setActiveTab('videos')}
        >
          <Ionicons name="play-circle-outline" size={16} color={activeTab === 'videos' ? '#fff' : colors.subtext} />
          <Text style={[styles.tabText, { color: activeTab === 'videos' ? '#fff' : colors.subtext }]}>
            Videos
          </Text>
        </TouchableOpacity>
      </View>

      {/* BREEDS TAB */}
      {activeTab === 'breeds' && (
        <>
          <View style={styles.searchBox}>
            <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="search" size={18} color={colors.subtext} style={{ marginRight: 8 }} />
              <TextInput
                placeholder="Search by name, group, origin..."
                placeholderTextColor={colors.subtext}
                style={[styles.input, { color: colors.text }]}
                value={search}
                onChangeText={setSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Ionicons name="close-circle" size={18} color={colors.subtext} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <Text style={[styles.resultCount, { color: colors.subtext }]}>
            {filteredBreeds.length} of {FAMOUS_BREEDS.length} breeds
          </Text>

          <FlatList
            data={filteredBreeds}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
            renderItem={renderBreedItem}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={50} color={colors.subtext} />
                <Text style={[styles.emptyText, { color: colors.subtext }]}>
                  No breeds found for "{search}"
                </Text>
              </View>
            }
          />
        </>
      )}

      {/* VIDEOS TAB */}
      {activeTab === 'videos' && (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* VIDEO CATEGORY FILTER */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {VIDEO_CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: activeVideoCategory === cat ? colors.primary : colors.card,
                    borderColor: colors.border,
                  }
                ]}
                onPress={() => setActiveVideoCategory(cat)}
              >
                <Text style={[styles.categoryChipText, { color: activeVideoCategory === cat ? '#fff' : colors.subtext }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {filteredVideos.map(video => (
            <View key={video.id} style={[styles.videoCard, { backgroundColor: colors.card }]}>
              {playingVideoId === video.id ? (
                <YoutubeIframe
                  height={220}
                  videoId={video.videoId}
                  play={true}
                  onChangeState={(state: string) => {
                    if (state === 'ended') setPlayingVideoId(null);
                  }}
                />
              ) : (
                <TouchableOpacity onPress={() => setPlayingVideoId(video.id)} activeOpacity={0.85}>
                  <Image source={{ uri: video.thumbnail }} style={styles.videoThumbnail} />
                  <View style={styles.playOverlay}>
                    <View style={styles.playButton}>
                      <Ionicons name="play" size={28} color="#fff" />
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              <View style={styles.videoInfo}>
                <View style={[styles.categoryPill, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.categoryPillText, { color: colors.primary }]}>{video.category}</Text>
                </View>
                <Text style={[styles.videoTitle, { color: colors.text }]}>{video.title}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  factCard: { margin: 16, marginBottom: 12, padding: 14, borderRadius: 18, flexDirection: 'row', alignItems: 'center' },
  factLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  factText: { color: '#fff', fontSize: 13, fontWeight: '500', marginTop: 2, lineHeight: 18 },
  tabRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, borderRadius: 14, borderWidth: 1, padding: 4 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10 },
  tabText: { fontSize: 14, fontWeight: '600' },
  searchBox: { paddingHorizontal: 16, marginBottom: 6 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', height: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14 },
  input: { flex: 1, fontSize: 14 },
  resultCount: { paddingHorizontal: 20, paddingBottom: 6, fontSize: 12 },
  card: { borderRadius: 20, marginBottom: 18, overflow: 'hidden', elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  breedImage: { width: '100%', height: 250, backgroundColor: '#e0e0e0' },
  cardBody: { padding: 14 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  breedName: { fontSize: 18, fontWeight: 'bold', flex: 1, marginRight: 8 },
  groupBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  groupBadgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 10, flexWrap: 'wrap' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 11 },
  expandedSection: { borderTopWidth: 1, paddingTop: 12, marginTop: 6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  detailLabel: { fontSize: 12, width: 60 },
  detailValue: { fontSize: 13, fontWeight: '600', flex: 1 },
  indicatorRow: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  indicator: { flex: 1 },
  indicatorLabel: { fontSize: 11, marginBottom: 4 },
  indicatorBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, alignItems: 'center' },
  indicatorValue: { fontSize: 12, fontWeight: '700' },
  fullTemperament: { fontSize: 12, lineHeight: 18, marginBottom: 8, fontStyle: 'italic' },
  tapHint: { fontSize: 12, marginTop: 2 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { marginTop: 12, fontSize: 14 },
  categoryChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  categoryChipText: { fontSize: 13, fontWeight: '600' },
  videoCard: { borderRadius: 18, marginBottom: 20, overflow: 'hidden', elevation: 3, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  videoThumbnail: { width: '100%', height: 210 },
  playOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  playButton: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  videoInfo: { padding: 14 },
  categoryPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 6 },
  categoryPillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  videoTitle: { fontSize: 15, fontWeight: '600', lineHeight: 22 },
});