import React, {useMemo, useState} from 'react';
import {ScrollView, Text, TextInput, TouchableOpacity, View} from 'react-native';
import ExerciseImage from '../components/ExerciseImage';
import {colors, ui} from '../theme';
import {Category, Exercise} from '../types';
import data from '../data/exercises.json';

const ALL = data as Exercise[];
const CATS: (Category | 'all')[] = ['all', 'yoga', 'strength', 'stretching', 'cardio'];

interface Props {
  onPick?: (e: Exercise) => void; // when set, tapping adds the exercise
}

export default function LibraryScreen({onPick}: Props) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(
    () =>
      ALL.filter(
        e =>
          (cat === 'all' || e.category === cat) &&
          e.name.toLowerCase().includes(q.trim().toLowerCase()),
      ),
    [q, cat],
  );

  return (
    <View style={ui.screen}>
      <View style={ui.pad}>
        <TextInput
          style={ui.input}
          placeholder="Search exercises"
          placeholderTextColor={colors.muted}
          value={q}
          onChangeText={setQ}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 10}}>
          {CATS.map(c => (
            <TouchableOpacity
              key={c}
              onPress={() => setCat(c)}
              style={[
                ui.btnGhost,
                {marginRight: 8},
                cat === c && {backgroundColor: colors.primary, borderColor: colors.primary},
              ]}>
              <Text style={{color: cat === c ? '#052e16' : colors.text}}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={{paddingHorizontal: 16, paddingBottom: 32}}>
        {list.map(e => (
          <TouchableOpacity
            key={e.id}
            style={ui.card}
            onPress={() => (onPick ? onPick(e) : setOpen(open === e.id ? null : e.id))}>
            <View style={ui.row}>
              <ExerciseImage images={e.images} emoji={e.emoji} size={64} />
              <View style={{flex: 1, marginLeft: 12}}>
                <Text style={ui.text}>{e.name}</Text>
                <Text style={ui.muted}>
                  {e.category} · {e.duration}s
                </Text>
              </View>
              {onPick && <Text style={{color: colors.primary, fontSize: 24}}>＋</Text>}
            </View>
            {!onPick && open === e.id && (
              <Text style={[ui.muted, {marginTop: 10}]}>{e.instruction}</Text>
            )}
          </TouchableOpacity>
        ))}
        {list.length === 0 && <Text style={ui.muted}>No exercises found.</Text>}
      </ScrollView>
    </View>
  );
}
