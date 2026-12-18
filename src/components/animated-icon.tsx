import { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

export function AnimatedSplashOverlay() {
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    SplashScreen.hideAsync().catch((error: unknown) => {
      console.error('Gagal menyembunyikan splash screen:', error);
    });

    const animation = Animated.sequence([
      Animated.delay(250),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 350,
        useNativeDriver: false,
      }),
    ]);
    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.overlay, { opacity }]}
    >
      <Image
        source={require('../../assets/images/university-emblem.png')}
        style={styles.emblem}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: '#fff',
    justifyContent: 'center',
    zIndex: 1,
  },
  emblem: {
    height: 96,
    width: 96,
  },
});
