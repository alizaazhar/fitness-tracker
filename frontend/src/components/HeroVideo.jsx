import { useState } from 'react';

/*
  Gym background videos (free, Mixkit License). Streams from the internet.
  To work fully offline or use your own clip, put it at public/videos/hero.mp4
  (used first for the home hero).
*/
export const GYM = { hero: 52091, burpees: 52108, squats: 52111, ropes: 52079, lunges: 52112 };
const url = (id, q) => `https://assets.mixkit.co/videos/${id}/${id}-${q}.mp4`;

export default function HeroVideo({ id = GYM.hero, className = 'hero-video', local }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`${className} video-fallback`} aria-hidden="true" />;
  return (
    <video className={className} autoPlay muted loop playsInline preload="auto" aria-hidden="true">
      {local && <source src={local} type="video/mp4" />}
      <source src={url(id, 720)} type="video/mp4" />
      <source src={url(id, 360)} type="video/mp4" onError={() => setFailed(true)} />
    </video>
  );
}
