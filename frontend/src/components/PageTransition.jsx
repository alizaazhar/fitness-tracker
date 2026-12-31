import { motion } from 'framer-motion';

/* 3D "card flip" page transition: pages rotate in on the Y axis with depth. */
const variants = {
  initial: { opacity: 0, rotateY: -22, rotateX: 8, z: -320, x: 80, scale: 0.94, filter: 'blur(8px)' },
  animate: { opacity: 1, rotateY: 0, rotateX: 0, z: 0, x: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, rotateY: 22, rotateX: -8, z: -320, x: -80, scale: 0.94, filter: 'blur(8px)', transition: { duration: 0.4, ease: [0.64, 0, 0.78, 0] } },
};

export default function PageTransition({ children }) {
  return (
    <div className="stage">
      <motion.div variants={variants} initial="initial" animate="animate" exit="exit" style={{ transformOrigin: 'center top', transformStyle: 'preserve-3d' }}>
        {children}
      </motion.div>
    </div>
  );
}
