import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, DollarSign, Heart, Calendar, CheckCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Child {
  id: string;
  first_name: string;
  current_savings: number;
  savings_goal: number;
  families: {
    family_name: string;
  };
}

const quickAmounts = [10, 25, 50, 100, 250, 500];

export default function MakeContributionScreen() {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      const { data, error } = await supabase
        .from('children')
        .select(`
          id,
          first_name,
          current_savings,
          savings_goal,
          families!inner (family_name)
        `)
        .limit(20);

      if (error) throw error;

      const formattedData = (data || []).map((child: any) => ({
        ...child,
        families: Array.isArray(child.families) ? child.families[0] : child.families,
      }));

      setChildren(formattedData);
      if (data && data.length > 0) {
        setSelectedChild(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching children:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!amount || !selectedChild) {
      Alert.alert('Error', 'Please select a child and enter an amount');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setSubmitting(true);

    try {
      const selectedChildData = children.find(c => c.id === selectedChild);
      if (!selectedChildData) throw new Error('Child not found');

      const { data: familyData } = await supabase
        .from('families')
        .select('id, user_id')
        .eq('id', selectedChildData.families?.family_name)
        .maybeSingle();

      const { error: contributionError } = await supabase.from('contributions').insert({
        from_user_id: user?.id || null,
        from_name: user?.email || 'Anonymous',
        to_child_id: selectedChild,
        to_family_id: familyData?.id || selectedChild,
        amount: numAmount,
        message: message || null,
        is_recurring: isRecurring,
        frequency: isRecurring ? frequency : null,
        payment_status: 'completed',
      });

      if (contributionError) throw contributionError;

      const newSavings =
        parseFloat(selectedChildData.current_savings.toString()) + numAmount;
      await supabase
        .from('children')
        .update({ current_savings: newSavings })
        .eq('id', selectedChild);

      const goalProgress = selectedChildData.savings_goal > 0
        ? (newSavings / selectedChildData.savings_goal) * 100
        : 0;

      if (goalProgress >= 25 && goalProgress < 50) {
        await supabase.from('achievements').insert({
          child_id: selectedChild,
          achievement_type: 'savings_milestone',
          title: '25% Savings Milestone',
          description: 'Reached 25% of college savings goal!',
          badge_icon: '🎯',
          threshold_value: selectedChildData.savings_goal * 0.25,
        });
      }

      Alert.alert(
        'Success!',
        `Your $${numAmount} contribution has been sent to ${selectedChildData.first_name}!`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      console.error('Error submitting contribution:', error);
      Alert.alert('Error', error.message || 'Failed to process contribution');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      </SafeAreaView>
    );
  }

  const selectedChildData = children.find(c => c.id === selectedChild);
  const numAmount = parseFloat(amount) || 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <X size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Make Contribution</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Child</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.childSelector}>
              {children.map(child => (
                <TouchableOpacity
                  key={child.id}
                  style={[
                    styles.childCard,
                    selectedChild === child.id && styles.childCardSelected,
                  ]}
                  onPress={() => setSelectedChild(child.id)}
                >
                  <View style={styles.childCardAvatar}>
                    <Text style={styles.childCardAvatarText}>
                      {child.first_name[0].toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.childCardName}>{child.first_name}</Text>
                  <Text style={styles.childCardFamily}>
                    {child.families?.family_name || 'Family'}
                  </Text>
                  {selectedChild === child.id && (
                    <View style={styles.selectedBadge}>
                      <CheckCircle size={20} color="#10B981" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {selectedChildData && (
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Current Progress</Text>
              <Text style={styles.progressAmount}>
                ${selectedChildData.current_savings.toFixed(0)} of $
                {selectedChildData.savings_goal.toFixed(0)}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(
                      (selectedChildData.current_savings / selectedChildData.savings_goal) *
                        100,
                      100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contribution Amount</Text>
          <View style={styles.quickAmounts}>
            {quickAmounts.map(value => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.quickAmountButton,
                  amount === value.toString() && styles.quickAmountButtonActive,
                ]}
                onPress={() => setAmount(value.toString())}
              >
                <Text
                  style={[
                    styles.quickAmountText,
                    amount === value.toString() && styles.quickAmountTextActive,
                  ]}
                >
                  ${value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.customAmountContainer}>
            <View style={styles.amountInputContainer}>
              <DollarSign size={24} color="#6B7280" />
              <TextInput
                style={styles.amountInput}
                placeholder="Custom amount"
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={styles.recurringToggle}
            onPress={() => setIsRecurring(!isRecurring)}
          >
            <View style={styles.recurringLeft}>
              <Calendar size={20} color="#6366F1" />
              <View>
                <Text style={styles.recurringText}>Make this recurring</Text>
                {isRecurring && (
                  <Text style={styles.recurringSubtext}>
                    Charged {frequency === 'monthly' ? 'monthly' : 'yearly'}
                  </Text>
                )}
              </View>
            </View>
            <View style={[styles.toggle, isRecurring && styles.toggleActive]}>
              <View style={[styles.toggleCircle, isRecurring && styles.toggleCircleActive]} />
            </View>
          </TouchableOpacity>

          {isRecurring && (
            <View style={styles.frequencySelector}>
              <TouchableOpacity
                style={[
                  styles.frequencyButton,
                  frequency === 'monthly' && styles.frequencyButtonActive,
                ]}
                onPress={() => setFrequency('monthly')}
              >
                <Text
                  style={[
                    styles.frequencyButtonText,
                    frequency === 'monthly' && styles.frequencyButtonTextActive,
                  ]}
                >
                  Monthly
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.frequencyButton,
                  frequency === 'yearly' && styles.frequencyButtonActive,
                ]}
                onPress={() => setFrequency('yearly')}
              >
                <Text
                  style={[
                    styles.frequencyButtonText,
                    frequency === 'yearly' && styles.frequencyButtonTextActive,
                  ]}
                >
                  Yearly
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Personal Message (Optional)</Text>
          <TextInput
            style={styles.messageInput}
            placeholder="Write an encouraging message..."
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
            placeholderTextColor="#9CA3AF"
            textAlignVertical="top"
          />
        </View>

        {numAmount > 0 && selectedChildData && (
          <View style={styles.impactCard}>
            <Heart size={28} color="#EF4444" />
            <Text style={styles.impactTitle}>Your Impact</Text>
            <Text style={styles.impactText}>
              ${numAmount} will bring {selectedChildData.first_name}{' '}
              {(
                ((selectedChildData.current_savings + numAmount) /
                  selectedChildData.savings_goal) *
                100
              ).toFixed(1)}
              % closer to their college goal!
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.submitButton,
            (!amount || submitting) && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!amount || submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              {amount && !isNaN(parseFloat(amount))
                ? `Contribute $${amount}`
                : 'Enter an amount'}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          In a production app, this would integrate with Stripe for secure payments.
          For now, contributions are simulated.
        </Text>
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
  section: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  childSelector: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 4,
  },
  childCard: {
    width: 120,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  childCardSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  childCardAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  childCardAvatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
  },
  childCardName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 4,
  },
  childCardFamily: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  progressSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  progressAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  quickAmounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  quickAmountButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  quickAmountButtonActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  quickAmountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  quickAmountTextActive: {
    color: '#6366F1',
  },
  customAmountContainer: {
    marginTop: 8,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
  },
  recurringToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  recurringLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recurringText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  recurringSubtext: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E5E7EB',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#6366F1',
  },
  toggleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  toggleCircleActive: {
    alignSelf: 'flex-end',
  },
  frequencySelector: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  frequencyButtonActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#6366F1',
  },
  frequencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  frequencyButtonTextActive: {
    color: '#6366F1',
  },
  messageInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  impactCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: 24,
    marginHorizontal: 20,
    marginTop: 8,
    alignItems: 'center',
  },
  impactTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 12,
    marginBottom: 8,
  },
  impactText: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  submitButton: {
    height: 56,
    backgroundColor: '#6366F1',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  submitButtonDisabled: {
    backgroundColor: '#D1D5DB',
    shadowOpacity: 0,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    marginHorizontal: 20,
    marginBottom: 40,
    fontStyle: 'italic',
  },
});
