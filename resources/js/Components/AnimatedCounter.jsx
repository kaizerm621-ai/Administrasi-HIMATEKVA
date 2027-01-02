import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function AnimatedCounter({ value = 0, duration = 500 }) {
    const target = Number(value) || 0;
    const shouldReduceMotion = useReducedMotion();
    const [display, setDisplay] = useState(() => (shouldReduceMotion ? target : 0));

    useEffect(() => {
        if (shouldReduceMotion || target === 0) {
            setDisplay(target);
            return undefined;
        }

        let rafId = null;
        const start = performance.now();

        const step = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(target * eased));
            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            }
        };

        rafId = requestAnimationFrame(step);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [target, duration, shouldReduceMotion]);

    return <>{display}</>;
}
