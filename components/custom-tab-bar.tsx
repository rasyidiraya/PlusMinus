/**
 * components/custom-tab-bar.tsx — Floating Pill Tab Bar with Center FAB
 * ─────────────────────────────────────────────────────────────────────
 */

import React, { useRef, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Animated, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '@/contexts/theme-context';
import { House, ClockCounterClockwise, ChartPieSlice, UserCircle, Plus } from 'phosphor-react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');
const TAB_BAR_WIDTH = Math.min(width - 40, 360);

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  const router = useRouter();
  const fabScale = useRef(new Animated.Value(1)).current;

  const handleFabPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    // Bounce animation
    Animated.sequence([
      Animated.spring(fabScale, { toValue: 0.85, friction: 5, tension: 200, useNativeDriver: true }),
      Animated.spring(fabScale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }),
    ]).start();
    router.push('/add-transaction');
  };

  const getTabIcon = (routeName: string, isFocused: boolean) => {
    const size = 22;
    const color = isFocused ? colors.primary : colors.textMuted;
    const weight = isFocused ? 'fill' as const : 'regular' as const;

    switch (routeName) {
      case 'index': return <House size={size} color={color} weight={weight} />;
      case 'history': return <ClockCounterClockwise size={size} color={color} weight={weight} />;
      case 'statistics': return <ChartPieSlice size={size} color={color} weight={weight} />;
      case 'profile': return <UserCircle size={size} color={color} weight={weight} />;
      default: return <House size={size} color={color} weight={weight} />;
    }
  };

  // Split tabs: left 2, right 2 (center is FAB)
  const visibleRoutes = state.routes.filter((route) => {
    const { options } = descriptors[route.key];
    return (options as any).href !== null;
  });

  const leftTabs = visibleRoutes.slice(0, 2);
  const rightTabs = visibleRoutes.slice(2, 4);

  const renderTab = (route: any, index: number) => {
    const isFocused = state.index === state.routes.indexOf(route);

    const onPress = () => {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        onPress={onPress}
        style={styles.tab}
        activeOpacity={0.7}
      >
        <View style={[styles.tabInner, isFocused && styles.tabActive]}>
          {getTabIcon(route.name, isFocused)}
          {isFocused && (
            <View style={[styles.activeDot, { backgroundColor: colors.primary }]} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.bar, { 
        backgroundColor: colors.surface, 
        borderColor: colors.border,
        shadowColor: colors.shadow,
      }]}>
        {/* Left tabs */}
        <View style={styles.tabGroup}>
          {leftTabs.map((route, index) => renderTab(route, index))}
        </View>

        {/* Center FAB */}
        <Animated.View style={[styles.fabWrapper, { transform: [{ scale: fabScale }] }]}>
          <TouchableOpacity
            style={[styles.fab, { backgroundColor: colors.primary }]}
            onPress={handleFabPress}
            activeOpacity={0.85}
          >
            <Plus size={24} color="#FFF" weight="bold" />
          </TouchableOpacity>
        </Animated.View>

        {/* Right tabs */}
        <View style={styles.tabGroup}>
          {rightTabs.map((route, index) => renderTab(route, index + 2))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    width: width,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    flexDirection: 'row',
    width: TAB_BAR_WIDTH,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 12,
  },
  tabGroup: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-evenly',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    width: 52,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  tabActive: {},
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    position: 'absolute',
    bottom: 2,
  },
  fabWrapper: {
    marginTop: -28,
    zIndex: 10,
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00D1D1',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
});
