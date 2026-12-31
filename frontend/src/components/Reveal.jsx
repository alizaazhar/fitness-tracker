import { motion } from 'framer-motion';

/* Scroll reveal with a 3D tilt-up effect. */
export default function Reveal({ children, delay = 0, className = '', as = 'div', style }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y: 50, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1000, ...style }}
    >
      {children}
    </M>
  );
}
