import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';

interface LargeButtonProps {
  title: string;
  onPress: () => void;
  color?: 'primary' | 'secondary' | 'danger' | 'success' | 'warning';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  subtitle?: string;
  count?: number;
}

export const LargeButton: React.FC<LargeButtonProps> = ({
  title,
  onPress,
  color = 'primary',
  size = 'large',
  disabled = false,
  style,
  textStyle,
  subtitle,
  count,
}) => {
  const handlePress = () => {
    if (!disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getColorStyles = () => {
    const colors = {
      primary: { backgroundColor: '#0066CC', textColor: '#FFFFFF' },
      secondary: { backgroundColor: '#6C757D', textColor: '#FFFFFF' },
      danger: { backgroundColor: '#DC3545', textColor: '#FFFFFF' },
      success: { backgroundColor: '#28A745', textColor: '#FFFFFF' },
      warning: { backgroundColor: '#FFC107', textColor: '#000000' },
    };
    return colors[color];
  };

  const getSizeStyles = () => {
    const sizes = {
      small: { minHeight: 60, fontSize: 18, padding: 12 },
      medium: { minHeight: 80, fontSize: 24, padding: 16 },
      large: { minHeight: 100, fontSize: 32, padding: 20 },
    };
    return sizes[size];
  };

  const colorStyles = getColorStyles();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: colorStyles.backgroundColor,
          minHeight: sizeStyles.minHeight,
          padding: sizeStyles.padding,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.title,
          { color: colorStyles.textColor, fontSize: sizeStyles.fontSize },
          textStyle,
        ]}
        numberOfLines={2}
        adjustsFontSizeToFit
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={[
            styles.subtitle,
            { color: colorStyles.textColor, opacity: 0.8 },
          ]}
        >
          {subtitle}
        </Text>
      )}
      {count !== undefined && (
        <Text
          style={[
            styles.count,
            { color: colorStyles.textColor },
          ]}
        >
          {count}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
    marginHorizontal: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 4,
  },
  count: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
});