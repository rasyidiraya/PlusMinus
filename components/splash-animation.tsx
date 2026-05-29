/**
 * components/splash-animation.tsx — Mascot Animated Splash Screen
 * ───────────────────────────────────────────────────────────────
 * Thematic Morphing: Cat Mascot pops up, Plus (+) and Minus (-) orbit,
 * then collide resulting in an explosion that reveals the PlusMinus Logo.
 * 
 * Uses React Native Animated API & expo-image for SVG.
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions, Easing } from 'react-native';
import { Plus, Minus } from 'phosphor-react-native';
import { Image } from 'expo-image';
import AppLogo from './app-logo';

const { width, height } = Dimensions.get('window');

type SplashAnimationProps = {
  onAnimationFinish: () => void;
};

export default function SplashAnimation({ onAnimationFinish }: SplashAnimationProps) {
  // Cat Mascot
  const catOpacity = useRef(new Animated.Value(0)).current;
  const catScale = useRef(new Animated.Value(0.3)).current;
  const catTranslateY = useRef(new Animated.Value(200)).current;

  // Plus icon
  const plusOpacity = useRef(new Animated.Value(0)).current;
  const plusTranslateX = useRef(new Animated.Value(0)).current;
  const plusTranslateY = useRef(new Animated.Value(0)).current;

  // Minus icon
  const minusOpacity = useRef(new Animated.Value(0)).current;
  const minusTranslateX = useRef(new Animated.Value(0)).current;
  const minusTranslateY = useRef(new Animated.Value(0)).current;

  // Explosion / Glow
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const glowScale = useRef(new Animated.Value(0.1)).current;

  // Logo & Text
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const nameTranslateY = useRef(new Animated.Value(30)).current;

  // Screen fade out
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const sequence = Animated.sequence([
      // Phase 1: Cat pops up (0 - 500ms)
      Animated.parallel([
        Animated.timing(catOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(catTranslateY, { toValue: 0, friction: 5, tension: 60, useNativeDriver: true }),
        Animated.spring(catScale, { toValue: 1.1, friction: 5, tension: 60, useNativeDriver: true }),
      ]),

      // Phase 2: Plus & Minus pop out from Cat (500 - 900ms)
      Animated.parallel([
        Animated.timing(plusOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(minusOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(plusTranslateX, { toValue: -90, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.spring(plusTranslateY, { toValue: -60, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.spring(minusTranslateX, { toValue: 90, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.spring(minusTranslateY, { toValue: -60, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.timing(catScale, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),

      // Phase 3: Wait a bit, then they crash into the center (900 - 1400ms)
      Animated.delay(400),
      Animated.parallel([
        Animated.timing(plusTranslateX, { toValue: 0, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        Animated.timing(plusTranslateY, { toValue: 0, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        Animated.timing(minusTranslateX, { toValue: 0, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        Animated.timing(minusTranslateY, { toValue: 0, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
        Animated.timing(catScale, { toValue: 0, duration: 300, easing: Easing.in(Easing.ease), useNativeDriver: true }),
      ]),

      // Phase 4: EXPLOSION! And Logo Reveal (1400 - 1900ms)
      Animated.parallel([
        Animated.timing(plusOpacity, { toValue: 0, duration: 50, useNativeDriver: true }),
        Animated.timing(minusOpacity, { toValue: 0, duration: 50, useNativeDriver: true }),
        Animated.timing(catOpacity, { toValue: 0, duration: 50, useNativeDriver: true }),

        Animated.timing(glowOpacity, { toValue: 0.9, duration: 150, useNativeDriver: true }),
        Animated.timing(glowScale, { toValue: 3, duration: 350, easing: Easing.out(Easing.ease), useNativeDriver: true }),

        Animated.timing(logoOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 4, tension: 50, useNativeDriver: true }),
      ]),

      Animated.timing(glowOpacity, { toValue: 0, duration: 400, useNativeDriver: true }), // fade out explosion

      // Phase 5: App Name slides up (1900 - 2300ms)
      Animated.parallel([
        Animated.timing(nameOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(nameTranslateY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),

      // Phase 6: Hold, then fade out screen (2300 - 3000ms)
      Animated.delay(600),
      Animated.timing(screenOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]);

    const timer = setTimeout(() => {
      sequence.start(() => {
        onAnimationFinish();
      });
    }, 150);

    return () => {
      clearTimeout(timer);
      sequence.stop();
    };
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      {/* Background Gradient Effect */}
      <View style={styles.bgGradient} />

      {/* Explosion Glow Effect */}
      <Animated.View style={[
        styles.glow,
        { transform: [{ scale: glowScale }], opacity: glowOpacity }
      ]} />

      {/* Merged PlusMinus Logo (Hidden initially, revealed after explosion) */}
      <Animated.View style={[
        styles.logoContainer,
        {
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }
      ]}>
        <AppLogo size={76} withBackground={true} />
      </Animated.View>

      {/* Cat Mascot */}
      <Animated.View style={[
        styles.catContainer,
        {
          opacity: catOpacity,
          transform: [
            { scale: catScale },
            { translateY: catTranslateY },
          ],
        }
      ]}>
        <Image
          source={require('../assets/animasi/cat-maskot.svg')}
          style={{ width: 220, height: 220 }}
          contentFit="contain"
        />
      </Animated.View>

      {/* Plus Icon (+) - Glowing Green */}
      <Animated.View style={[
        styles.iconContainer,
        {
          opacity: plusOpacity,
          transform: [
            { translateX: plusTranslateX },
            { translateY: plusTranslateY },
          ],
        }
      ]}>
        <View style={[styles.iconCircle, styles.glowGreen]}>
          <Plus size={44} color="#34D399" weight="bold" />
        </View>
      </Animated.View>

      {/* Minus Icon (-) - Glowing Red */}
      <Animated.View style={[
        styles.iconContainer,
        {
          opacity: minusOpacity,
          transform: [
            { translateX: minusTranslateX },
            { translateY: minusTranslateY },
          ],
        }
      ]}>
        <View style={[styles.iconCircle, styles.glowRed]}>
          <Minus size={44} color="#F87171" weight="bold" />
        </View>
      </Animated.View>

      {/* App Name */}
      <Animated.View style={[
        styles.nameContainer,
        {
          opacity: nameOpacity,
          transform: [{ translateY: nameTranslateY }],
        }
      ]}>
        <Text style={styles.appName}>
          <Text style={{ color: '#34D399', textShadowColor: 'rgba(52, 211, 153, 0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 }}>Plus</Text>
          <Text style={{ color: '#F87171', textShadowColor: 'rgba(248, 113, 113, 0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 }}>Minus</Text>
        </Text>
        <Text style={styles.appTagline}>Meowney Tracker</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B16',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgGradient: {
    position: 'absolute',
    width: width * 2,
    height: width * 2,
    borderRadius: width,
    backgroundColor: '#E8625B',
    opacity: 0.05,
  },
  glow: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#E8625B',
    shadowColor: '#E8625B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 20,
  },
  catContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  iconContainer: {
    position: 'absolute',
    zIndex: 5,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E1E30',
  },
  logoContainer: {
    position: 'absolute',
    zIndex: 20,
  },
  nameContainer: {
    position: 'absolute',
    bottom: height * 0.22,
    alignItems: 'center',
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#F9FAFB',
    letterSpacing: 4,
  },
  appTagline: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
    fontWeight: '500',
    letterSpacing: 1,
  },
  glowGreen: {
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  glowRed: {
    backgroundColor: 'rgba(248, 113, 113, 0.15)',
    shadowColor: '#F87171',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
});
