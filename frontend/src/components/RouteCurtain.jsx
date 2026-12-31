import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/* Bars sweep up over the screen and away again whenever the user moves to another main page. */
export default function RouteCurtain({ routeKey }) {
  const first = useRef(true);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setRun((r) => r + 1);
  }, [routeKey]);
  useEffect(() => { if (!run) return; const t = setTimeout(() => setRun(0), 1500); return () => clearTimeout(t); }, [run]);
  if (!run) return null;
  return (
    <div className="curtain" key={run} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <motion.span key={i}
          initial={{ scaleY: 0, originY: 1 }}
          animate={{ scaleY: [0, 1, 1, 0], originY: [1, 1, 0, 0] }}
          transition={{ duration: 1.15, times: [0, 0.34, 0.56, 1], delay: i * 0.045, ease: 'easeInOut' }} />
      ))}
      <motion.div className="curtain-mark" initial={{ opacity: 0, scale: 0.8, rotateX: -60 }} animate={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1, 1.1], rotateX: [-60, 0, 0, 40] }} transition={{ duration: 1.15, times: [0, 0.34, 0.56, 1] }}>
        Fitness Tracker
      </motion.div>
    </div>
  );
}
