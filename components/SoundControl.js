import { useEffect, useRef } from 'react';
import classNames from 'classnames';
import Icon from './Icon';
import Volume from 'assets/volume.svg';
import VolumeMuted from 'assets/volume-muted.svg';
import useStore, { isMuted, setMuted, setVolume } from 'lib/store';
import styles from './SoundControl.module.css';

// Mute button with a volume slider that slides out beside it
export default function SoundControl({ silent }) {
  const muted = useStore(isMuted);
  const volume = useStore(state => state.volume);
  const sliderRef = useRef(null);
  const off = muted || silent;
  const label = silent ? 'no sound' : muted ? 'unmute' : 'mute';

  // The viewer swipes to the next item on touch drags. Its listeners are native, so stop the
  // slider's touches natively before they bubble up to it.
  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) {
      return;
    }

    const stop = e => e.stopPropagation();
    const events = ['touchstart', 'touchmove', 'touchend'];

    events.forEach(name => slider.addEventListener(name, stop));

    return () => events.forEach(name => slider.removeEventListener(name, stop));
  }, [silent]);

  function handleToggle(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!silent) {
      setMuted(!muted);
    }
  }

  function handleVolume(e) {
    setVolume(parseFloat(e.target.value));
  }

  return (
    <div className={classNames(styles.sound, { [styles.silent]: silent })} data-sound-control>
      <a
        className={styles.toggle}
        onClick={handleToggle}
        title={label}
        aria-label={label}
        aria-disabled={silent}
      >
        <Icon icon={off ? VolumeMuted : Volume} />
      </a>
      {!silent && (
        <div className={styles.panel}>
          <input
            ref={sliderRef}
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={handleVolume}
            onClick={e => e.stopPropagation()}
            aria-label="volume"
            title={`volume ${Math.round((muted ? 0 : volume) * 100)}%`}
          />
        </div>
      )}
    </div>
  );
}
