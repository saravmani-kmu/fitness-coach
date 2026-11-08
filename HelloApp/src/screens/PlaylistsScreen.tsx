import React, {useState} from 'react';
import {ScrollView, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {colors, ui} from '../theme';
import {Playlist} from '../types';

interface Props {
  playlists: Playlist[];
  onCreate: (name: string) => void;
  onOpen: (id: string) => void;
  onPlay: (id: string) => void;
  onDelete: (id: string) => void;
}

const total = (p: Playlist) =>
  p.items.reduce((s, i) => s + i.duration + i.rest, 0);

export default function PlaylistsScreen({playlists, onCreate, onOpen, onPlay, onDelete}: Props) {
  const [name, setName] = useState('');
  const submit = () => {
    if (name.trim()) {
      onCreate(name.trim());
      setName('');
    }
  };

  return (
    <ScrollView style={ui.screen} contentContainerStyle={ui.pad}>
      <View style={[ui.row, {marginBottom: 16}]}>
        <TextInput
          style={[ui.input, {flex: 1, marginRight: 8}]}
          placeholder="New playlist name (e.g. Morning Yoga)"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
          onSubmitEditing={submit}
        />
        <TouchableOpacity style={ui.btn} onPress={submit}>
          <Text style={ui.btnText}>Create</Text>
        </TouchableOpacity>
      </View>
      {playlists.length === 0 && (
        <Text style={ui.muted}>No playlists yet. Create one above, then add exercises.</Text>
      )}
      {playlists.map(p => (
        <View key={p.id} style={ui.card}>
          <TouchableOpacity onPress={() => onOpen(p.id)}>
            <Text style={ui.text}>{p.name}</Text>
            <Text style={ui.muted}>
              {p.items.length} exercises · {Math.ceil(total(p) / 60)} min
            </Text>
          </TouchableOpacity>
          <View style={[ui.row, {marginTop: 10}]}>
            <TouchableOpacity
              style={[ui.btn, {flex: 1, marginRight: 8, opacity: p.items.length ? 1 : 0.4}]}
              disabled={!p.items.length}
              onPress={() => onPlay(p.id)}>
              <Text style={ui.btnText}>▶ Start</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ui.btnGhost, {marginRight: 8}]} onPress={() => onOpen(p.id)}>
              <Text style={{color: colors.text}}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={ui.btnGhost} onPress={() => onDelete(p.id)}>
              <Text style={{color: colors.danger}}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}
