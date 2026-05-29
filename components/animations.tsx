/**
 * components/animations.tsx — Shared Animation Wrappers
 * ──────────────────────────────────────────────────────
 * Reusable animated wrappers. Dipakai di Dashboard, History, Login, dll.
 * Menghilangkan duplikasi FadeSlide di 3+ file.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

// ─── FadeSlide: Fade in + slide from direction ─────────────────
type FadeSlideProps = {
  delay?: number;
  from?: 'bottom' | 'left' | 'right';
  duration?: number;
  children: React.ReactNode;
  style?: any;
};

export function FadeSlide({ delay = 0, from = 'bottom', duration = 400, children, style }: FadeSlideProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(
    new Animated.Value(from === 'left' ? -30 : from === 'right' ? 30 : 25)
  ).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration, useNativeDriver: true }),
        Animated.spring(translate, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  const translateProp =
    from === 'left' || from === 'right'
      ? { translateX: translate }
      : { translateY: translate };

  return (
    <Animated.View style={[style, { opacity, transform: [translateProp] }]}>
      {children}
    </Animated.View>
  );
}

// ─── ScaleIn: Scale + fade in ──────────────────────────────────
type ScaleInProps = {
  delay?: number;
  children: React.ReactNode;
  style?: any;
};

export function ScaleIn({ delay = 0, children, style }: ScaleInProps) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}

// ─── PressableCard: Scale feedback on press ────────────────────
type PressableCardProps = {
  children: React.ReactNode;
  style?: any;
  onPress?: () => void;
  haptic?: boolean;
};

export function PressableCard({ children, style, onPress, haptic = true }: PressableCardProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, { toValue: 0.97, friction: 8, tension: 100, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
