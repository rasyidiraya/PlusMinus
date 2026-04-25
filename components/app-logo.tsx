/**
 * components/app-logo.tsx
 * ───────────────────────
 * Custom PlusMinus SVG Logo component.
 * Replaces the generic Phosphor icon with a custom colored one
 * where (+) is glowing green and (-) is glowing red.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Svg, Path } from 'react-native-svg';

type AppLogoProps = {
  size?: number;
  withBackground?: boolean;
};

export default function AppLogo({ size = 72, withBackground = false }: AppLogoProps) {
  const SvgContent = (
    <Svg width={size} height={size} viewBox="0 0 256 256" fill="none">
      {/* Slash - White */}
      <Path d="M213.66,42.34l-171.32,171.32a8,8,0,0,1-11.32-11.32L202.34,31.02a8,8,0,0,1,11.32,11.32Z" fill="#FFFFFF" />
      {/* Plus - Glowing Green */}
      <Path d="M120,72a8,8,0,0,1-8,8H80v32a8,8,0,0,1-16,0V80H32a8,8,0,0,1,0-16H64V32a8,8,0,0,1,16,0V64h32A8,8,0,0,1,120,72Z" fill="#34D399" />
      {/* Minus - Glowing Red */}
      <Path d="M224,192a8,8,0,0,1-8,8H144a8,8,0,0,1,0-16h72A8,8,0,0,1,224,192Z" fill="#F87171" />
    </Svg>
  );

  if (!withBackground) {
    return SvgContent;
  }

  // If withBackground is true, calculate box size based on icon size
  const boxSize = size * (100 / 72); 
  return (
    <View style={[styles.logoBox, { width: boxSize, height: boxSize, borderRadius: boxSize * 0.28 }]}>
      {SvgContent}
    </View>
  );
}

const styles = StyleSheet.create({
  logoBox: {
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
