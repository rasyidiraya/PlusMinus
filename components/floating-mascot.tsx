import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';
import { Image } from 'expo-image';

type FloatingMascotProps = {
  width?: number;
  height?: number;
  style?: any;
};

export default function FloatingMascot({ width = 180, height = 180, style }: FloatingMascotProps) {
  const floating = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(floating, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(floating, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateY = floating.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12], // Melayang 12px ke atas
  });

  return (
    <Animated.View style={[style, { transform: [{ translateY }] }]}>
      <Image source={require('@/assets/animasi/cat-maskot.svg')} style={{ width, height }} contentFit="contain" />
    </Animated.View>
  );
}
