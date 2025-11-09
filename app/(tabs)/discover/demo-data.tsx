import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { FamilyProfileCard } from '@/components/FamilyProfileCard';
import { router } from 'expo-router';

interface DemoFamily {
  id: string;
  family_name: string;
  avatar_url: string;
  childrenCount: number;
  totalSavings: number;
  isFollowing: boolean;
  initials: string;
  color: string;
}

const DEMO_FAMILIES: DemoFamily[] = [
  {
    id: '1',
    family_name: 'The Johnson Family',
    avatar_url: '',
    childrenCount: 3,
    totalSavings: 45000,
    isFollowing: false,
    initials: 'TJ',
    color: '#6366F1',
  },
  {
    id: '2',
    family_name: 'The Rodriguez Family',
    avatar_url: '',
    childrenCount: 2,
    totalSavings: 32500,
    isFollowing: true,
    initials: 'TR',
    color: '#8B5CF6',
  },
  {
    id: '3',
    family_name: 'The Chen Family',
    avatar_url: '',
    childrenCount: 1,
    totalSavings: 28000,
    isFollowing: false,
    initials: 'TC',
    color: '#EC4899',
  },
  {
    id: '4',
    family_name: 'The Williams Family',
    avatar_url: '',
    childrenCount: 4,
    totalSavings: 67500,
    isFollowing: true,
    initials: 'TW',
    color: '#F59E0B',
  },
  {
    id: '5',
    family_name: 'The Patel Family',
    avatar_url: '',
    childrenCount: 2,
    totalSavings: 41000,
    isFollowing: false,
    initials: 'TP',
    color: '#10B981',
  },
  {
    id: '6',
    family_name: 'The Anderson Family',
    avatar_url: '',
    childrenCount: 3,
    totalSavings: 53000,
    isFollowing: false,
    initials: 'TA',
    color: '#06B6D4',
  },
  {
    id: '7',
    family_name: 'The Martinez Family',
    avatar_url: '',
    childrenCount: 2,
    totalSavings: 38500,
    isFollowing: true,
    initials: 'TM',
    color: '#EF4444',
  },
  {
    id: '8',
    family_name: 'The Thompson Family',
    avatar_url: '',
    childrenCount: 1,
    totalSavings: 22000,
    isFollowing: false,
    initials: 'TT',
    color: '#3B82F6',
  },
  {
    id: '9',
    family_name: 'The Lee Family',
    avatar_url: '',
    childrenCount: 3,
    totalSavings: 48000,
    isFollowing: false,
    initials: 'TL',
    color: '#14B8A6',
  },
  {
    id: '10',
    family_name: 'The Garcia Family',
    avatar_url: '',
    childrenCount: 2,
    totalSavings: 35500,
    isFollowing: true,
    initials: 'TG',
    color: '#F97316',
  },
];

export default function DiscoverDemoDataScreen() {
  const [families, setFamilies] = React.useState(DEMO_FAMILIES);

  const handleFollowToggle = (familyId: string) => {
    setFamilies(prev =>
      prev.map(f =>
        f.id === familyId ? { ...f, isFollowing: !f.isFollowing } : f
      )
    );
  };

  const renderFamily = ({ item }: { item: DemoFamily }) => {
    return (
      <View style={styles.familyContainer}>
        <FamilyProfileCard
          familyName={item.family_name}
          childrenCount={item.childrenCount}
          totalSaved={item.totalSavings}
          avatarInitials={item.initials}
          avatarColor={item.color}
          imageUrl={item.avatar_url}
          isFollowing={item.isFollowing}
          onPress={() => {
            // Navigate to family profile
          }}
          onFollowPress={() => handleFollowToggle(item.id)}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Discover Families</Text>
        <Text style={styles.headerSubtitle}>Demo Data</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={families}
        renderItem={renderFamily}
        keyExtractor={item => item.id}
        pagingEnabled
        scrollEventThrottle={16}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00D4AA',
  },
  familyContainer: {
    flex: 1,
    position: 'relative',
  },
});
