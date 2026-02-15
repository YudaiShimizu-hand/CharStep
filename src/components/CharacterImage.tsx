import React from 'react';
import { Image, View, StyleSheet } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { getCharacterImage } from '@/src/constants/characterImages';

interface CharacterImageProps {
  imageUrl: string | undefined;
  size: number;
  fallbackColor?: string;
}

export default function CharacterImage({ imageUrl, size, fallbackColor = '#999' }: CharacterImageProps) {
  const source = imageUrl ? getCharacterImage(imageUrl) : null;

  if (!source) {
    return (
      <FontAwesome name="user" size={size * 0.5} color={fallbackColor} />
    );
  }

  return (
    <Image
      source={source}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  );
}
