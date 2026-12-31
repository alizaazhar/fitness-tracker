import { motion } from 'framer-motion';

export default function PageHero({ eyebrow, title, sub }) {
  return (
    <section className="page-hero">
      <div className="container">
        <motion.span className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{eyebrow}</motion.span>
        <motion.h1 initial={{ opacity: 0, rotateX: -60, y: 30 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 800, transformOrigin: 'bottom' }}>
          {title}
        </motion.h1>
        {sub && <motion.p className="section-sub" style={{ marginTop: 14 }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>{sub}</motion.p>}
      </div>
    </section>
  );
}
