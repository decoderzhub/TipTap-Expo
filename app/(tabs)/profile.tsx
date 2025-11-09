import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Family {
  id: string;
  family_name: string;
  avatar_url: string;
  bio: string;
}

interface Child {
  id: string;
  first_name: string;
  avatar_url: string;
  current_savings: number;
  savings_goal: number;
  grade_level: string;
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

export default function ProfileScreen() {
  const [family, setFamily] = useState<Family | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'milestones' | 'about' | 'achievements'>('milestones');
  const [milestones, setMilestones] = useState<any[]>([]);
  const { user, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data: familyData, error: familyError } = await supabase
        .from('families')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (familyError) throw familyError;
      setFamily(familyData);

      if (familyData) {
        const { data: childrenData, error: childrenError } = await supabase
          .from('children')
          .select('*')
          .eq('family_id', familyData.id);

        if (childrenError) throw childrenError;
        setChildren(childrenData || []);

        // Fetch milestones for the family
        const { data: milestonesData, error: milestonesError } = await supabase
          .from('milestones')
          .select('*')
          .eq('family_id', familyData.id)
          .order('created_at', { ascending: false });

        if (milestonesError) throw milestonesError;
        setMilestones(milestonesData || []);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      </View>
    );
  }

  const totalSavings = children.reduce((sum, child) => sum + Number(child.current_savings), 0);
  const totalGoals = children.reduce((sum, child) => sum + Number(child.savings_goal), 0);
  const progressPercent = totalGoals > 0 ? (totalSavings / totalGoals) * 100 : 0;
  const familyInitials = family ? getInitials(family.family_name) : '?';
  const avatarColor = family ? getColorForInitial(family.family_name) : '#6366F1';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header Section */}
        <View style={[styles.profileHeader, { backgroundColor: avatarColor }]}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              style={styles.settingsButton}
              onPress={() => router.push('/(tabs)/profile/settings')}
            >
              <Ionicons name="settings" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.shareButton}
              onPress={() => {}}
            >
              <Ionicons name="share-social" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <View style={[styles.avatarLarge, { backgroundColor: avatarColor }]}>
              {family?.avatar_url ? (
                <Image source={{ uri: family.avatar_url }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{familyInitials}</Text>
              )}
            </View>
            <Text style={styles.familyName}>{family?.family_name || 'Family'}</Text>
            {family?.bio && <Text style={styles.bio}>{family.bio}</Text>}

            <View style={styles.statsContainer}>
              <TouchableOpacity style={styles.statBox}>
                <Text style={styles.statNumber}>{children.length}</Text>
                <Text style={styles.statLabel}>Children</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statBox}>
                <Text style={styles.statNumber}>${(totalSavings / 1000).toFixed(1)}K</Text>
                <Text style={styles.statLabel}>Saved</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.statBox}>
                <Text style={styles.statNumber}>{progressPercent.toFixed(0)}%</Text>
                <Text style={styles.statLabel}>Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tab, activeTab === 'milestones' && styles.activeTab]}
            onPress={() => setActiveTab('milestones')}
          >
            <Ionicons
              name={activeTab === 'milestones' ? 'images' : 'images-outline'}
              size={20}
              color={activeTab === 'milestones' ? '#FFFFFF' : '#9CA3AF'}
            />
            <Text style={[styles.tabText, activeTab === 'milestones' && styles.activeTabText]}>
              Milestones
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === 'about' && styles.activeTab]}
            onPress={() => setActiveTab('about')}
          >
            <Ionicons
              name={activeTab === 'about' ? 'information-circle' : 'information-circle-outline'}
              size={20}
              color={activeTab === 'about' ? '#FFFFFF' : '#9CA3AF'}
            />
            <Text style={[styles.tabText, activeTab === 'about' && styles.activeTabText]}>
              About
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === 'achievements' && styles.activeTab]}
            onPress={() => setActiveTab('achievements')}
          >
            <Ionicons
              name={activeTab === 'achievements' ? 'star' : 'star-outline'}
              size={20}
              color={activeTab === 'achievements' ? '#FFFFFF' : '#9CA3AF'}
            />
            <Text style={[styles.tabText, activeTab === 'achievements' && styles.activeTabText]}>
              Achievements
            </Text>
          </Pressable>
        </View>

        {/* Tab Content */}
        {activeTab === 'milestones' && (
          <View style={styles.content}>
            {milestones.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="images-outline" size={48} color="#9CA3AF" />
                <Text style={styles.emptyText}>No milestones yet</Text>
                <Text style={styles.emptySubtext}>Share your family's special moments</Text>
                <TouchableOpacity
                  style={styles.createButton}
                  onPress={() => router.push('/(tabs)/profile/create-milestone')}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.createButtonText}>Create Milestone</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.grid}>
                {milestones.map((milestone) => (
                  <TouchableOpacity key={milestone.id} style={styles.gridItem}>
                    {milestone.media_urls && milestone.media_urls.length > 0 ? (
                      <Image
                        source={{ uri: milestone.media_urls[0] }}
                        style={styles.gridImage}
                      />
                    ) : (
                      <View style={styles.gridPlaceholder}>
                        <Ionicons name="image" size={32} color="#9CA3AF" />
                      </View>
                    )}
                    <View style={styles.gridOverlay}>
                      <Text style={styles.gridTitle} numberOfLines={2}>
                        {milestone.title}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {activeTab === 'about' && (
          <View style={styles.content}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Children</Text>
              {children.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No children added yet</Text>
                  <TouchableOpacity
                    style={styles.createButton}
                    onPress={() => router.push('/(tabs)/profile/add-child')}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                    <Text style={styles.createButtonText}>Add Child</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                children.map(child => (
                  <View key={child.id} style={styles.childCard}>
                    <View style={[styles.childAvatar, { backgroundColor: getColorForInitial(child.first_name) }]}>
                      {child.avatar_url ? (
                        <Image source={{ uri: child.avatar_url }} style={styles.childAvatarImage} />
                      ) : (
                        <Text style={styles.childAvatarText}>{child.first_name[0].toUpperCase()}</Text>
                      )}
                    </View>
                    <View style={styles.childInfo}>
                      <Text style={styles.childName}>{child.first_name}</Text>
                      {child.grade_level && (
                        <Text style={styles.gradeLevel}>{child.grade_level}</Text>
                      )}
                    </View>
                    <View style={styles.savingsInfo}>
                      <Text style={styles.savingsAmount}>
                        ${Number(child.current_savings).toFixed(0)}
                      </Text>
                      <Text style={styles.savingsGoal}>of ${Number(child.savings_goal).toFixed(0)}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
              <TouchableOpacity
                style={styles.actionItem}
                onPress={() => router.push('/(tabs)/profile/analytics')}
              >
                <Ionicons name="bar-chart" size={20} color="#10B981" />
                <Text style={styles.actionText}>View Analytics</Text>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionItem}
                onPress={() => router.push('/(tabs)/profile/contribution-history')}
              >
                <Ionicons name="wallet" size={20} color="#F59E0B" />
                <Text style={styles.actionText}>Contribution History</Text>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'achievements' && (
          <View style={styles.content}>
            <View style={styles.emptyState}>
              <Ionicons name="star-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>No achievements yet</Text>
              <Text style={styles.emptySubtext}>Achievements will appear as you reach milestones</Text>
            </View>
          </View>
        )}

        {/* Sign Out Button */}
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Ionicons name="log-out" size={20} color="#EF4444" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  settingsButton: {
    padding: 8,
  },
  shareButton: {
    padding: 8,
  },
  profileInfo: {
    alignItems: 'center',
  },
  avatarLarge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  familyName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  bio: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginBottom: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 24,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
    paddingHorizontal: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#FFFFFF',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    backgroundColor: '#000000',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 2,
  },
  gridItem: {
    width: '33.33%',
    aspectRatio: 1,
    padding: 2,
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
  gridPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#333333',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridOverlay: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 6,
    borderRadius: 4,
  },
  gridTitle: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  childAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  childAvatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  childAvatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gradeLevel: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  savingsInfo: {
    alignItems: 'flex-end',
  },
  savingsAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#10B981',
  },
  savingsGoal: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
    gap: 12,
  },
  actionText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '500',
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginHorizontal: 16,
    marginVertical: 20,
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
});
