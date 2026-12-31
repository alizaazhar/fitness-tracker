import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <section style={{ minHeight: '80vh', display: 'grid', placeItems: 'center', textAlign: 'center', padding: '120px 16px' }}>
      <div>
        <motion.div className="price" style={{ fontSize: '7rem', color: 'var(--accent)', transformPerspective: 600 }} animate={{ rotateY: [0, 360] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}>404</motion.div>
        <h1 style={{ margin: '10px 0' }}>This page skipped leg day</h1>
        <p className="muted" style={{ marginBottom: 24 }}>The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </section>
  );
}
