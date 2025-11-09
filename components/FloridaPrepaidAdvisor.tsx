import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Sparkles, TrendingUp, DollarSign } from 'lucide-react-native';

interface FloridaPrepaidAdvisorProps {
  childAge?: number;
  currentSavings?: number;
  onSelectPlan?: (planType: string) => void;
}

const PLAN_OPTIONS = [
  {
    id: '4_year_university',
    name: '4-Year Florida University',
    payment: 119.05,
    description: 'Lock in tuition at Florida public universities',
    benefit: 'Guaranteed not to lose value',
  },
  {
    id: '2_year_college',
    name: '2-Year Florida College',
    payment: 33.32,
    description: 'Perfect for community college start',
    benefit: 'Most affordable option',
  },
  {
    id: '4_year_college',
    name: '4-Year Florida College',
    payment: 72.73,
    description: 'Four years at state/community college',
    benefit: 'Great middle ground',
  },
  {
    id: '2_plus_2',
    name: '2+2 Florida Plan',
    payment: 93.49,
    description: '2 years college + 2 years university',
    benefit: 'Save on early years',
  },
  {
    id: '1_year_dormitory',
    name: '1-Year Dormitory',
    payment: 35.83,
    description: 'Room and board coverage',
    benefit: 'Add to any plan',
  },
];

export default function FloridaPrepaidAdvisor({
  childAge = 5,
  currentSavings = 0,
  onSelectPlan,
}: FloridaPrepaidAdvisorProps) {
  const yearsUntilCollege = Math.max(18 - childAge, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Sparkles size={24} color="#00D4AA" strokeWidth={2} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.badge}>FLORIDA PREPAID AI ADVISOR</Text>
          <Text style={styles.title}>Lock In Tuition Now</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <TrendingUp size={20} color="#7C3AED" strokeWidth={2} />
          <Text style={styles.infoText}>
            {yearsUntilCollege} years until college
          </Text>
        </View>
        <View style={styles.infoRow}>
          <DollarSign size={20} color="#00D4AA" strokeWidth={2} />
          <Text style={styles.infoText}>
            Current savings: ${currentSavings.toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.enrollmentBanner}>
        <Text style={styles.enrollmentText}>
          🎓 Open Enrollment: February 1 - April 30
        </Text>
        <Text style={styles.enrollmentSubtext}>
          Lock in today's tuition rates for tomorrow's education
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Recommended Plans</Text>

      <ScrollView style={styles.plansList} showsVerticalScrollIndicator={false}>
        {PLAN_OPTIONS.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={styles.planCard}
            onPress={() => onSelectPlan?.(plan.id)}
            activeOpacity={0.7}
          >
            <View style={styles.planHeader}>
              <Text style={styles.planName}>{plan.name}</Text>
              <View style={styles.priceTag}>
                <Text style={styles.priceAmount}>${plan.payment}</Text>
                <Text style={styles.priceFrequency}>/month</Text>
              </View>
            </View>

            <Text style={styles.planDescription}>{plan.description}</Text>

            <View style={styles.benefitBadge}>
              <Text style={styles.benefitText}>✓ {plan.benefit}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.dualTrackInfo}>
        <Text style={styles.dualTrackTitle}>💡 Pro Tip: Dual-Track Strategy</Text>
        <Text style={styles.dualTrackText}>
          Use <Text style={styles.bold}>Florida Prepaid</Text> for fixed tuition costs,
          plus a <Text style={styles.bold}>Florida 529 Investment Plan</Text> for flexible
          expenses like books, room & board.
        </Text>
        <Text style={styles.dualTrackHighlight}>
          TipTap automatically routes parent payments to Prepaid and social
          contributions to Investment!
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E6FAF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#00D4AA',
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  infoCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#4B5563',
    marginLeft: 8,
    fontWeight: '500',
  },
  enrollmentBanner: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  enrollmentText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  enrollmentSubtext: {
    fontSize: 13,
    color: '#78350F',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  plansList: {
    maxHeight: 400,
    marginBottom: 16,
  },
  planCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#00D4AA',
  },
  priceFrequency: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 2,
  },
  planDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 18,
  },
  benefitBadge: {
    backgroundColor: '#E6FAF5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  benefitText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00D4AA',
  },
  dualTrackInfo: {
    backgroundColor: '#EDE9FE',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#7C3AED',
  },
  dualTrackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#5B21B6',
    marginBottom: 8,
  },
  dualTrackText: {
    fontSize: 13,
    color: '#6B21A8',
    lineHeight: 20,
    marginBottom: 8,
  },
  bold: {
    fontWeight: '700',
  },
  dualTrackHighlight: {
    fontSize: 12,
    color: '#7C3AED',
    fontWeight: '600',
    fontStyle: 'italic',
  },
});
