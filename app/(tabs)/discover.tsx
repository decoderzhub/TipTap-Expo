import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
} from 'react-native';
import { FamilyProfileCard } from '@/components/FamilyProfileCard';

interface Family {
  id: string;
  family_name: string;
  avatar_url: string;
  childrenCount: number;
  totalSavings: number;
  isFollowing: boolean;
  initials: string;
  color: string;
}

const DEMO_FAMILIES: Family[] = [
  {
    id: '1',
    family_name: 'The Johnson Family',
    avatar_url: 'https://images.pexels.com/photos/1128318/pexels-photo-1128318.jpeg',
    childrenCount: 3,
    totalSavings: 45000,
    isFollowing: false,
    initials: 'TJ',
    color: '#6366F1',
  },
  {
    id: '2',
    family_name: 'The Rodriguez Family',
    avatar_url: 'https://images.pexels.com/photos/1146603/pexels-photo-1146603.jpeg',
    childrenCount: 2,
    totalSavings: 32500,
    isFollowing: true,
    initials: 'TR',
    color: '#8B5CF6',
  },
  {
    id: '3',
    family_name: 'The Chen Family',
    avatar_url: 'https://images.pexels.com/photos/1157398/pexels-photo-1157398.jpeg',
    childrenCount: 1,
    totalSavings: 28000,
    isFollowing: false,
    initials: 'TC',
    color: '#EC4899',
  },
  {
    id: '4',
    family_name: 'The Williams Family',
    avatar_url: 'https://images.pexels.com/photos/1250346/pexels-photo-1250346.jpeg',
    childrenCount: 4,
    totalSavings: 67500,
    isFollowing: true,
    initials: 'TW',
    color: '#F59E0B',
  },
  {
    id: '5',
    family_name: 'The Patel Family',
    avatar_url: 'https://images.pexels.com/photos/1198507/pexels-photo-1198507.jpeg',
    childrenCount: 2,
    totalSavings: 41000,
    isFollowing: false,
    initials: 'TP',
    color: '#10B981',
  },
  {
    id: '6',
    family_name: 'The Anderson Family',
    avatar_url: 'https://images.pexels.com/photos/2253879/pexels-photo-2253879.jpeg',
    childrenCount: 3,
    totalSavings: 53000,
    isFollowing: false,
    initials: 'TA',
    color: '#06B6D4',
  },
  {
    id: '7',
    family_name: 'The Martinez Family',
    avatar_url: 'https://images.pexels.com/photos/1648387/pexels-photo-1648387.jpeg',
    childrenCount: 2,
    totalSavings: 38500,
    isFollowing: true,
    initials: 'TM',
    color: '#EF4444',
  },
  {
    id: '8',
    family_name: 'The Thompson Family',
    avatar_url: 'https://images.pexels.com/photos/2253879/pexels-photo-2253879.jpeg',
    childrenCount: 1,
    totalSavings: 22000,
    isFollowing: false,
    initials: 'TT',
    color: '#3B82F6',
  },
  {
    id: '9',
    family_name: 'The Lee Family',
    avatar_url: 'https://images.pexels.com/photos/1648387/pexels-photo-1648387.jpeg',
    childrenCount: 3,
    totalSavings: 48000,
    isFollowing: false,
    initials: 'TL',
    color: '#14B8A6',
  },
  {
    id: '10',
    family_name: 'The Garcia Family',
    avatar_url: 'https://images.pexels.com/photos/1128318/pexels-photo-1128318.jpeg',
    childrenCount: 2,
    totalSavings: 35500,
    isFollowing: true,
    initials: 'TG',
    color: '#F97316',
  },
];

export default function DiscoverScreen() {
  const [families, setFamilies] = useState<Family[]>(DEMO_FAMILIES);

  const handleFollowToggle = (familyId: string) => {
    setFamilies(prev =>
      prev.map(f =>
        f.id === familyId ? { ...f, isFollowing: !f.isFollowing } : f
      )
    );
  };

  const renderFamily = ({ item }: { item: Family }) => {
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
          onPress={() => {}}
          onFollowPress={() => handleFollowToggle(item.id)}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={families}
        renderItem={renderFamily}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        snapToAlignment="start"
        decelerationRate="fast"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  familyContainer: {
    flex: 1,
    position: 'relative',
  },
});
