import React from 'react';
import { View, StyleSheet } from 'react-native';

interface GradientOverlayProps {
  position?: 'top' | 'bottom' | 'both';
}

export const GradientOverlay: React.FC<GradientOverlayProps> = ({
  position = 'bottom',
}) => {
  return (
    <>
      {(position === 'top' || position === 'both') && (
        <View style={styles.topOverlay} />
      )}
      {(position === 'bottom' || position === 'both') && (
        <View style={styles.bottomOverlay} />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
});
