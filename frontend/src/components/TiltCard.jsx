import { useRef } from 'react';

/* Card that tilts in 3D toward the cursor. */
export default function TiltCard({ children, className = '', max = 10, ...rest }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateZ(6px)`;
  };
  const reset = () => { ref.current.style.transform = 'perspective(900px) rotateX(0) rotateY(0)'; };
  return (
    <div ref={ref} className={`card tilt ${className}`} onMouseMove={onMove} onMouseLeave={reset} {...rest}>
      {children}
    </div>
  );
}
