import HeroVideo from './HeroVideo';

/* Full-width section with a gym video behind the content. */
export default function VideoBand({ id, children }) {
  return (
    <section className="video-band">
      <HeroVideo id={id} className="vb-video" />
      <div className="vb-overlay" />
      <div className="container vb-content">{children}</div>
    </section>
  );
}
