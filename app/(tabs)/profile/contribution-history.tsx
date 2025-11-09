import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, ArrowUpRight, ArrowDownLeft, Calendar } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Contribution {
  id: string;
  amount: number;
  message: string;
  created_at: string;
  payment_status: string;
  from_name: string;
  children?: {
    first_name: string;
  };
  is_received: boolean;
}

export default function ContributionHistoryScreen() {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'sent' | 'received'>('all');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchContributions();
  }, [filter]);

  const fetchContributions = async () => {
    if (!user) return;

    try {
      const { data: family } = await supabase
        .from('families')
        .select('id')
        .eq('user_id', user.id)
        .single();

      let sentContributions: any[] = [];
      let receivedContributions: any[] = [];

      if (filter === 'all' || filter === 'sent') {
        const { data: sent } = await supabase
          .from('contributions')
          .select(`
            *,
            children (first_name)
          `)
          .eq('from_user_id', user.id)
          .order('created_at', { ascending: false });

        sentContributions = (sent || []).map(c => ({ ...c, is_received: false }));
      }

      if (filter === 'all' || filter === 'received') {
        const { data: received } = await supabase
          .from('contributions')
          .select(`
            *,
            children (first_name)
          `)
          .eq('to_family_id', family?.id)
          .order('created_at', { ascending: false });

        receivedContributions = (received || []).map(c => ({ ...c, is_received: true }));
      }

      const allContributions = [...sentContributions, ...receivedContributions].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setContributions(allContributions);
    } catch (error) {
      console.error('Error fetching contributions:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderContribution = ({ item }: { item: Contribution }) => {
    const date = new Date(item.created_at);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <View style={styles.contributionCard}>
        <View
          style={[
            styles.iconContainer,
            item.is_received
              ? { backgroundColor: '#ECFDF5' }
              : { backgroundColor: '#EEF2FF' },
          ]}
        >
          {item.is_received ? (
            <ArrowDownLeft size={24} color="#10B981" />
          ) : (
            <ArrowUpRight size={24} color="#6366F1" />
          )}
        </View>

        <View style={styles.contributionContent}>
          <View style={styles.contributionHeader}>
            <Text style={styles.contributionTitle}>
              {item.is_received
                ? `From ${item.from_name}`
                : `To ${item.children?.first_name || 'Child'}`}
            </Text>
            <Text
              style={[
                styles.contributionAmount,
                item.is_received ? styles.amountReceived : styles.amountSent,
              ]}
            >
              {item.is_received ? '+' : '-'}${item.amount.toFixed(2)}
            </Text>
          </View>

          {item.message && (
            <Text style={styles.contributionMessage} numberOfLines={2}>
              &quot;{item.message}&quot;
            </Text>
          )}

          <View style={styles.contributionFooter}>
            <View style={styles.dateContainer}>
              <Calendar size={14} color="#9CA3AF" />
              <Text style={styles.dateText}>{formattedDate}</Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                item.payment_status === 'completed' && styles.statusCompleted,
                item.payment_status === 'pending' && styles.statusPending,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.payment_status === 'completed' && styles.statusTextCompleted,
                  item.payment_status === 'pending' && styles.statusTextPending,
                ]}
              >
                {item.payment_status}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const sentTotal = contributions
    .filter(c => !c.is_received)
    .reduce((sum, c) => sum + c.amount, 0);

  const receivedTotal = contributions
    .filter(c => c.is_received)
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contributions</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Received</Text>
          <Text style={[styles.statValue, { color: '#10B981' }]}>
            ${receivedTotal.toFixed(0)}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Sent</Text>
          <Text style={[styles.statValue, { color: '#6366F1' }]}>
            ${sentTotal.toFixed(0)}
          </Text>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'all' && styles.filterButtonTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'received' && styles.filterButtonActive]}
          onPress={() => setFilter('received')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'received' && styles.filterButtonTextActive,
            ]}
          >
            Received
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'sent' && styles.filterButtonActive]}
          onPress={() => setFilter('sent')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'sent' && styles.filterButtonTextActive,
            ]}
          >
            Sent
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={contributions}
          renderItem={renderContribution}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No contributions yet</Text>
              <Text style={styles.emptySubtext}>
                {filter === 'sent'
                  ? 'Start supporting families to see your contribution history'
                  : 'Share milestones to start receiving contributions'}
              </Text>
            </View>
          }
        />
      )}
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
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  listContent: {
    paddingBottom: 120,
  },
  contributionCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contributionContent: {
    flex: 1,
  },
  contributionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  contributionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  contributionAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  amountReceived: {
    color: '#10B981',
  },
  amountSent: {
    color: '#6366F1',
  },
  contributionMessage: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  contributionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  statusCompleted: {
    backgroundColor: '#ECFDF5',
  },
  statusPending: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  statusTextCompleted: {
    color: '#10B981',
  },
  statusTextPending: {
    color: '#F59E0B',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
