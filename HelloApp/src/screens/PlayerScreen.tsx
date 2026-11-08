import React, {useEffect, useReducer, useRef} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {initPlayer, playerReducer} from '../hooks/workoutPlayer';
import {colors, ui} from '../theme';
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
      <View style={[ui.screen, {alignItems: 'center', justifyContent: 'center', padding: 24}]}>
        <Text style={{fontSize: 64}}>🎉</Text>
        <Text style={[ui.title, {marginVertical: 12}]}>Workout complete!</Text>
        <Text style={ui.muted}>{total} exercises done</Text>
        <TouchableOpacity style={[ui.btn, {marginTop: 24, width: 200}]} onPress={onExit}>
          <Text style={ui.btnText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isRest = step.kind === 'rest';
  const accent = isRest ? colors.rest : colors.primary;
  const pct = ((step.duration - st.remaining) / step.duration) * 100;

  return (
    <View style={[ui.screen, {padding: 16, alignItems: 'center'}]}>
      <View style={[ui.row, {width: '100%', justifyContent: 'space-between'}]}>
        <TouchableOpacity onPress={onExit}>
          <Text style={{color: colors.danger, fontSize: 16}}>✕ End</Text>
        </TouchableOpacity>
        <Text style={ui.muted}>
          {step.itemIndex + 1} of {total}
        </Text>
      </View>

      <Text style={[ui.title, {marginTop: 16, textAlign: 'center'}]}>
        {isRest ? 'Rest' : step.item.name}
      </Text>
      <View style={{marginVertical: 14}}>
        <ExerciseImage
          images={isRest ? [] : step.item.images}
          emoji={isRest ? '😮‍💨' : step.item.emoji}
          size={200}
          animate={!st.paused}
        />
      </View>

      <Text style={{fontSize: 80, fontWeight: '800', color: accent}}>{fmt(st.remaining)}</Text>
      <View style={{width: '100%', height: 8, backgroundColor: colors.card, borderRadius: 4, marginVertical: 12}}>
        <View style={{width: `${pct}%`, height: 8, backgroundColor: accent, borderRadius: 4}} />
      </View>
      {!isRest && !!step.item.instruction && (
        <Text style={[ui.muted, {textAlign: 'center'}]} numberOfLines={3}>
          {step.item.instruction}
        </Text>
      )}
      <Text style={[ui.muted, {marginTop: 8}]}>Up next: {next ? next.item.name : 'Finish 🏁'}</Text>

      <View style={[ui.row, {marginTop: 24, width: '100%'}]}>
        <TouchableOpacity style={[ui.btnGhost, {paddingVertical: 14}]} onPress={() => dispatch({type: 'prev'})}>
          <Text style={{color: colors.text, fontSize: 18}}>⏮ Prev</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[ui.btn, {flex: 1, marginHorizontal: 10, backgroundColor: accent}]}
          onPress={() => dispatch({type: 'toggle'})}>
          <Text style={[ui.btnText, {fontSize: 20}]}>{st.paused ? '▶ Resume' : '⏸ Pause'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[ui.btnGhost, {paddingVertical: 14}]} onPress={() => dispatch({type: 'next'})}>
          <Text style={{color: colors.text, fontSize: 18}}>Next ⏭</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
