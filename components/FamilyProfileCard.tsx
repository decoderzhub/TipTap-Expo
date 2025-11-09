import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GradientOverlay } from './GradientOverlay';

interface FamilyProfileCardProps {
  familyName: string;
  childrenCount: number;
  totalSaved: number;
  avatarInitials: string;
  avatarColor: string;
  imageUrl?: string;
  isFollowing?: boolean;
  onPress: () => void;
  onFollowPress: () => void;
}

const { height, width } = Dimensions.get('window');

export const FamilyProfileCard: React.FC<FamilyProfileCardProps> = ({
  familyName,
  childrenCount,
  totalSaved,
  avatarInitials,
  avatarColor,
  imageUrl,
  isFollowing = false,
  onPress,
  onFollowPress,
}) => {
  const backgroundColor = imageUrl ? undefined : avatarColor;

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <ImageBackground
        source={imageUrl ? { uri: imageUrl } : undefined}
        style={[styles.background, backgroundColor && { backgroundColor }]}
        blurRadius={imageUrl ? 0 : 10}
      >
        <GradientOverlay position="bottom" />

        {/* Family Info */}
        <View style={styles.content}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: avatarColor },
            ]}
          >
            <Text style={styles.avatarText}>{avatarInitials}</Text>
          </View>
          <Text style={styles.familyName}>{familyName}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{childrenCount}</Text>
              <Text style={styles.statLabel}>Kids</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>
                ${(totalSaved / 1000).toFixed(1)}K
              </Text>
              <Text style={styles.statLabel}>Saved</Text>
            </View>
          </View>
        </View>

        {/* Follow Button */}
        <Pressable
          style={[
            styles.followButton,
            isFollowing && styles.followingButton,
          ]}
          onPress={onFollowPress}
        >
          <Ionicons
            name={isFollowing ? 'checkmark' : 'add'}
            size={18}
            color={isFollowing ? '#10B981' : '#FFFFFF'}
          />
          <Text
            style={[
              styles.followButtonText,
              isFollowing && styles.followingButtonText,
            ]}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </Text>
        </Pressable>
      </ImageBackground>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width,
    height: height - 85,
  },
  background: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
  },
  familyName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  followButton: {
    flexDirection: 'row',
    backgroundColor: '#000000',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  followingButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  followButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  followingButtonText: {
    color: '#10B981',
  },
});
