import React, {useEffect, useState} from 'react';
import {Image, StyleSheet, Text, View} from 'react-native';
import {colors, radius} from '../theme';

interface Props {
  images: string[];
  emoji?: string;
  size: number;
  animate?: boolean;
}

// Flips between an exercise's start and end frames to suggest motion.
export default function ExerciseImage({images, emoji, size, animate = true}: Props) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!animate || images.length < 2) {
      return;
    }
    const t = setInterval(() => setFrame(f => (f + 1) % images.length), 1000);
    return () => clearInterval(t);
  }, [animate, images.length]);

  const box = {width: size, height: size, borderRadius: radius.md};

  if (images.length === 0) {
    return (
      <View style={[styles.box, box, styles.emojiBox]}>
        <Text style={{fontSize: size * 0.5}}>{emoji ?? '🏋️'}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.box, box]}>
      <Image
        source={{uri: images[frame % images.length]}}
        style={{width: size, height: size}}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.imageBg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiBox: {backgroundColor: colors.surfaceAlt},
});
