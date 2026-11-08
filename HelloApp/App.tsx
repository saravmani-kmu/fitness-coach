import React, {useCallback, useEffect, useState} from 'react';
import {StatusBar, Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import LibraryScreen from './src/screens/LibraryScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import PlaylistEditScreen from './src/screens/PlaylistEditScreen';
import PlaylistsScreen from './src/screens/PlaylistsScreen';
import {loadPlaylists, savePlaylists} from './src/storage/playlists';
import {colors, ui} from './src/theme';
import {Playlist} from './src/types';

type Route =
  | {name: 'tabs'}
  | {name: 'edit'; id: string}
  | {name: 'play'; id: string};

export default function App() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<'playlists' | 'library'>('playlists');
  const [route, setRoute] = useState<Route>({name: 'tabs'});

  useEffect(() => {
    loadPlaylists().then(p => {
      setPlaylists(p);
      setLoaded(true);
    });
  }, []);

  const persist = useCallback((next: Playlist[]) => {
    setPlaylists(next);
    savePlaylists(next);
  }, []);

  const find = (id: string) => playlists.find(p => p.id === id);
  const current = route.name === 'tabs' ? undefined : find(route.id);

  let body: React.ReactNode;
  if (route.name === 'edit' && current) {
    body = (
      <PlaylistEditScreen
        playlist={current}
        onChange={p => persist(playlists.map(x => (x.id === p.id ? p : x)))}
        onBack={() => setRoute({name: 'tabs'})}
        onPlay={() => setRoute({name: 'play', id: current.id})}
      />
    );
  } else if (route.name === 'play' && current) {
    body = <PlayerScreen playlist={current} onExit={() => setRoute({name: 'tabs'})} />;
  } else {
    body = (
      <View style={ui.screen}>
        <View style={[ui.pad, {paddingBottom: 0}]}>
          <Text style={ui.title}>💪 FitnessCoach</Text>
        </View>
        <View style={[ui.row, {paddingHorizontal: 16, paddingTop: 12}]}>
          {(['playlists', 'library'] as const).map(t => (
            <TouchableOpacity
              key={t}
              onPress={() => setTab(t)}
              style={[
                ui.btnGhost,
                {marginRight: 8},
                tab === t && {backgroundColor: colors.primary, borderColor: colors.primary},
              ]}>
              <Text style={{color: tab === t ? '#052e16' : colors.text, fontWeight: '600'}}>
                {t === 'playlists' ? 'My Playlists' : 'Exercise Library'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {tab === 'playlists' ? (
          loaded ? (
            <PlaylistsScreen
              playlists={playlists}
              onCreate={name => {
                const id = Math.random().toString(36).slice(2, 10);
                persist([...playlists, {id, name, items: []}]);
                setRoute({name: 'edit', id});
              }}
              onOpen={id => setRoute({name: 'edit', id})}
              onPlay={id => setRoute({name: 'play', id})}
              onDelete={id => persist(playlists.filter(p => p.id !== id))}
            />
          ) : null
        ) : (
          <LibraryScreen />
        )}
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={ui.screen}>
        <StatusBar barStyle="light-content" />
        {body}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
