import { useEffect, useRef } from 'react';
import useStore, { blockSound, isMuted } from 'lib/store';
import styles from './Media.module.css';

// How far the sound may drift from the picture before it is pulled back, in seconds
const MAX_DRIFT = 0.3;

function Video({ src, audio, muted, volume }) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const sound = audioRef.current;

    video.volume = volume;

    if (sound) {
      sound.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    const video = videoRef.current;
    const sound = audioRef.current;

    video.muted = muted;

    if (sound) {
      sound.muted = muted;
    }

    video.play().catch(error => {
      // Browsers refuse to play sound before the user has interacted with the page (for
      // example right after a refresh). Play muted for now; sound returns on the first
      // interaction, and the saved setting is left alone.
      if (error.name === 'NotAllowedError' && !muted) {
        blockSound();
      }
    });
  }, [muted]);

  // Reddit serves sound as a separate file, so keep it in step with the video
  useEffect(() => {
    const video = videoRef.current;
    const sound = audioRef.current;

    if (!sound) {
      return;
    }

    const sync = () => {
      if (Math.abs(sound.currentTime - video.currentTime) > MAX_DRIFT) {
        sound.currentTime = video.currentTime;
      }

      // The sound can end before the video loops
      if (!video.paused && sound.paused) {
        sound.play().catch(() => {});
      }
    };
    const pause = () => sound.pause();
    const events = { playing: sync, timeupdate: sync, seeked: sync, pause, waiting: pause };

    Object.entries(events).forEach(([name, handler]) => video.addEventListener(name, handler));

    return () => {
      Object.entries(events).forEach(([name, handler]) => video.removeEventListener(name, handler));
      sound.pause();
    };
  }, []);

  return (
    <>
      <video ref={videoRef} src={src} autoPlay loop playsInline muted={muted} />
      {audio && (
        <audio ref={audioRef} preload="auto" muted={muted}>
          {audio.map(url => (
            <source key={url} src={url} type="audio/mp4" />
          ))}
        </audio>
      )}
    </>
  );
}

export default function Media({ type, src, audio }) {
  const muted = useStore(isMuted);
  const volume = useStore(state => state.volume);

  return (
    <div className={styles.media}>
      {/* key: a new element per video, since changing <source> children does not reload audio */}
      {type === 'video' && (
        <Video key={src} src={src} audio={audio} muted={muted} volume={volume} />
      )}
      {type === 'image' && <img src={src} alt="" />}
      {type === 'embed' && src}
    </div>
  );
}
