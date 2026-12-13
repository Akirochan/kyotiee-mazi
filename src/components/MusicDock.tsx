import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Disc3,
  Link2,
  Music,
  Pause,
  Play,
  Repeat,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMusic } from '../context/MusicContext';

interface MusicDockProps {
  autoStartSignal: number;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function MusicDock({ autoStartSignal }: MusicDockProps) {
  const {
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
    selectSource,
    uploadFile,
    removeUploaded,
    applyUrl,
    setVolume,
    toggleLoop,
    seek,
  } = useMusic();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [urlInput, setUrlInput] = useState(prefs.customUrl);
  const [urlNameInput, setUrlNameInput] = useState(prefs.customUrlName);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Start playing automatically on first user gesture (e.g. clicking envelope)
  useEffect(() => {
    if (autoStartSignal > 0 && !isPlaying) {
      startPlayback(prefs.source);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartSignal]);

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    applyUrl(urlInput, urlNameInput);
  };

  return (
    <>
      {/* Compact Top-Right Music Dock */}
      <div className="fixed top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 flex items-center gap-1.5 p-1.5 rounded-full bg-[#0a2216]/88 border border-[#3e7152]/55 backdrop-blur-md shadow-[0_10px_28px_rgba(3,10,6,0.5)] max-w-[calc(100vw-28px)]">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="w-10 h-10 rounded-full bg-[#f3a9b8] text-[#17382a] flex items-center justify-center shrink-0 hover:bg-[#f7bdc9] active:scale-90 transition-transform"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open music library and upload your own song"
          className="flex items-center gap-2 pl-1.5 pr-3 h-10 rounded-full text-left hover:bg-white/10 transition-colors min-w-0"
        >
          {isPlaying ? (
            <span className="flex items-end gap-[2px] h-3.5 shrink-0" aria-hidden="true">
              <span className="w-[2.5px] h-full bg-[#f8dc86] rounded-full anim-eq-bar" />
              <span
                className="w-[2.5px] h-full bg-[#f8dc86] rounded-full anim-eq-bar"
                style={{ animationDelay: '0.22s' }}
              />
              <span
                className="w-[2.5px] h-full bg-[#f8dc86] rounded-full anim-eq-bar"
                style={{ animationDelay: '0.45s' }}
              />
            </span>
          ) : (
            <Music className="w-3.5 h-3.5 text-[#f8dc86] shrink-0" aria-hidden="true" />
          )}

          <span className="text-[13px] font-semibold text-[#f6f0e1] truncate max-w-[125px] sm:max-w-[165px]">
            {trackTitle}
          </span>
          <span className="text-[11px] font-medium text-[#9fc7ad] whitespace-nowrap shrink-0 hidden sm:inline">
            · Music
          </span>
        </button>
      </div>

      {/* Music Selection & Upload Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Music player and song uploader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#030e09]/78 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              className="w-full sm:max-w-[440px] max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0e291b] border border-[#3c6f50]/65 text-[#f6f0e1] shadow-[0_24px_64px_rgba(0,0,0,0.65)] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="m-0 font-display italic font-semibold text-[26px] leading-tight text-[#f6f0e1]">
                    Forest Soundtrack
                  </h2>
                  <p className="m-0 mt-0.5 text-[13px] text-[#a9ccb5]">
                    Our song or your own music
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close music settings"
                  className="w-11 h-11 rounded-full border border-[#4a8060] text-[#f6f0e1] flex items-center justify-center hover:bg-white/10 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Now Playing Bar */}
              <div className="rounded-2xl bg-[#081a11] border border-[#2c5a3f] p-3.5 mb-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="w-11 h-11 rounded-full bg-[#f3a9b8] text-[#17382a] flex items-center justify-center shrink-0 hover:bg-[#f7bdc9] active:scale-95 transition-transform"
                    >
                      {isPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="m-0 text-[15px] font-bold text-[#f6f0e1] truncate">
                        {trackTitle}
                      </p>
                      <p className="m-0 text-[12px] text-[#9ec2aa] truncate">{trackSubtitle}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={toggleLoop}
                    aria-label={prefs.loop ? 'Disable repeat' : 'Enable repeat'}
                    title={prefs.loop ? 'Repeat on' : 'Repeat off'}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      prefs.loop
                        ? 'bg-[#2c5a3f] text-[#f8dc86]'
                        : 'text-[#89ad96] hover:bg-white/10'
                    }`}
                  >
                    <Repeat className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress bar for active audio file */}
                {activeAudioSrc && duration > 0 && (
                  <div className="mt-3 flex items-center gap-2.5 text-[11px] text-[#9ec2aa] tabular-nums">
                    <span className="w-9 text-right">{formatTime(currentTime)}</span>
                    <input
                      type="range"
                      min={0}
                      max={duration}
                      step={0.5}
                      value={currentTime}
                      aria-label="Seek audio position"
                      onChange={(e) => seek(Number(e.target.value))}
                      className="flex-1 accent-[#f3a9b8] cursor-pointer"
                    />
                    <span className="w-9">{formatTime(duration)}</span>
                  </div>
                )}

                {/* Volume Slider */}
                <div className="mt-3 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setVolume(prefs.volume > 0 ? 0 : 0.65)}
                    aria-label={prefs.volume === 0 ? 'Unmute' : 'Mute'}
                    className="text-[#bcd3c2] hover:text-[#f6f0e1] p-1"
                  >
                    {prefs.volume === 0 ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={prefs.volume}
                    aria-label="Music volume"
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="flex-1 accent-[#f8dc86] cursor-pointer"
                  />
                  <span className="text-[12px] text-[#9ec2aa] tabular-nums w-9 text-right">
                    {Math.round(prefs.volume * 100)}%
                  </span>
                </div>
              </div>

              {/* Featured Song */}
              <div className="mb-5">
                <p className="m-0 mb-2 text-[13px] font-bold text-[#bcd3c2]">
                  Letter soundtrack
                </p>
                <button
                  type="button"
                  onClick={() => selectSource('intertwine')}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left border transition-colors ${
                    prefs.source === 'intertwine'
                      ? 'bg-[#1f4f35] border-[#f8dc86] text-[#f6f0e1]'
                      : 'bg-[#081a11] border-[#29543a] text-[#bcd3c2] hover:border-[#4f8060]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-[#123120] border border-[#3e7152] flex items-center justify-center shrink-0 text-[#f3a9b8]">
                      <Disc3 className="w-4 h-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-bold truncate">Intertwine</span>
                      <span className="block text-[12px] text-[#9ec2aa] truncate">
                        Over October ft. The Ridleys
                      </span>
                    </span>
                  </span>
                  {prefs.source === 'intertwine' && (
                    <Check className="w-4 h-4 text-[#f8dc86] shrink-0" />
                  )}
                </button>
              </div>

              {/* Upload Your Own Song */}
              <div className="mb-5">
                <p className="m-0 mb-2 text-[13px] font-bold text-[#bcd3c2]">
                  Or upload another song
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac"
                  className="hidden"
                  onChange={(e) => {
                    void uploadFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    void uploadFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`rounded-2xl border-2 border-dashed p-3.5 text-center transition-colors ${
                    dragOver
                      ? 'border-[#f8dc86] bg-[#1a4730]'
                      : 'border-[#3d704f] bg-[#0a2015] hover:border-[#6da782]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex flex-col items-center gap-1.5 bg-transparent border-0 p-1 text-[#f6f0e1]"
                  >
                    <span className="w-10 h-10 rounded-full bg-[#1a432d] text-[#f8dc86] flex items-center justify-center">
                      <Upload className="w-4 h-4" />
                    </span>
                    <span className="text-[14px] font-bold">
                      {storedTrack ? 'Replace uploaded song' : 'Choose an audio file'}
                    </span>
                    <span className="text-[12px] text-[#9ec2aa]">
                      MP3, M4A, WAV, or OGG · Saved locally
                    </span>
                  </button>
                </div>

                {storedTrack && (
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl px-3 py-2 bg-[#143724] border border-[#3b6e4f]">
                    <button
                      type="button"
                      onClick={() => selectSource('custom')}
                      className="flex-1 text-left flex items-center gap-2 min-w-0 bg-transparent border-0 p-0"
                    >
                      {prefs.source === 'custom' ? (
                        <Check className="w-4 h-4 text-[#f8dc86] shrink-0" />
                      ) : (
                        <Music className="w-4 h-4 text-[#6da782] shrink-0" />
                      )}
                      <span className="text-[13px] font-bold text-[#f6f0e1] truncate">
                        {storedTrack.name}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeUploaded()}
                      aria-label="Remove uploaded song"
                      className="p-2 text-[#f3a9b8] hover:text-white rounded-lg hover:bg-white/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Or Paste Audio URL */}
              <form onSubmit={handleApplyUrl} className="mb-5">
                <p className="m-0 mb-2 text-[13px] font-bold text-[#bcd3c2]">
                  Or paste a direct audio link
                </p>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={urlNameInput}
                      onChange={(e) => setUrlNameInput(e.target.value)}
                      placeholder="Song title (optional)"
                      className="w-1/3 rounded-xl bg-[#081a11] border border-[#2f5d42] px-3 py-2 text-[13px] text-[#f6f0e1] placeholder:text-[#6f977f]"
                    />
                    <div className="relative flex-1 flex">
                      <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://.../song.mp3"
                        className="w-full rounded-xl bg-[#081a11] border border-[#2f5d42] pl-3 pr-9 py-2 text-[13px] text-[#f6f0e1] placeholder:text-[#6f977f]"
                      />
                      <Link2 className="w-4 h-4 text-[#6f977f] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#1d4b32] hover:bg-[#276041] text-[13px] font-bold text-[#f6f0e1] transition-colors"
                  >
                    Play from link
                  </button>
                </div>
              </form>

              {/* Built-in Melodies */}
              <div>
                <p className="m-0 mb-2 text-[13px] font-bold text-[#bcd3c2]">
                  Built-in forest melodies
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => selectSource('lullaby')}
                    className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                      prefs.source === 'lullaby'
                        ? 'bg-[#1f4f35] border-[#f8dc86] text-[#f6f0e1]'
                        : 'bg-[#081a11] border-[#29543a] text-[#bcd3c2] hover:border-[#4f8060]'
                    }`}
                  >
                    <span className="block text-[13px] font-bold">Moonlit Music Box</span>
                    <span className="block text-[11px] text-[#9ec2aa]">Soft warm chime</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => selectSource('chimes')}
                    className={`rounded-xl px-3 py-2.5 text-left border transition-colors ${
                      prefs.source === 'chimes'
                        ? 'bg-[#1f4f35] border-[#f8dc86] text-[#f6f0e1]'
                        : 'bg-[#081a11] border-[#29543a] text-[#bcd3c2] hover:border-[#4f8060]'
                    }`}
                  >
                    <span className="block text-[13px] font-bold">Forest Night Chimes</span>
                    <span className="block text-[11px] text-[#9ec2aa]">Gentle breeze</span>
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p className="mt-3 mb-0 text-[12px] font-semibold text-[#f3a9b8]">{errorMsg}</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
