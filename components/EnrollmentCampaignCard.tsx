import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Calendar, Users, Share2, Target } from 'lucide-react-native';

interface EnrollmentCampaignCardProps {
  childName: string;
  title: string;
  story: string;
  imageUrl?: string;
  goalAmount: number;
  currentAmount: number;
  enrollmentDeadline: Date;
  contributorsCount: number;
  campaignType: 'prepaid_enrollment' | 'investment_529' | 'dual_track';
  onContribute?: () => void;
  onShare?: () => void;
}

export default function EnrollmentCampaignCard({
  childName,
  title,
  story,
  imageUrl,
  goalAmount,
  currentAmount,
  enrollmentDeadline,
  contributorsCount,
  campaignType,
  onContribute,
  onShare,
}: EnrollmentCampaignCardProps) {
  const progress = Math.min((currentAmount / goalAmount) * 100, 100);
  const remaining = Math.max(goalAmount - currentAmount, 0);
  const daysRemaining = Math.ceil(
    (enrollmentDeadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const getCampaignTypeInfo = () => {
    switch (campaignType) {
      case 'prepaid_enrollment':
        return {
          badge: 'Florida Prepaid',
          color: '#7C3AED',
          icon: '🎓',
          description: 'Lock in tuition rates now',
        };
      case 'investment_529':
        return {
          badge: 'Investment 529',
          color: '#00D4AA',
          icon: '📈',
          description: 'Flexible savings plan',
        };
      case 'dual_track':
        return {
          badge: 'Dual-Track Strategy',
          color: '#F59E0B',
          icon: '🚀',
          description: 'Prepaid + Investment combo',
        };
    }
  };

  const campaignInfo = getCampaignTypeInfo();
  const isEnrollmentWindow =
    new Date().getMonth() >= 1 && new Date().getMonth() <= 3;

  return (
    <View style={styles.container}>
      {imageUrl && (
        <Image source={{ uri: imageUrl }} style={styles.image} />
      )}

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: `${campaignInfo.color}15` }]}>
            <Text style={styles.badgeIcon}>{campaignInfo.icon}</Text>
            <Text style={[styles.badgeText, { color: campaignInfo.color }]}>
              {campaignInfo.badge}
            </Text>
          </View>
          {isEnrollmentWindow && (
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentText}>ENROLLMENT OPEN</Text>
            </View>
          )}
        </View>

        <Text style={styles.childName}>{childName}'s Future</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.story} numberOfLines={3}>
          {story}
        </Text>

        <View style={styles.progressSection}>
          <View style={styles.amountRow}>
            <View>
              <Text style={styles.currentAmount}>
                ${currentAmount.toLocaleString()}
              </Text>
              <Text style={styles.goalAmount}>
                of ${goalAmount.toLocaleString()} goal
              </Text>
            </View>
            <View style={styles.progressBadge}>
              <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
            </View>
          </View>

          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                { width: `${progress}%`, backgroundColor: campaignInfo.color },
              ]}
            />
          </View>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Users size={16} color="#6B7280" strokeWidth={2} />
              <Text style={styles.statText}>{contributorsCount} supporters</Text>
            </View>
            <View style={styles.stat}>
              <Calendar size={16} color="#6B7280" strokeWidth={2} />
              <Text style={styles.statText}>{daysRemaining} days left</Text>
            </View>
          </View>
        </View>

        {remaining > 0 && (
          <View style={styles.remainingCard}>
            <Target size={18} color={campaignInfo.color} strokeWidth={2} />
            <Text style={styles.remainingText}>
              ${remaining.toLocaleString()} to reach enrollment goal
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.contributeButton, { backgroundColor: campaignInfo.color }]}
            onPress={onContribute}
            activeOpacity={0.8}
          >
            <Text style={styles.contributeButtonText}>Contribute Now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareButton}
            onPress={onShare}
            activeOpacity={0.8}
          >
            <Share2 size={20} color={campaignInfo.color} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  badgeIcon: {
    fontSize: 14,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  urgentBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgentText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#DC2626',
    letterSpacing: 0.5,
  },
  childName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    lineHeight: 26,
  },
  story: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 16,
  },
  progressSection: {
    marginBottom: 16,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  goalAmount: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  progressBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  remainingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  remainingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  contributeButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contributeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
