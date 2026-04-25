import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppColors } from '@/constants/theme';

export type AlertOptions = {
  title: string;
  message: string;
  type?: 'info' | 'danger' | 'success';
  buttons?: {
    text: string;
    style?: 'cancel' | 'destructive' | 'default';
    onPress?: () => void;
  }[];
};

type AlertContextType = {
  showAlert: (options: AlertOptions) => void;
  hideAlert: () => void;
};

const AlertContext = createContext<AlertContextType | undefined>(undefined);

import { useTheme } from '@/contexts/theme-context';

export function AlertProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [config, setConfig] = useState<AlertOptions | null>(null);

  const showAlert = (options: AlertOptions) => {
    setConfig(options);
    setVisible(true);
  };

  const hideAlert = () => {
    setVisible(false);
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      {visible && config && (
        <AlertModal config={config} onClose={hideAlert} />
      )}
    </AlertContext.Provider>
  );
}

export const useCustomAlert = () => {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error('useCustomAlert must be used within AlertProvider');
  return ctx;
};

function AlertModal({ config, onClose }: { config: AlertOptions; onClose: () => void }) {
  const { colors, isDark } = useTheme();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true })
    ]).start();
  }, []);

  const handleClose = (onPress?: () => void) => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 150, useNativeDriver: true })
    ]).start(() => {
      onClose();
      if (onPress) onPress();
    });
  };

  const buttons = config.buttons || [{ text: 'OK', onPress: () => {} }];
  const iconName = config.type === 'danger' ? 'warning' : config.type === 'success' ? 'checkmark-circle' : 'information-circle';
  
  // Use theme colors for icons
  const iconColor = config.type === 'danger' ? colors.danger : config.type === 'success' ? colors.plus : colors.primary;

  return (
    <Modal transparent visible animationType="none">
      <View style={styles.overlay}>
        <Animated.View style={[styles.overlayBg, { opacity: fadeAnim }]} />
        <Animated.View style={[
          styles.dialog, 
          { 
            backgroundColor: colors.surface, 
            borderColor: colors.border,
            opacity: fadeAnim, 
            transform: [{ scale: scaleAnim }] 
          }
        ]}>
          
          <View style={[styles.iconBox, { backgroundColor: iconColor + '20' }]}>
            <Ionicons name={iconName} size={28} color={iconColor} />
          </View>
          
          <Text style={[styles.title, { color: colors.textPrimary }]}>{config.title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{config.message}</Text>
          
          <View style={styles.buttonRow}>
            {buttons.map((btn, i) => {
              const isCancel = btn.style === 'cancel';
              const isDanger = btn.style === 'destructive';
              return (
                <TouchableOpacity
                  key={i}
                  activeOpacity={0.8}
                  style={[
                    styles.button,
                    { backgroundColor: colors.primary },
                    isCancel && [styles.buttonCancel, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }],
                    isDanger && [styles.buttonDanger, { backgroundColor: colors.danger + '25' }],
                  ]}
                  onPress={() => handleClose(btn.onPress)}
                >
                  <Text style={[
                    styles.buttonText,
                    isCancel && [styles.buttonTextCancel, { color: colors.textSecondary }],
                    isDanger && [styles.buttonTextDanger, { color: colors.danger }],
                  ]}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, zIndex: 9999 },
  overlayBg: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 5, 10, 0.7)' },
  dialog: {
    borderRadius: 28, padding: 24,
    width: '100%', maxWidth: 360, alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4, shadowRadius: 24, elevation: 15,
  },
  iconBox: { 
    width: 60, height: 60, borderRadius: 30, 
    justifyContent: 'center', alignItems: 'center', marginBottom: 16 
  },
  title: { fontSize: 18, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  message: { fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  buttonRow: { flexDirection: 'row', gap: 12, width: '100%' },
  button: { flex: 1, paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  buttonCancel: { borderWidth: 1 },
  buttonDanger: {},
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  buttonTextCancel: {},
  buttonTextDanger: {},
});
