import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withRepeat,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import CharacterImage from './CharacterImage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LevelUpOverlayProps {
  visible: boolean;
  characterImageUrl?: string;
  newLevel: number;
  isEvolution: boolean;
  onClose: () => void;
}

const PARTICLE_COUNT = 8;

interface ParticleProps {
  index: number;
  isEvolution: boolean;
}

function Particle({ index, isEvolution }: ParticleProps) {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
    const radius = 120 + Math.random() * 40;
    const targetX = Math.cos(angle) * radius;
    const targetY = Math.sin(angle) * radius;
    const delay = 400 + index * 80;

    translateX.value = withDelay(delay, withTiming(targetX, { duration: 600 }));
    translateY.value = withDelay(delay, withTiming(targetY, { duration: 600 }));
    scale.value = withDelay(delay, withSpring(1));
    opacity.value = withDelay(
      delay,
      withRepeat(
        withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View style={[styles.particle, animatedStyle]}>
      <FontAwesome
        name="star"
        size={16 + Math.random() * 8}
        color={isEvolution ? '#FFD700' : '#FFD43B'}
      />
    </Animated.View>
  );
}

export default function LevelUpOverlay({
  visible,
  characterImageUrl,
  newLevel,
  isEvolution,
  onClose,
}: LevelUpOverlayProps) {
  const backgroundOpacity = useSharedValue(0);
  const characterScale = useSharedValue(0);
  const textScale = useSharedValue(0);
  const levelScale = useSharedValue(0);
  const tapHintOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Reset
      backgroundOpacity.value = 0;
      characterScale.value = 0;
      textScale.value = 0;
      levelScale.value = 0;
      tapHintOpacity.value = 0;

      // Sequence
      backgroundOpacity.value = withTiming(1, { duration: 300 });
      characterScale.value = withDelay(200, withSpring(1, { damping: 8, stiffness: 100 }));
      textScale.value = withDelay(500, withTiming(1, { duration: 400, easing: Easing.out(Easing.back(2)) }));
      levelScale.value = withDelay(700, withSpring(1, { damping: 10, stiffness: 120 }));
      tapHintOpacity.value = withDelay(1200, withTiming(0.6, { duration: 500 }));
    }
  }, [visible]);

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
  }));

  const characterStyle = useAnimatedStyle(() => ({
    transform: [{ scale: characterScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    transform: [{ scale: textScale.value }],
    opacity: textScale.value,
  }));

  const levelStyle = useAnimatedStyle(() => ({
    transform: [{ scale: levelScale.value }],
    opacity: levelScale.value,
  }));

  const tapHintStyle = useAnimatedStyle(() => ({
    opacity: tapHintOpacity.value,
  }));

  if (!visible) return null;

  const accentColor = isEvolution ? '#FFD700' : '#FF6B6B';
  const title = isEvolution ? '進化した！' : 'Level Up!';

  return (
    <TouchableOpacity
      style={styles.overlay}
      activeOpacity={1}
      onPress={onClose}
    >
      <Animated.View style={[styles.background, backgroundStyle]} />

      <Animated.View style={[styles.content, characterStyle]}>
        {/* Particles */}
        {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
          <Particle key={i} index={i} isEvolution={isEvolution} />
        ))}

        {/* Character */}
        <CharacterImage imageUrl={characterImageUrl} size={160} />
      </Animated.View>

      <Animated.View style={[styles.titleContainer, textStyle]}>
        <Text style={[styles.title, { color: accentColor }]}>
          {title}
        </Text>
      </Animated.View>

      <Animated.View style={[styles.levelContainer, levelStyle]}>
        <Text style={[styles.levelLabel, { color: isEvolution ? '#FFD700' : '#FFFFFF' }]}>
          Lv.{newLevel}
        </Text>
      </Animated.View>

      <Animated.View style={[styles.tapHint, tapHintStyle]}>
        <Text style={styles.tapHintText}>タップして閉じる</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
  },
  titleContainer: {
    marginTop: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  levelContainer: {
    marginTop: 12,
  },
  levelLabel: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
  },
  tapHint: {
    position: 'absolute',
    bottom: 80,
  },
  tapHintText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
});
