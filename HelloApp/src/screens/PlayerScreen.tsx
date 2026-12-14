import React, {useEffect, useReducer, useRef} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {initPlayer, playerReducer} from '../hooks/workoutPlayer';
import {colors, radius, ui} from '../theme';
import {Playlist} from '../types';
import {beep, keepAwake, speak} from '../utils/cues';

interface Props {
  playlist: Playlist;
  onExit: () => void;
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function PlayerScreen({playlist, onExit}: Props) {
  const [st, dispatch] = useReducer(playerReducer, playlist.items, initPlayer);
  const step = st.steps[st.stepIndex];
  const next = st.steps.slice(st.stepIndex + 1).find(s => s.kind === 'work');
  const total = playlist.items.length;

  useEffect(() => {
    const t = setInterval(() => dispatch({type: 'tick'}), 1000);
    keepAwake(true);
    return () => {
      clearInterval(t);
      keepAwake(false);
    };
  }, []);

  // announce each new step
  const lastStep = useRef(-1);
  useEffect(() => {
    if (st.finished) {
      speak('Workout complete. Great job!');
      beep(660, 400);
    } else if (step && lastStep.current !== st.stepIndex) {
      lastStep.current = st.stepIndex;
      speak(step.kind === 'rest' ? 'Rest' : step.item.name);
      beep(step.kind === 'rest' ? 520 : 880, 250);
    }
  }, [st.stepIndex, st.finished, step]);

  // 3-2-1 countdown beeps
  useEffect(() => {
    if (!st.finished && !st.paused && st.remaining > 0 && st.remaining <= 3) {
      beep(700, 100);
    }
  }, [st.remaining, st.finished, st.paused]);

  if (st.finished || !step) {
    return (
      <View style={[ui.screen, styles.center]}>
        <Text style={styles.doneIcon}>🎉</Text>
        <Text style={[ui.title, {marginVertical: 10}]}>Workout complete</Text>
        <Text style={ui.muted}>{total} exercises done. Nice work.</Text>
        <Pressable onPress={onExit} style={[ui.btn, styles.doneBtn]}>
          <Text style={ui.btnText}>Back to playlists</Text>
        </Pressable>
      </View>
    );
  }

  const isRest = step.kind === 'rest';
  const accent = isRest ? colors.rest : colors.primary;
  const pct = Math.min(100, ((step.duration - st.remaining) / step.duration) * 100);

  return (
    <View style={[ui.screen, styles.wrap]}>
      <View style={[ui.row, styles.topBar]}>
        <Pressable onPress={onExit} hitSlop={10}>
          <Text style={styles.end}>✕ End</Text>
        </Pressable>
        <View style={ui.pill}>
          <Text style={styles.counter}>
            {step.itemIndex + 1} / {total}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, {width: `${pct}%`, backgroundColor: accent}]} />
      </View>

      <View style={styles.middle}>
        <Text style={[styles.label, {color: accent}]}>{isRest ? 'REST' : 'WORK'}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {isRest ? 'Catch your breath' : step.item.name}
        </Text>

        <View style={[styles.timerRing, {borderColor: accent}]}>
          <Text style={[styles.timer, {color: accent}]}>{fmt(st.remaining)}</Text>
          {st.paused ? <Text style={styles.paused}>PAUSED</Text> : null}
        </View>

        {!isRest ? (
          <View style={styles.imageWrap}>
            <ExerciseImage
              images={step.item.images}
              emoji={step.item.emoji}
              size={180}
              animate={!st.paused}
            />
          </View>
        ) : null}

        {!isRest && !!step.item.instruction ? (
          <Text style={styles.instruction} numberOfLines={3}>
            {step.item.instruction}
          </Text>
        ) : null}
      </View>

      <Text style={styles.upNext}>Up next · {next ? next.item.name : 'Finish 🏁'}</Text>

      <View style={styles.controls}>
        <Pressable
          onPress={() => dispatch({type: 'prev'})}
          style={({pressed}) => [styles.sideBtn, pressed && {opacity: 0.7}]}>
          <Text style={styles.sideText}>⏮</Text>
          <Text style={styles.sideLabel}>Prev</Text>
        </Pressable>

        <Pressable
          onPress={() => dispatch({type: 'toggle'})}
          style={({pressed}) => [
            styles.playBtn,
            {backgroundColor: accent},
            pressed && {opacity: 0.85},
          ]}>
          <Text style={styles.playText}>{st.paused ? '▶' : '❚❚'}</Text>
        </Pressable>

        <Pressable
          onPress={() => dispatch({type: 'next'})}
          style={({pressed}) => [styles.sideBtn, pressed && {opacity: 0.7}]}>
          <Text style={styles.sideText}>⏭</Text>
          <Text style={styles.sideLabel}>Next</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {paddingHorizontal: 20, paddingBottom: 24, paddingTop: 8, justifyContent: 'space-between'},
  center: {alignItems: 'center', justifyContent: 'center', padding: 24},
  doneIcon: {fontSize: 72},
  doneBtn: {marginTop: 28, paddingHorizontal: 32, borderRadius: radius.md},
  topBar: {justifyContent: 'space-between', paddingVertical: 8},
  end: {color: colors.danger, fontSize: 16, fontWeight: '700'},
  counter: {color: colors.text, fontWeight: '700', fontSize: 13},
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {height: 6, borderRadius: 3},
  middle: {alignItems: 'center', flex: 1, justifyContent: 'center'},
  label: {fontSize: 13, fontWeight: '800', letterSpacing: 2},
  name: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  timerRing: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 6,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  timer: {fontSize: 56, fontWeight: '800', fontVariant: ['tabular-nums']},
  paused: {color: colors.muted, fontWeight: '800', letterSpacing: 2, marginTop: 2, fontSize: 12},
  imageWrap: {marginTop: 18},
  instruction: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  upNext: {color: colors.muted, textAlign: 'center', fontSize: 13, marginBottom: 14},
  controls: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  sideBtn: {
    width: 84,
    height: 84,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideText: {color: colors.text, fontSize: 22},
  sideLabel: {color: colors.muted, fontSize: 12, fontWeight: '700', marginTop: 2},
  playBtn: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: {color: colors.primaryText, fontSize: 30, fontWeight: '800'},
});
