import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Users, Clock, Target } from 'lucide-react-native';

interface PaymentPoolCardProps {
  title: string;
  description?: string;
  goalAmount: number;
  currentAmount: number;
  deadline: Date;
  contributorsCount: number;
  poolType: 'monthly_payment' | 'enrollment_lump_sum' | 'catch_up_payment';
  onContribute?: () => void;
  onViewDetails?: () => void;
}

export default function PaymentPoolCard({
  title,
  description,
  goalAmount,
  currentAmount,
  deadline,
  contributorsCount,
  poolType,
  onContribute,
  onViewDetails,
}: PaymentPoolCardProps) {
  const progress = Math.min((currentAmount / goalAmount) * 100, 100);
  const remaining = Math.max(goalAmount - currentAmount, 0);
  const daysRemaining = Math.ceil(
    (deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const getPoolTypeInfo = () => {
    switch (poolType) {
      case 'monthly_payment':
        return { icon: '💰', color: '#00D4AA', label: 'Monthly Payment' };
      case 'enrollment_lump_sum':
        return { icon: '🎓', color: '#7C3AED', label: 'Enrollment Fund' };
      case 'catch_up_payment':
        return { icon: '⚡', color: '#F59E0B', label: 'Catch Up' };
    }
  };

  const poolInfo = getPoolTypeInfo();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onViewDetails}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <Text style={styles.poolIcon}>{poolInfo.icon}</Text>
        <View style={styles.headerText}>
          <Text style={styles.poolType}>{poolInfo.label}</Text>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>

      {description && (
        <Text style={styles.description}>{description}</Text>
      )}

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>
            ${currentAmount.toLocaleString()} raised
          </Text>
          <Text style={styles.goalText}>
            of ${goalAmount.toLocaleString()}
          </Text>
        </View>

        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              { width: `${progress}%`, backgroundColor: poolInfo.color },
            ]}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Users size={16} color="#6B7280" strokeWidth={2} />
            <Text style={styles.statText}>
              {contributorsCount} {contributorsCount === 1 ? 'contributor' : 'contributors'}
            </Text>
          </View>
          <View style={styles.stat}>
            <Clock size={16} color="#6B7280" strokeWidth={2} />
            <Text style={styles.statText}>
              {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'} left
            </Text>
          </View>
        </View>
      </View>

      {remaining > 0 && (
        <View style={styles.remainingBanner}>
          <Target size={16} color="#DC2626" strokeWidth={2} />
          <Text style={styles.remainingText}>
            ${remaining.toLocaleString()} still needed
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.contributeButton, { backgroundColor: poolInfo.color }]}
        onPress={onContribute}
        activeOpacity={0.8}
      >
        <Text style={styles.contributeButtonText}>Contribute Now</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  poolIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  poolType: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  goalText: {
    fontSize: 13,
    color: '#6B7280',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 12,
    color: '#6B7280',
  },
  remainingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  remainingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
  },
  contributeButton: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contributeButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
