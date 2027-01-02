import { useEffect, useRef } from 'react';

function buildTraces(width, height) {
    const w = Math.max(width, 320);
    const h = Math.max(height, 320);

    // PCB traces with 90° and 45° bends across the Hero canvas
    const templates = [
        {
            color: 'blue',
            speed: 0.16,
            offset: 0.1,
            pts: [
                [0.48, 0.08],
                [0.62, 0.08],
                [0.68, 0.18],
                [0.86, 0.18],
                [0.92, 0.28],
            ],
        },
        {
            color: 'gold',
            speed: 0.13,
            offset: 0.45,
            pts: [
                [0.54, 0.22],
                [0.7, 0.22],
                [0.75, 0.3],
                [0.95, 0.3],
            ],
        },
        {
            color: 'blue',
            speed: 0.18,
            offset: 0.72,
            pts: [
                [0.38, 0.06],
                [0.38, 0.16],
                [0.45, 0.24],
                [0.6, 0.24],
            ],
        },
        {
            color: 'blue',
            speed: 0.14,
            offset: 0.3,
            pts: [
                [0.96, 0.42],
                [0.86, 0.42],
                [0.8, 0.52],
                [0.8, 0.7],
                [0.9, 0.8],
            ],
        },
        {
            color: 'gold',
            speed: 0.15,
            offset: 0.62,
            pts: [
                [0.98, 0.58],
                [0.88, 0.58],
                [0.83, 0.66],
                [0.83, 0.85],
                [0.74, 0.94],
            ],
        },
        {
            color: 'blue',
            speed: 0.12,
            offset: 0.85,
            pts: [
                [0.62, 0.94],
                [0.62, 0.82],
                [0.68, 0.74],
                [0.78, 0.74],
            ],
        },
        {
            color: 'blue',
            speed: 0.15,
            offset: 0.2,
            pts: [
                [0.03, 0.72],
                [0.14, 0.72],
                [0.2, 0.82],
                [0.36, 0.82],
                [0.42, 0.91],
            ],
        },
        {
            color: 'gold',
            speed: 0.11,
            offset: 0.55,
            pts: [
                [0.02, 0.86],
                [0.16, 0.86],
                [0.22, 0.94],
                [0.46, 0.94],
            ],
        },
        {
            color: 'blue',
            speed: 0.14,
            offset: 0.4,
            pts: [
                [0.05, 0.14],
                [0.05, 0.3],
                [0.11, 0.38],
                [0.11, 0.54],
            ],
        },
        {
            color: 'blue',
            speed: 0.17,
            offset: 0.68,
            pts: [
                [0.44, 0.88],
                [0.52, 0.88],
                [0.57, 0.8],
                [0.57, 0.58],
                [0.51, 0.5],
            ],
        },
        {
            color: 'gold',
            speed: 0.13,
            offset: 0.15,
            pts: [
                [0.74, 0.04],
                [0.74, 0.12],
                [0.8, 0.19],
                [0.94, 0.19],
            ],
        },
        {
            color: 'blue',
            speed: 0.16,
            offset: 0.9,
            pts: [
                [0.22, 0.04],
                [0.22, 0.12],
                [0.28, 0.19],
                [0.4, 0.19],
            ],
        },
        {
            color: 'gold',
            speed: 0.14,
            offset: 0.33,
            pts: [
                [0.34, 0.44],
                [0.44, 0.44],
                [0.49, 0.52],
                [0.49, 0.68],
            ],
        },
    ];

    return templates.map((t) => {
        const points = t.pts.map(([nx, ny]) => {
            const ox = nx * w;
            const oy = ny * h;
            return {
                originX: ox,
                originY: oy,
                x: ox,
                y: oy,
            };
        });

        return {
            color: t.color,
            speed: t.speed,
            offset: t.offset,
            points,
        };
    });
}

function pointAtProgress(points, progress) {
    let totalLength = 0;
    const segments = [];
    for (let i = 0; i < points.length - 1; i += 1) {
        const a = points[i];
        const b = points[i + 1];
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        segments.push({ a, b, len, startDist: totalLength });
        totalLength += len;
    }

    if (totalLength <= 0) return points[0];
    const target = (((progress % 1) + 1) % 1) * totalLength;

    for (let i = 0; i < segments.length; i += 1) {
        const seg = segments[i];
        if (target <= seg.startDist + seg.len || i === segments.length - 1) {
            const local = seg.len > 0 ? Math.min(1, Math.max(0, (target - seg.startDist) / seg.len)) : 0;
            return {
                x: seg.a.x + (seg.b.x - seg.a.x) * local,
                y: seg.a.y + (seg.b.y - seg.a.y) * local,
            };
        }
    }
    return points[0];
}

function parseRgb(str, fallback = [59, 130, 246]) {
    if (!str) return fallback;
    const parts = str.split(',').map((n) => Number(n.trim()));
    return parts.length === 3 && parts.every((n) => !Number.isNaN(n)) ? parts : fallback;
}

export default function CircuitTracesCanvas({ theme = {} }) {
    const canvasRef = useRef(null);
    const themeRef = useRef(theme);
    themeRef.current = theme;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || typeof window === 'undefined') return undefined;

        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
        const isStaticMode = reducedMotion || isCoarsePointer || window.innerWidth < 768;

        const mouse = { x: -9999, y: -9999, active: false };
        let width = 0;
        let height = 0;
        let traces = [];
        let rafId = null;
        const startTime = performance.now();

        const resize = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const rect = parent.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            traces = buildTraces(width, height);
        };

        const handleMouseMove = (e) => {
            if (isStaticMode) return;
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
                mouse.x = mx;
                mouse.y = my;
                mouse.active = true;
            } else {
                mouse.active = false;
            }
        };

        const handleMouseLeave = () => {
            mouse.active = false;
        };

        if (!isStaticMode) {
            window.addEventListener('mousemove', handleMouseMove, { passive: true });
            document.addEventListener('mouseleave', handleMouseLeave);
        }

        const repelRadius = 165;
        const maxPush = 38;
        const lerpFactor = 0.1;

        const currentPrimary = parseRgb(themeRef.current?.primaryRgb, [59, 130, 246]);
        const currentSecondary = parseRgb(themeRef.current?.secondaryRgb, [234, 179, 8]);

        const drawFrame = (now) => {
            const elapsed = (now - startTime) / 1000;
            ctx.clearRect(0, 0, width, height);

            const activeTheme = themeRef.current || {};
            const baseLineColor = activeTheme.baseLine ?? 'rgba(148, 163, 184, 0.13)';
            const basePadStroke = activeTheme.basePadStroke ?? 'rgba(148, 163, 184, 0.22)';
            const basePadFill = activeTheme.basePadFill ?? 'rgba(148, 163, 184, 0.28)';

            const targetPrimary = parseRgb(activeTheme.primaryRgb, [59, 130, 246]);
            const targetSecondary = parseRgb(activeTheme.secondaryRgb, [234, 179, 8]);

            for (let c = 0; c < 3; c += 1) {
                currentPrimary[c] += (targetPrimary[c] - currentPrimary[c]) * 0.04;
                currentSecondary[c] += (targetSecondary[c] - currentSecondary[c]) * 0.04;
            }

            const primaryRgb = `${Math.round(currentPrimary[0])}, ${Math.round(currentPrimary[1])}, ${Math.round(currentPrimary[2])}`;
            const secondaryRgb = `${Math.round(currentSecondary[0])}, ${Math.round(currentSecondary[1])}, ${Math.round(currentSecondary[2])}`;
            const primaryPulseHead = `rgba(${Math.min(255, Math.round(currentPrimary[0] + 70))}, ${Math.min(255, Math.round(currentPrimary[1] + 70))}, ${Math.min(255, Math.round(currentPrimary[2] + 40))}, 0.92)`;
            const secondaryPulseHead = `rgba(${Math.min(255, Math.round(currentSecondary[0] + 40))}, ${Math.min(255, Math.round(currentSecondary[1] + 45))}, ${Math.min(255, Math.round(currentSecondary[2] + 60))}, 0.88)`;

            for (let i = 0; i < traces.length; i += 1) {
                const trace = traces[i];
                const pts = trace.points;
                const isGold = trace.color === 'gold';

                // 1. Update node positions with repel force + spring lerp
                if (!isStaticMode) {
                    for (let p = 0; p < pts.length; p += 1) {
                        const node = pts[p];
                        let targetX = node.originX;
                        let targetY = node.originY;

                        if (mouse.active) {
                            const dx = node.originX - mouse.x;
                            const dy = node.originY - mouse.y;
                            const dist = Math.hypot(dx, dy);

                            if (dist < repelRadius) {
                                const strength = 1 - dist / repelRadius;
                                const push = strength * maxPush;
                                const angle = dist > 0.001 ? Math.atan2(dy, dx) : 0;
                                targetX = node.originX + Math.cos(angle) * push;
                                targetY = node.originY + Math.sin(angle) * push;
                            }
                        }

                        node.x += (targetX - node.x) * lerpFactor;
                        node.y += (targetY - node.y) * lerpFactor;
                    }
                }

                // 2. Base subtle PCB trace
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y);
                for (let j = 1; j < pts.length; j += 1) {
                    ctx.lineTo(pts[j].x, pts[j].y);
                }
                ctx.strokeStyle = baseLineColor;
                ctx.lineWidth = 1.2;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.stroke();

                // 3. Cursor-proximity illumination per segment
                if (mouse.active && !isStaticMode) {
                    for (let s = 0; s < pts.length - 1; s += 1) {
                        const a = pts[s];
                        const b = pts[s + 1];
                        const midX = (a.x + b.x) * 0.5;
                        const midY = (a.y + b.y) * 0.5;
                        const dist = Math.hypot(midX - mouse.x, midY - mouse.y);
                        if (dist < repelRadius + 35) {
                            const strength = 1 - dist / (repelRadius + 35);
                            ctx.beginPath();
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(b.x, b.y);
                            ctx.strokeStyle = isGold
                                ? `rgba(${secondaryRgb}, ${0.42 * strength})`
                                : `rgba(${primaryRgb}, ${0.52 * strength})`;
                            ctx.lineWidth = 1.65;
                            ctx.stroke();
                        }
                    }
                }

                // 4. Solder pads at trace endpoints
                const endpoints = [pts[0], pts[pts.length - 1]];
                for (let e = 0; e < endpoints.length; e += 1) {
                    const pad = endpoints[e];
                    let padGlow = 0;
                    if (mouse.active && !isStaticMode) {
                        const d = Math.hypot(pad.x - mouse.x, pad.y - mouse.y);
                        if (d < repelRadius + 35) padGlow = 1 - d / (repelRadius + 35);
                    }

                    ctx.beginPath();
                    ctx.arc(pad.x, pad.y, 3.4, 0, Math.PI * 2);
                    ctx.strokeStyle =
                        padGlow > 0.05
                            ? isGold
                                ? `rgba(${secondaryRgb}, ${0.25 + 0.55 * padGlow})`
                                : `rgba(${primaryRgb}, ${0.25 + 0.6 * padGlow})`
                            : basePadStroke;
                    ctx.lineWidth = 1.15;
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.arc(pad.x, pad.y, 1.4, 0, Math.PI * 2);
                    ctx.fillStyle =
                        padGlow > 0.05
                            ? isGold
                                ? `rgba(${secondaryRgb}, ${0.5 + 0.5 * padGlow})`
                                : `rgba(${primaryRgb}, ${0.5 + 0.5 * padGlow})`
                            : basePadFill;
                    ctx.fill();
                }

                // 5. Continuous data pulse along the active trace
                if (!isStaticMode) {
                    const prog = (elapsed * trace.speed + trace.offset) % 1;
                    const pos = pointAtProgress(pts, prog);
                    const grad = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, 14);
                    if (isGold) {
                        grad.addColorStop(0, `rgba(${secondaryRgb}, 0.38)`);
                        grad.addColorStop(1, `rgba(${secondaryRgb}, 0)`);
                    } else {
                        grad.addColorStop(0, `rgba(${primaryRgb}, 0.45)`);
                        grad.addColorStop(1, `rgba(${primaryRgb}, 0)`);
                    }

                    ctx.beginPath();
                    ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
                    ctx.fillStyle = grad;
                    ctx.fill();

                    ctx.beginPath();
                    ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
                    ctx.fillStyle = isGold ? secondaryPulseHead : primaryPulseHead;
                    ctx.fill();
                }
            }

            if (!isStaticMode) {
                rafId = requestAnimationFrame(drawFrame);
            }
        };

        resize();
        drawFrame(performance.now());

        const resizeObserver =
            typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(() => {
                      resize();
                      if (isStaticMode) drawFrame(performance.now());
                  })
                : null;

        if (resizeObserver && canvas.parentElement) {
            resizeObserver.observe(canvas.parentElement);
        }

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (resizeObserver) resizeObserver.disconnect();
            if (!isStaticMode) {
                window.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseleave', handleMouseLeave);
            }
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
        />
    );
}
