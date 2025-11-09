import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Dimensions,
  Pressable,
} from 'react-native';
import { GradientOverlay } from './GradientOverlay';

interface MilestoneCardProps {
  childName: string;
  familyName: string;
  title: string;
  description: string;
  category: string;
  imageUrl?: string;
}

const { height, width } = Dimensions.get('window');

export const MilestoneCard: React.FC<MilestoneCardProps> = ({
  childName,
  familyName,
  title,
  description,
  category,
  imageUrl,
}) => {
  const backgroundColor = imageUrl ? undefined : '#6B7280';

  return (
    <View style={styles.container}>
      <ImageBackground
        source={imageUrl ? { uri: imageUrl } : undefined}
        style={[styles.background, backgroundColor && { backgroundColor }]}
        blurRadius={imageUrl ? 0 : 10}
      >
        <GradientOverlay position="bottom" />

        {/* Milestone Title & Description */}
        <View style={styles.content}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{category}</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          <Text style={styles.description} numberOfLines={3}>
            {description}
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: width,
    height: height - 85,
    justifyContent: 'flex-end',
  },
  background: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    paddingHorizontal: 16,
  },
  content: {
    marginBottom: 80,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 32,
  },
  description: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
  },
});
