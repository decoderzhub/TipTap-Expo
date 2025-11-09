import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  X,
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Award,
  Heart,
} from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface AnalyticsData {
  totalSavings: number;
  totalGoal: number;
  monthlyGrowth: number;
  contributionsReceived: number;
  contributorsCount: number;
  averageContribution: number;
  childrenCount: number;
  milestonesCount: number;
}

export default function AnalyticsScreen() {
  const [data, setData] = useState<AnalyticsData>({
    totalSavings: 0,
    totalGoal: 0,
    monthlyGrowth: 0,
    contributionsReceived: 0,
    contributorsCount: 0,
    averageContribution: 0,
    childrenCount: 0,
    milestonesCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      const { data: family } = await supabase
        .from('families')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (!family) return;

      const { data: children } = await supabase
        .from('children')
        .select('current_savings, savings_goal')
        .eq('family_id', family.id);

      const { data: contributions } = await supabase
        .from('contributions')
        .select('amount, from_user_id, created_at')
        .eq('to_family_id', family.id)
        .eq('payment_status', 'completed');

      const { data: milestones } = await supabase
        .from('milestones')
        .select('id')
        .eq('family_id', family.id);

      const totalSavings = children?.reduce(
        (sum, child) => sum + Number(child.current_savings),
        0
      ) || 0;

      const totalGoal = children?.reduce(
        (sum, child) => sum + Number(child.savings_goal),
        0
      ) || 0;

      const contributionsReceived = contributions?.length || 0;
      const totalContributionAmount = contributions?.reduce(
        (sum, c) => sum + Number(c.amount),
        0
      ) || 0;

      const uniqueContributors = new Set(
        contributions?.map(c => c.from_user_id).filter(Boolean)
      ).size;

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentContributions = contributions?.filter(
        c => new Date(c.created_at) >= thirtyDaysAgo
      );
      const monthlyGrowth = recentContributions?.reduce(
        (sum, c) => sum + Number(c.amount),
        0
      ) || 0;

      setData({
        totalSavings,
        totalGoal,
        monthlyGrowth,
        contributionsReceived,
        contributorsCount: uniqueContributors,
        averageContribution:
          contributionsReceived > 0 ? totalContributionAmount / contributionsReceived : 0,
        childrenCount: children?.length || 0,
        milestonesCount: milestones?.length || 0,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const progressPercent =
    data.totalGoal > 0 ? (data.totalSavings / data.totalGoal) * 100 : 0;

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analytics</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <TrendingUp size={32} color="#10B981" />
          </View>
          <Text style={styles.heroLabel}>Total Savings Progress</Text>
          <Text style={styles.heroAmount}>${data.totalSavings.toFixed(0)}</Text>
          <Text style={styles.heroGoal}>of ${data.totalGoal.toFixed(0)} goal</Text>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${Math.min(progressPercent, 100)}%` }]}
            />
          </View>
          <Text style={styles.progressPercent}>{progressPercent.toFixed(1)}% Complete</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Metrics</Text>

          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <View style={[styles.metricIcon, { backgroundColor: '#ECFDF5' }]}>
                <DollarSign size={24} color="#10B981" />
              </View>
              <Text style={styles.metricValue}>${data.monthlyGrowth.toFixed(0)}</Text>
              <Text style={styles.metricLabel}>This Month</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={[styles.metricIcon, { backgroundColor: '#EEF2FF' }]}>
                <Heart size={24} color="#6366F1" />
              </View>
              <Text style={styles.metricValue}>{data.contributionsReceived}</Text>
              <Text style={styles.metricLabel}>Contributions</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={[styles.metricIcon, { backgroundColor: '#FEF2F2' }]}>
                <Users size={24} color="#EF4444" />
              </View>
              <Text style={styles.metricValue}>{data.contributorsCount}</Text>
              <Text style={styles.metricLabel}>Contributors</Text>
            </View>

            <View style={styles.metricCard}>
              <View style={[styles.metricIcon, { backgroundColor: '#FEF3C7' }]}>
                <Award size={24} color="#F59E0B" />
              </View>
              <Text style={styles.metricValue}>{data.milestonesCount}</Text>
              <Text style={styles.metricLabel}>Milestones</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Insights</Text>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <DollarSign size={20} color="#6366F1" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Average Contribution</Text>
              <Text style={styles.insightValue}>
                ${data.averageContribution.toFixed(2)} per gift
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <Calendar size={20} color="#10B981" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Monthly Growth Rate</Text>
              <Text style={styles.insightValue}>
                {data.totalSavings > 0
                  ? `${((data.monthlyGrowth / data.totalSavings) * 100).toFixed(1)}%`
                  : '0%'}
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <TrendingUp size={20} color="#F59E0B" />
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Projected Completion</Text>
              <Text style={styles.insightValue}>
                {data.monthlyGrowth > 0
                  ? `${Math.ceil(
                      (data.totalGoal - data.totalSavings) / data.monthlyGrowth
                    )} months`
                  : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.encouragementCard}>
            <Text style={styles.encouragementTitle}>Keep Up the Great Work!</Text>
            <Text style={styles.encouragementText}>
              {data.contributionsReceived > 0
                ? `You've received ${data.contributionsReceived} contributions from ${data.contributorsCount} generous supporters. Your community is helping build a brighter future!`
                : "Share your children's milestones to start receiving contributions from your community!"}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  heroAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  heroGoal: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 24,
  },
  progressBar: {
    width: '100%',
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  progressPercent: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  insightValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  encouragementCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  encouragementTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  encouragementText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
