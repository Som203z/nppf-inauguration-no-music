import React, { useEffect, useState, useRef, useMemo } from 'react';
import stageImage from './stage.png';
import logo from './Image.jpg';
import { playCeremony } from './sounds';
import './ribbon.css';

// Edit all three systems here.
const systems = [
    { title: 'Pension and PF Management System', organisation: 'National Pension & Provident Fund', chief: 'Hon’ble Chief Guest', honour: 'Dasho Karma Yonten', date: '18 December 2026', credit: 'Developed & Implemented by NGN Technologies Pvt. Ltd.' },
    { title: 'Real Estate Management System (REMS)', organisation: 'National Pension & Provident Fund', chief: 'Hon’ble Chief Guest', honour: 'Dasho Karma Yonten', date: '18 December 2026', credit: 'Developed & Implemented by NGN Technologies Pvt. Ltd.' },
    { title: 'SAP Business One & HR Station (ERP)', organisation: 'National Pension & Provident Fund', chief: 'Hon’ble Chief Guest', honour: 'Dasho Karma Yonten', date: '18 December 2026', credit: 'Developed & Implemented by Zealous System Pvt. Ltd.' }
];

// Time for the scissors to snip and the ribbon to fall before the curtains part
const CUT_MS = 1900;
// When the snip sound plays, in seconds after pressing
const SNIP_AT = 0.5;

export default function App() {
    const [index, setIndex] = useState(0);
    const [cut, setCut] = useState(false);
    const [opened, setOpened] = useState(false);
    const [snap, setSnap] = useState(false);
    const [burst, setBurst] = useState(0);
    const stage = useRef(null);
    const timer = useRef(null);
    const snapTimer = useRef(null);
    const busy = useRef(false);
    const stopSound = useRef(null);

    const particles = useMemo(() => Array.from({ length: 55 }, (_, i) => ({
        id: i,
        left: i % 2 === 0 ? 5 + Math.random() * 20 : 75 + Math.random() * 20,
        delay: Math.random() * 5,
        duration: 5 + Math.random() * 5,
        drift: (Math.random() - 0.5) * 110,
        size: 7 + Math.random() * 12,
        rotation: 240 + Math.random() * 450,
        kind: i % 4 === 0 ? 'glint' : 'petal'
    })), []);

    const silence = () => {
        stopSound.current?.();
        stopSound.current = null;
    };

    // Cut the ribbon first, then open the curtains
    const open = () => {
        if (cut || busy.current) return;
        busy.current = true;
        setCut(true);
        silence();
        stopSound.current = playCeremony(SNIP_AT, CUT_MS / 1000);
        timer.current = setTimeout(() => {
            setOpened(true);
            setBurst(x => x + 1);
            busy.current = false;
        }, CUT_MS);
    };

    // Close the curtains and restore the ribbon (with the closing animation)
    const reset = () => {
        clearTimeout(timer.current);
        silence();
        busy.current = false;
        setCut(false);
        setOpened(false);
    };

    // Go to another system: jump straight back to the closed curtains
    // and the ribbon, with no closing animation.
    const move = (step) => {
        if (busy.current) return;
        const change = () => setIndex(i => (i + step + systems.length) % systems.length);
        if (!cut && !opened) { change(); return; }
        silence();
        setSnap(true);
        setCut(false);
        setOpened(false);
        change();
        clearTimeout(snapTimer.current);
        snapTimer.current = setTimeout(() => setSnap(false), 80);
    };

    useEffect(() => () => {
        clearTimeout(timer.current);
        clearTimeout(snapTimer.current);
        silence();
    }, []);

    useEffect(() => {
        function onKey(e) {
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
            if (['Space', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
            if (e.repeat) return;
            if (e.code === 'Space') open();
            else if (e.code === 'ArrowRight') move(1);
            else if (e.code === 'ArrowLeft') move(-1);
            else if (e.key.toLowerCase() === 'r') reset();
            else if (e.key.toLowerCase() === 'f') {
                if (document.fullscreenElement) document.exitFullscreen();
                else stage.current?.requestFullscreen?.();
            }
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const s = systems[index];

    return (
        <main
            className={'stage ' + (opened ? 'opened ' : '') + (snap ? 'snap' : '')}
            ref={stage}
            style={{ backgroundImage: `url(${stageImage})` }}
        >
            <section className="plaque" aria-live="polite">
                <img className="plaque-logo" src={logo} alt="NPPF logo" />
                <div className="plaque-text">
                    <div className="organisation">{s.organisation}</div>
                    <h1>{s.title}</h1>
                    <p className="inaugurated">Launched by</p>
                    <div className="guests">
                        <strong>{s.chief}</strong>
                        <strong>{s.honour}</strong>
                    </div>
                    <p className="date">{s.date}</p>
                    <p className="credit">{s.credit}</p>
                </div>
            </section>

            {opened && (
                <div className="particles" key={burst} aria-hidden="true">
                    {particles.map(p => (
                        <span
                            key={p.id}
                            className={p.kind}
                            style={{
                                left: p.left + '%',
                                width: p.size + 'px',
                                height: p.size * 1.55 + 'px',
                                animationDelay: p.delay + 's',
                                animationDuration: p.duration + 's',
                                '--drift': p.drift + 'px',
                                '--rotation': p.rotation + 'deg'
                            }}
                        />
                    ))}
                </div>
            )}

            <div className="closed-curtain curtain-left" />
            <div className="closed-curtain curtain-right" />

            <div className={'ribbon ' + (cut ? 'cut' : '')} onClick={open} aria-hidden="true">
                <span className="ribbon-half ribbon-left" />
                <span className="ribbon-half ribbon-right" />
                <svg className="scissors" viewBox="0 0 100 130">
                    {['blade-a', 'blade-b'].map(blade => (
                        <g key={blade} className={blade}>
                            <path d="M45 62 L50 4 L55 62 Z" fill="#e8edf0" stroke="#6d777d" />
                            <path d="M50 60 V92" stroke="#d9a62e" strokeWidth="8" />
                            <circle cx="50" cy="108" r="15" fill="none" stroke="#d9a62e" strokeWidth="7" />
                        </g>
                    ))}
                    <circle cx="50" cy="60" r="4" fill="#6d777d" />
                </svg>
            </div>

            <div className="corner-controls">
                <button onClick={() => move(-1)} aria-label="Previous system">‹</button>
                <button onClick={() => (cut ? reset() : open())}>
                    {cut ? 'Close' : 'Cut ribbon'}
                </button>
                <button onClick={() => move(1)} aria-label="Next system">›</button>
            </div>
        </main>
    );
}