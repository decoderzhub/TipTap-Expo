import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MilestoneCard } from '@/components/MilestoneCard';
import { ActionButton } from '@/components/ActionButton';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_MILESTONES } from './index/demo-data';

interface Milestone {
  id: string;
  title: string;
  description: string;
  milestone_type: string;
  media_urls: string[];
  achievement_date: string;
  likes_count: number;
  comments_count: number;
  contributions_amount: number;
  children: {
    first_name: string;
    avatar_url: string;
  };
  families: {
    family_name: string;
    avatar_url: string;
  };
  created_at: string;
}

const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#06B6D4'];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
}

function getColorForInitial(name: string): string {
  const charCode = name.charCodeAt(0);
  return COLORS[charCode % COLORS.length];
}

export default function FeedScreen() {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  const fetchMilestones = async () => {
    try {
      const { data, error } = await supabase
        .from('milestones')
        .select(`
          *,
          children (first_name, avatar_url),
          families (family_name, avatar_url)
        `)
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      if (data && data.length > 0) {
        setMilestones(data);
      } else {
        setMilestones(DEMO_MILESTONES as any);
      }
    } catch (error) {
      console.error('Error fetching milestones:', error);
      setMilestones(DEMO_MILESTONES as any);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMilestones();
  };

  const handleLike = async (milestoneId: string) => {
    if (!user) return;

    try {
      const { data: existingLike } = await supabase
        .from('likes')
        .select('id')
        .eq('milestone_id', milestoneId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingLike) {
        await supabase.from('likes').delete().eq('id', existingLike.id);

        setMilestones(prev =>
          prev.map(m =>
            m.id === milestoneId ? { ...m, likes_count: m.likes_count - 1 } : m
          )
        );
      } else {
        await supabase.from('likes').insert({
          milestone_id: milestoneId,
          user_id: user.id,
        });

        setMilestones(prev =>
          prev.map(m =>
            m.id === milestoneId ? { ...m, likes_count: m.likes_count + 1 } : m
          )
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const [likedMilestones, setLikedMilestones] = useState<Set<string>>(new Set());

  const renderMilestone = ({ item }: { item: Milestone }) => {
    const isLiked = likedMilestones.has(item.id);
    const childInitials = getInitials(item.children.first_name);
    const avatarColor = getColorForInitial(item.children.first_name);

    return (
      <View style={styles.milestoneContainer}>
        <MilestoneCard
          childName={item.children.first_name}
          familyName={item.families.family_name}
          title={item.title}
          description={item.description}
          category={item.milestone_type}
          imageUrl={item.media_urls?.[0]}
        />

        {/* Right-side action buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={styles.childAvatarButton}
            onPress={() => {
              console.log(`Navigate to milestones for ${item.children.first_name}`);
            }}
          >
            <View
              style={[
                styles.childAvatar,
                { backgroundColor: avatarColor },
              ]}
            >
              <Text style={styles.childAvatarText}>{childInitials}</Text>
            </View>
          </Pressable>
          <ActionButton
            icon={isLiked ? 'heart' : 'heart-outline'}
            label="Like"
            count={item.likes_count}
            color="#FFFFFF"
            onPress={() => handleLike(item.id)}
          />
          <ActionButton
            icon="chatbubble-outline"
            label="Comment"
            count={item.comments_count}
            color="#FFFFFF"
            onPress={() =>
              router.push({
                pathname: '/(tabs)/index/milestone-comments',
                params: { milestoneId: item.id },
              })
            }
          />
          <ActionButton
            icon="hand-left-outline"
            label="Contribute"
            count={item.contributions_amount > 0 ? item.contributions_amount : undefined}
            color="#10B981"
            onPress={() =>
              router.push({
                pathname: '/(tabs)/contribute/make-contribution',
                params: { childId: item.children },
              })
            }
          />
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={milestones}
        renderItem={renderMilestone}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        snapToAlignment="start"
        decelerationRate="fast"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFFFFF"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={64} color="#9CA3AF" />
            <Text style={styles.emptyText}>No milestones yet</Text>
            <Text style={styles.emptySubtext}>
              Start following families to see their achievements
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  milestoneContainer: {
    flex: 1,
    position: 'relative',
  },
  actionsContainer: {
    position: 'absolute',
    right: 12,
    bottom: 20,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  childAvatarButton: {
    marginBottom: 16,
  },
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  childAvatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    backgroundColor: '#000000',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
});
