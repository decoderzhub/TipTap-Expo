import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ActionButtonProps {
  icon: string;
  label: string;
  count?: number;
  onPress: () => void;
  color?: string;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  label,
  count,
  onPress,
  color = '#FFFFFF',
}) => {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.button}>
        <Ionicons name={icon as any} size={32} color={color} />
        {count !== undefined && count > 0 && (
          <Text style={[styles.count, { color }]}>
            {count > 999 ? (count / 1000).toFixed(1) + 'K' : count}
          </Text>
        )}
      </View>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  button: {
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.6,
  },
  count: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
});
