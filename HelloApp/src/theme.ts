import {StyleSheet} from 'react-native';

export const colors = {
  bg: '#0f172a',
  card: '#1e293b',
  text: '#f8fafc',
  muted: '#94a3b8',
  primary: '#22c55e',
  danger: '#ef4444',
  rest: '#38bdf8',
};

export const ui = StyleSheet.create({
  screen: {flex: 1, backgroundColor: colors.bg},
  pad: {padding: 16},
  title: {fontSize: 24, fontWeight: '700', color: colors.text},
  text: {color: colors.text, fontSize: 16},
  muted: {color: colors.muted, fontSize: 14},
  card: {backgroundColor: colors.card, borderRadius: 12, padding: 12, marginBottom: 10},
  row: {flexDirection: 'row', alignItems: 'center'},
  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnText: {color: '#052e16', fontWeight: '700', fontSize: 16},
  btnGhost: {
    borderWidth: 1,
    borderColor: colors.muted,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  input: {
    backgroundColor: colors.card,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
});
