import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export default function CinematicMedia({
  videoSrc = '/videos/brand-showcase.mp4',
  posterSrc = null
}) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, []);

  const toggle = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try { await video.play(); } catch { setPlaying(false); }
    } else {
      video.pause();
    }
  };

  return (
    <section className="cinematic-media" aria-label="AtoZTechstore brand film">
      <div className="media-frame">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="none"
          poster={posterSrc || undefined}
          controls={false}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        <div className="media-placeholder">
          <span>Brand film</span>
          <strong>Footage placeholder</strong>
          <p>Real brand media will appear here when supplied.</p>
        </div>
        <button type="button" className="media-control" onClick={toggle} aria-label={playing ? 'Pause brand film' : 'Play brand film'}>
          {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
}
