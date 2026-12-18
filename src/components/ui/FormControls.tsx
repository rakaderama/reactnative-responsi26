import { FontAwesome5 } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

type FormInputProps = TextInputProps & {
  label: string;
  compact?: boolean;
};

export function FormInput({ label, style, compact = false, ...props }: FormInputProps) {
  return (
    <View style={[styles.field, compact && styles.compactField]}>
      <Text style={[styles.label, compact && styles.compactLabel]}>{label}</Text>
      <TextInput
        {...props}
        scrollEnabled={compact && props.multiline ? false : props.scrollEnabled}
        placeholderTextColor="#8a969d"
        style={[
          styles.input,
          props.multiline && styles.multiline,
          compact && styles.compactInput,
          compact && props.multiline && styles.compactMultiline,
          style,
        ]}
      />
    </View>
  );
}

export function PrimaryButton({
  title,
  icon,
  variant = 'primary',
  loading = false,
  disabled = false,
  compact = false,
  onPress,
}: {
  title: string;
  icon: 'crosshairs' | 'map-marker-alt' | 'save';
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onPress: () => void;
}) {
  const secondary = variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compactButton,
        secondary ? styles.secondary : styles.primary,
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={secondary ? '#087f82' : '#fff'} />
      ) : (
        <FontAwesome5
          name={icon}
          color={secondary ? '#087f82' : '#fff'}
          size={15}
        />
      )}
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 14,
  },
  compactField: {
    marginTop: 5,
  },
  label: {
    marginBottom: 7,
    color: '#35464d',
    fontSize: 13,
    fontWeight: '700',
  },
  compactLabel: {
    marginBottom: 3,
    fontSize: 12,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#d7dfe2',
    borderRadius: 10,
    backgroundColor: '#fff',
    color: '#26343b',
    fontSize: 14,
  },
  multiline: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  compactInput: {
    minHeight: 32,
    paddingVertical: 4,
  },
  compactMultiline: {
    minHeight: 40,
  },
  button: {
    minHeight: 46,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 12,
  },
  compactButton: {
    minHeight: 36,
    flex: 0,
  },
  primary: {
    borderColor: '#087f82',
    backgroundColor: '#087f82',
  },
  secondary: {
    borderColor: '#087f82',
    backgroundColor: '#fff',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryText: {
    color: '#087f82',
  },
});
