import {initPlayer, playerReducer} from '../src/hooks/workoutPlayer';
import {PlaylistItem} from '../src/types';

const item = (name: string, duration: number, rest: number): PlaylistItem => ({
  uid: name,
  exerciseId: name,
  name,
  category: 'custom',
  duration,
  rest,
  instruction: '',
  images: [],
});

const items = [item('A', 3, 2), item('B', 3, 2), item('C', 3, 2)];

test('builds work/rest steps, no rest after last item', () => {
  const s = initPlayer(items);
  expect(s.steps.map(x => x.kind)).toEqual(['work', 'rest', 'work', 'rest', 'work']);
});

test('ticks down then advances to rest then next exercise', () => {
  let s = initPlayer(items);
  for (let i = 0; i < 3; i++) s = playerReducer(s, {type: 'tick'});
  expect(s.steps[s.stepIndex].kind).toBe('rest');
  for (let i = 0; i < 2; i++) s = playerReducer(s, {type: 'tick'});
  expect(s.steps[s.stepIndex].item.name).toBe('B');
});

test('pause stops ticking', () => {
  let s = playerReducer(initPlayer(items), {type: 'toggle'});
  const r = s.remaining;
  s = playerReducer(s, {type: 'tick'});
  expect(s.remaining).toBe(r);
});

test('next skips rest; finishes after last', () => {
  let s = initPlayer(items);
  s = playerReducer(s, {type: 'next'});
  expect(s.steps[s.stepIndex].item.name).toBe('B');
  s = playerReducer(s, {type: 'next'});
  s = playerReducer(s, {type: 'next'});
  expect(s.finished).toBe(true);
});

test('prev restarts current if >3s in, else goes to previous exercise', () => {
  let s = initPlayer([item('A', 10, 0), item('B', 10, 0)]);
  s = playerReducer(s, {type: 'next'});
  for (let i = 0; i < 5; i++) s = playerReducer(s, {type: 'tick'});
  s = playerReducer(s, {type: 'prev'});
  expect(s.steps[s.stepIndex].item.name).toBe('B');
  expect(s.remaining).toBe(10);
  s = playerReducer(s, {type: 'prev'});
  expect(s.steps[s.stepIndex].item.name).toBe('A');
});
