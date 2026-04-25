/**
 * components/number-ticker.tsx — Animated Number Counter
 * ──────────────────────────────────────────────────────
 * Animates numbers counting up from 0 to target value.
 * Creates a satisfying "money counting" effect.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Text, Animated, TextStyle } from 'react-native';

type NumberTickerProps = {
  value: number;
  duration?: number;
  formatter?: (val: number) => string;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
};

export default function NumberTicker({
  value,
  duration = 600,
  formatter,
  style,
  numberOfLines,
  adjustsFontSizeToFit,
}: NumberTickerProps) {
  const animValue = useRef(new Animated.Value(0)).current;
  const [displayValue, setDisplayValue] = useState('0');
  const prevValue = useRef(0);

  useEffect(() => {
    // Animate from previous value to new value
    animValue.setValue(prevValue.current);
    
    Animated.timing(animValue, {
      toValue: value,
      duration,
      useNativeDriver: false, // We need to read the value, can't use native driver
    }).start();

    // Listen for animated value changes
    const listener = animValue.addListener(({ value: v }) => {
      const formatted = formatter ? formatter(Math.round(v)) : Math.round(v).toString();
      setDisplayValue(formatted);
    });

    prevValue.current = value;

    return () => {
      animValue.removeListener(listener);
    };
  }, [value]);

  return (
    <Text style={style} numberOfLines={numberOfLines} adjustsFontSizeToFit={adjustsFontSizeToFit}>
      {displayValue}
    </Text>
  );
}
