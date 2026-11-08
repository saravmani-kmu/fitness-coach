import {PlaylistItem} from '../types';

export interface Step {
  kind: 'work' | 'rest';
  itemIndex: number;
  item: PlaylistItem;
  duration: number;
}

export interface PlayerState {
  steps: Step[];
  stepIndex: number;
  remaining: number;
  paused: boolean;
  finished: boolean;
}

export type PlayerAction =
  | {type: 'tick'}
  | {type: 'next'}
  | {type: 'prev'}
  | {type: 'toggle'};

export function buildSteps(items: PlaylistItem[]): Step[] {
  const steps: Step[] = [];
  items.forEach((item, itemIndex) => {
    steps.push({kind: 'work', itemIndex, item, duration: item.duration});
    if (item.rest > 0 && itemIndex < items.length - 1) {
      steps.push({kind: 'rest', itemIndex, item, duration: item.rest});
    }
  });
  return steps;
}

export function initPlayer(items: PlaylistItem[]): PlayerState {
  const steps = buildSteps(items);
  return {
    steps,
    stepIndex: 0,
    remaining: steps[0]?.duration ?? 0,
    paused: false,
    finished: steps.length === 0,
  };
}

function goTo(state: PlayerState, index: number): PlayerState {
  if (index >= state.steps.length) {
    return {...state, stepIndex: state.steps.length - 1, remaining: 0, finished: true};
  }
  const i = Math.max(0, index);
  return {...state, stepIndex: i, remaining: state.steps[i].duration, finished: false};
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  switch (action.type) {
    case 'toggle':
      return state.finished ? state : {...state, paused: !state.paused};
    case 'tick':
      if (state.paused || state.finished) {
        return state;
      }
      return state.remaining > 1
        ? {...state, remaining: state.remaining - 1}
        : goTo(state, state.stepIndex + 1);
    case 'next': {
      // jump to the start of the next exercise (skips rest)
      let i = state.stepIndex + 1;
      while (i < state.steps.length && state.steps[i].kind === 'rest') {
        i++;
      }
      return goTo(state, i);
    }
    case 'prev': {
      // restart current exercise if more than 3s in, else go to previous exercise
      const cur = state.steps[state.stepIndex];
      if (!state.finished && state.remaining < cur.duration - 3) {
        return goTo(state, state.stepIndex);
      }
      let i = state.stepIndex - 1;
      while (i > 0 && state.steps[i].kind === 'rest') {
        i--;
      }
      return goTo({...state, finished: false}, i);
    }
    default:
      return state;
  }
}
