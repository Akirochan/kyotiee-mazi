import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  clearUploadedTrack,
  loadMusicPrefs,
  loadUploadedTrack,
  MusicPreferences,
  MusicSource,
  saveMusicPrefs,
  saveUploadedTrack,
  StoredTrack,
} from '../utils/audioStorage';
import { forestAudio } from '../utils/forestAudio';

export const BUNDLED_INTERTWINE_URL =
  '/assets/aistudio/Over_October_-_Intertwine__Official_Lyric_Video__ft._The_Ridleys_3a848c10.mp3';

interface MusicContextValue {
  prefs: MusicPreferences;
  storedTrack: StoredTrack | null;
  isPlaying: boolean;
  trackTitle: string;
  trackSubtitle: string;
  activeAudioSrc: string | null;
  currentTime: number;
  duration: number;
  errorMsg: string;
  togglePlay: () => void;
  startPlayback: (targetSource?: MusicSource) => void;
  pausePlayback: () => void;
  selectSource: (source: MusicSource) => void;
  uploadFile: (file: File | undefined | null) => Promise<void>;
  removeUploaded: () => Promise<void>;
  applyUrl: (url: string, name: string) => void;
  setVolume: (vol: number) => void;
  toggleLoop: () => void;
  seek: (time: number) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const [prefs, setPrefs] = useState<MusicPreferences>(() => loadMusicPrefs());
  const [storedTrack, setStoredTrack] = useState<StoredTrack | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);

  // Load saved custom audio file from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadUploadedTrack().then((track) => {
      if (!active || !track) return;
      const url = URL.createObjectURL(track.blob);
      setStoredTrack(track);
      setObjectUrl(url);
    });
    return () => {
      active = false;
    };
  }, []);

  // Clean up object URLs on unmount/change
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  // Persist prefs and sync volume/loop
  useEffect(() => {
    saveMusicPrefs(prefs);
    forestAudio.setVolume(prefs.volume);
    if (audioElRef.current) {
      audioElRef.current.volume = prefs.volume;
      audioElRef.current.loop = prefs.loop;
    }
  }, [prefs]);

  // Stop built-in melody on unmount
  useEffect(() => {
    return () => forestAudio.stopMelody();
  }, []);

  const activeAudioSrc =
    prefs.source === 'intertwine'
      ? BUNDLED_INTERTWINE_URL
      : prefs.source === 'custom'
      ? objectUrl
      : prefs.source === 'url'
      ? prefs.customUrl || null
      : null;

  // Sync HTMLAudioElement src when activeAudioSrc changes
  useEffect(() => {
    const audio = audioElRef.current;
    if (!audio) return;

    if (activeAudioSrc) {
      const resolvedTarget = new URL(activeAudioSrc, window.location.href).href;
      if (audio.src !== resolvedTarget) {
        audio.src = activeAudioSrc;
        audio.load();
        setCurrentTime(0);
      }
      audio.volume = prefs.volume;
      audio.loop = prefs.loop;
      if (isPlaying) {
        forestAudio.stopMelody();
        audio.play().catch(() => {
          setIsPlaying(false);
          setErrorMsg('Tap play again to start the song.');
        });
      }
    } else {
      audio.pause();
    }
  }, [activeAudioSrc, isPlaying, prefs.volume, prefs.loop]);

  const startPlayback = useCallback(
    (targetSource: MusicSource = prefs.source) => {
      setErrorMsg('');
      if (targetSource === 'lullaby' || targetSource === 'chimes') {
        audioElRef.current?.pause();
        forestAudio.setVolume(prefs.volume);
        forestAudio.startMelody(targetSource);
        setIsPlaying(true);
        return;
      }

      if (targetSource === 'custom' && !objectUrl) {
        setPrefs((prev) => ({ ...prev, source: 'intertwine' }));
        targetSource = 'intertwine';
      }

      if (targetSource === 'url' && !prefs.customUrl) {
        setErrorMsg('Paste an audio URL first or upload a file.');
        setIsPlaying(false);
        return;
      }

      forestAudio.stopMelody();
      setIsPlaying(true);
      window.setTimeout(() => {
        audioElRef.current?.play().catch(() => {
          setIsPlaying(false);
          setErrorMsg('Tap play again to listen.');
        });
      }, 30);
    },
    [objectUrl, prefs.customUrl, prefs.source, prefs.volume]
  );

  const pausePlayback = useCallback(() => {
    forestAudio.stopMelody();
    audioElRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback(prefs.source);
    }
  }, [isPlaying, pausePlayback, prefs.source, startPlayback]);

  const selectSource = useCallback(
    (src: MusicSource) => {
      setErrorMsg('');
      setPrefs((prev) => ({ ...prev, source: src }));
      if (isPlaying) {
        startPlayback(src);
      }
    },
    [isPlaying, startPlayback]
  );

  const uploadFile = useCallback(
    async (file: File | undefined | null) => {
      if (!file) return;
      if (
        !file.type.startsWith('audio/') &&
        !/\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(file.name)
      ) {
        setErrorMsg('Please select an audio file (.mp3, .m4a, .wav, .ogg).');
        return;
      }

      setErrorMsg('');
      try {
        const saved = await saveUploadedTrack(file);
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        const nextUrl = URL.createObjectURL(saved.blob);
        setStoredTrack(saved);
        setObjectUrl(nextUrl);
        setPrefs((prev) => ({ ...prev, source: 'custom' }));
        forestAudio.stopMelody();
        setIsPlaying(true);
        window.setTimeout(() => {
          if (audioElRef.current) {
            audioElRef.current.src = nextUrl;
            audioElRef.current.volume = prefs.volume;
            audioElRef.current.loop = prefs.loop;
            audioElRef.current.play().catch(() => {
              setIsPlaying(false);
            });
          }
        }, 40);
      } catch {
        setErrorMsg('Could not save audio file locally. Try a smaller file.');
      }
    },
    [objectUrl, prefs.loop, prefs.volume]
  );

  const removeUploaded = useCallback(async () => {
    await clearUploadedTrack();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setStoredTrack(null);
    setObjectUrl(null);
    if (prefs.source === 'custom') {
      setPrefs((prev) => ({ ...prev, source: 'intertwine' }));
      if (isPlaying) startPlayback('intertwine');
    }
  }, [isPlaying, objectUrl, prefs.source, startPlayback]);

  const applyUrl = useCallback(
    (url: string, name: string) => {
      const trimmed = url.trim();
      if (!trimmed) {
        setErrorMsg('Please paste a direct audio link.');
        return;
      }
      setErrorMsg('');
      setPrefs((prev) => ({
        ...prev,
        source: 'url',
        customUrl: trimmed,
        customUrlName: name.trim() || 'Our Song',
      }));
      forestAudio.stopMelody();
      setIsPlaying(true);
      window.setTimeout(() => {
        if (audioElRef.current) {
          audioElRef.current.src = trimmed;
          audioElRef.current.play().catch(() => {
            setIsPlaying(false);
            setErrorMsg('Stream blocked or invalid audio URL. Uploading a file works offline & reliably!');
          });
        }
      }, 40);
    },
    []
  );

  const setVolume = useCallback((vol: number) => {
    setPrefs((prev) => ({ ...prev, volume: Math.max(0, Math.min(1, vol)) }));
  }, []);

  const toggleLoop = useCallback(() => {
    setPrefs((prev) => ({ ...prev, loop: !prev.loop }));
  }, []);

  const seek = useCallback((time: number) => {
    setCurrentTime(time);
    if (audioElRef.current) {
      audioElRef.current.currentTime = time;
    }
  }, []);

  const trackTitle =
    prefs.source === 'intertwine'
      ? 'Intertwine'
      : prefs.source === 'custom' && storedTrack
      ? storedTrack.name
      : prefs.source === 'url' && prefs.customUrl
      ? prefs.customUrlName || 'Our Song'
      : prefs.source === 'chimes'
      ? 'Forest Night Chimes'
      : 'Moonlit Music Box';

  const trackSubtitle =
    prefs.source === 'intertwine'
      ? 'Over October ft. The Ridleys'
      : prefs.source === 'custom'
      ? 'Your uploaded song'
      : prefs.source === 'url'
      ? 'Custom audio link'
      : 'Built-in forest melody';

  return (
    <MusicContext.Provider
      value={{
        prefs,
        storedTrack,
        isPlaying,
        trackTitle,
        trackSubtitle,
        activeAudioSrc,
        currentTime,
        duration,
        errorMsg,
        togglePlay,
        startPlayback,
        pausePlayback,
        selectSource,
        uploadFile,
        removeUploaded,
        applyUrl,
        setVolume,
        toggleLoop,
        seek,
      }}
    >
      <audio
        ref={audioElRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (!prefs.loop) setIsPlaying(false);
        }}
        className="hidden"
      />
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used inside a MusicProvider');
  }
  return ctx;
}
