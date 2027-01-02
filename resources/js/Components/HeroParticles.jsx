import Particles, { ParticlesProvider } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import { useEffect, useMemo, useState } from 'react';

const initParticles = async (engine) => {
    await loadSlim(engine);
};

export default function HeroParticles() {
    const [reducedMotion, setReducedMotion] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return undefined;
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const mobileMq = window.matchMedia('(max-width: 767px)');
        setReducedMotion(mq.matches);
        setIsMobile(mobileMq.matches);
        const onChange = (e) => setReducedMotion(e.matches);
        const onMobileChange = (e) => setIsMobile(e.matches);
        mq.addEventListener?.('change', onChange);
        mobileMq.addEventListener?.('change', onMobileChange);
        return () => {
            mq.removeEventListener?.('change', onChange);
            mobileMq.removeEventListener?.('change', onMobileChange);
        };
    }, []);

    const options = useMemo(
        () => ({
            fullScreen: { enable: false },
            background: {
                color: { value: 'transparent' },
            },
            fpsLimit: 60,
            detectRetina: true,
            pauseOnBlur: true,
            pauseOnOutsideViewport: true,
            particles: {
                number: {
                    value: isMobile ? 28 : 55,
                    density: { enable: true },
                },
                color: {
                    value: ['#3B82F6', '#EAB308'],
                },
                links: {
                    enable: true,
                    distance: 140,
                    opacity: 0.28,
                    color: '#3B82F6',
                    width: 1,
                },
                move: {
                    enable: true,
                    speed: 0.8,
                    direction: 'none',
                    outModes: { default: 'bounce' },
                },
                opacity: {
                    value: 0.65,
                },
                size: {
                    value: { min: 1.5, max: 3 },
                },
            },
            interactivity: {
                detectsOn: 'window',
                events: {
                    onHover: {
                        enable: true,
                        mode: 'repulse',
                    },
                },
                modes: {
                    repulse: {
                        distance: 130,
                        duration: 0.4,
                    },
                },
            },
        }),
        [isMobile],
    );

    if (reducedMotion) {
        return null;
    }

    return (
        <ParticlesProvider init={initParticles}>
            <Particles
                id="hero-tsparticles"
                className="pointer-events-none absolute inset-0 z-0"
                options={options}
            />
        </ParticlesProvider>
    );
}
