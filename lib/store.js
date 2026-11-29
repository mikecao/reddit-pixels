import create from 'zustand';
import produce from 'immer';
import { request } from './request';
import { hasMedia, isPromise, log, resolvePromises } from './utils';
import { parseItem } from './parse';

const MUTED_KEY = 'muted';
const VOLUME_KEY = 'volume';

// Sound starts off for new visitors
function getSavedMuted() {
  return typeof window === 'undefined' || window.localStorage.getItem(MUTED_KEY) !== 'false';
}

function getSavedVolume() {
  const volume =
    typeof window === 'undefined' ? NaN : parseFloat(window.localStorage.getItem(VOLUME_KEY));

  return volume > 0 && volume <= 1 ? volume : 1;
}

const initialState = {
  token: null,
  muted: getSavedMuted(),
  volume: getSavedVolume(),
  // Browsers block sound until the user interacts with the page. While blocked, play muted
  // without touching the saved setting.
  soundBlocked: false,
  init: Date.now(),
  item: null,
  items: [],
  after: null,
  loading: true,
};

const configStore = create(() => ({ ...initialState }));

export function setState(data) {
  function handler(draft) {
    return { ...draft, ...data };
  }

  configStore.setState(
    produce(configStore.getState(), typeof data === 'function' ? data : handler),
  );
}

// Events that count as interacting with the page, which lets sound play
const ACTIVATION_EVENTS = ['pointerdown', 'keydown', 'touchend'];

let stopWaitingForInteraction = null;

function unblockSound() {
  stopWaitingForInteraction?.();
  stopWaitingForInteraction = null;
  setState({ soundBlocked: false });
}

export function blockSound() {
  if (stopWaitingForInteraction) {
    return;
  }

  const handler = e => {
    // The sound control handles its own clicks: it unmutes, which also clears the block
    if (e.target instanceof Element && e.target.closest('[data-sound-control]')) {
      return;
    }

    unblockSound();
  };

  ACTIVATION_EVENTS.forEach(name => window.addEventListener(name, handler, true));
  stopWaitingForInteraction = () =>
    ACTIVATION_EVENTS.forEach(name => window.removeEventListener(name, handler, true));
  setState({ soundBlocked: true });
}

// Only call this for the user's own choice: it is saved
export function setMuted(muted) {
  window.localStorage.setItem(MUTED_KEY, String(muted));
  setState({ muted });

  if (!muted) {
    unblockSound();
  }
}

// What the player should do right now: the saved choice, or muted while the browser blocks sound
export function isMuted(state) {
  return state.muted || state.soundBlocked;
}

// Volume is 0 to 1. Zero is stored as muted, so unmuting brings back the last audible level.
export function setVolume(volume) {
  if (volume <= 0) {
    setMuted(true);
    return;
  }

  window.localStorage.setItem(VOLUME_KEY, String(volume));
  setState({ volume });
  setMuted(false);
}

export function reset() {
  setState({ items: [], item: null });
}

export async function load(category, path, options = {}) {
  const { token: savedToken } = configStore.getState();

  setState({ loading: true });

  const { data, ok } = await request('/api/load', {
    method: 'POST',
    headers: { Authorization: `Bearer ${savedToken}` },
    body: JSON.stringify({ category, path, ...options }),
  });

  if (!ok) {
    setState({ loading: false });
    log('Failed to load from API');
    return;
  }

  const { token, payload } = data;

  if (payload.kind === 'Listing') {
    let items = (
      await resolvePromises(payload.data.children.map(({ data }) => parseItem(data)))
    ).filter(item => hasMedia(item));

    log({ items });

    setState(draft => {
      draft.token = token;
      draft.item = items[0];
      draft.items = draft.items.concat(items);
      draft.after = payload.data.after;
    });
  }

  setState({ loading: false });
}

export default configStore;
