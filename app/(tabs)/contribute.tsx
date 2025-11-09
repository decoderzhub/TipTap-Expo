import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { DollarSign, Gift, Calendar, Heart, ArrowRight } from 'lucide-react-native';

export default function ContributeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}
                  showsVerticalScrollIndicator={false}
        >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Contribute</Text>
          <Text style={styles.headerSubtitle}>Support a child&apos;s education</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.iconContainer}>
            <Gift size={48} color="#6366F1" />
          </View>
          <Text style={styles.welcomeTitle}>Make a Difference</Text>
          <Text style={styles.welcomeText}>
            Your contribution goes directly to a child&apos;s educational savings account
          </Text>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(tabs)/contribute/make-contribution')}
          >
            <View style={styles.actionCardLeft}>
              <View style={styles.actionIconContainer}>
                <DollarSign size={32} color="#6366F1" />
              </View>
              <View>
                <Text style={styles.actionCardTitle}>Make a Contribution</Text>
                <Text style={styles.actionCardSubtitle}>
                  Support a child&apos;s educational journey
                </Text>
              </View>
            </View>
            <ArrowRight size={24} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionCardLeft}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#ECFDF5' }]}>
                <Calendar size={32} color="#10B981" />
              </View>
              <View>
                <Text style={styles.actionCardTitle}>Set Up Recurring Gift</Text>
                <Text style={styles.actionCardSubtitle}>
                  Automate monthly contributions
                </Text>
              </View>
            </View>
            <ArrowRight size={24} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={styles.actionCardLeft}>
              <View style={[styles.actionIconContainer, { backgroundColor: '#FEF2F2' }]}>
                <Heart size={32} color="#EF4444" />
              </View>
              <View>
                <Text style={styles.actionCardTitle}>Special Occasion Gift</Text>
                <Text style={styles.actionCardSubtitle}>
                  Birthday, graduation, or holiday gift
                </Text>
              </View>
            </View>
            <ArrowRight size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Contributions</Text>
          <View style={styles.emptyState}>
            <DollarSign size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>No recent contributions</Text>
            <Text style={styles.emptySubtext}>
              Your giving history will appear here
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
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginTop: 8,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 16,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  actionIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  actionCardSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  scrollContent: {
    paddingBottom: 120,
  },
  recentSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
