import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#00D4AA',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.5)',
        tabBarStyle: {
          backgroundColor: 'rgba(0, 0, 0, 0.98)',
          borderTopWidth: 0,
          height: 85 + insets.bottom,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 20,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
          position: 'absolute',
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name="home"
              size={focused ? 25 : 24}
              color={color}
              style={{ marginBottom: -2 }}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="discover"
        options={{
          title: 'Friends',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name="people-outline"
              size={focused ? 25 : 24}
              color={color}
              style={{ marginBottom: -2 }}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="contribute"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <View style={styles.centerButtonContainer}>
              {/* Red background layer */}
              <View style={[styles.redLayer, focused && styles.layerPressed]} />
              {/* Teal center with dollar sign */}
              <View style={[styles.tealLayer, focused && styles.layerPressed]}>
                <Text style={styles.dollarSign}>$</Text>
              </View>
              {/* Purple background layer */}
              <View style={[styles.purpleLayer, focused && styles.layerPressed]} />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.inboxIconWrapper}>
              <Ionicons
                name="chatbubble-ellipses-outline"
                size={focused ? 25 : 24}
                color={color}
                style={{ marginBottom: -2 }}
              />
              <View style={styles.notificationBadge}>
                <View style={styles.notificationDot} />
              </View>
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name="person-outline"
              size={focused ? 25 : 24}
              color={color}
              style={{ marginBottom: -2 }}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="contribute/make-contribution"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="discover/demo-data"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="index/milestone-comments"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="index/demo-data"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile/add-child"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile/analytics"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile/contribution-history"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile/create-milestone"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile/settings"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  centerButtonContainer: {
    width: 45,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  redLayer: {
    position: 'absolute',
    width: 35,
    height: 25,
    backgroundColor: '#FF0050',
    borderRadius: 7,
    left: -2,
  },
  tealLayer: {
    position: 'absolute',
    width: 35,
    height: 25,
    backgroundColor: '#00D4AA',
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  purpleLayer: {
    position: 'absolute',
    width: 35,
    height: 25,
    backgroundColor: '#7C3AED',
    borderRadius: 7,
    right: -2,
  },
  dollarSign: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  centerButtonPressed: {
    transform: [{ scale: 0.9 }],
  },
  layerPressed: {
    transform: [{ scale: 0.9 }],
  },
  inboxIconWrapper: {
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF0050',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationDot: {
    width: 2,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
});
