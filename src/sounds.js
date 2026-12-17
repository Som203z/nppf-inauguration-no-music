import applauseFile from './applause.wav';

const ctx = new (window.AudioContext || window.webkitAudioContext)();

// Load the applause early so there is no delay on the day
const applause = fetch(applauseFile)
    .then(res => res.arrayBuffer())
    .then(bytes => ctx.decodeAudioData(bytes));

// White noise, the raw material for the snip
const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
const data = noise.getChannelData(0);
for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

// Plays the snip, then applause. Returns a function that stops both.
export function playCeremony(snipAt, clapAt, clapLength = 8) {
    ctx.resume();
    const now = ctx.currentTime;
    const playing = [];
    let stopped = false;

    // Connects a sound with a volume that fades away, then plays it
    const play = (source, output, start, length, volume, holdFor = 0) => {
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(volume, start);
        gain.gain.setValueAtTime(volume, start + holdFor);
        gain.gain.exponentialRampToValueAtTime(0.001, start + length);
        output.connect(gain).connect(ctx.destination);
        source.start(start);
        source.stop(start + length);
        playing.push(source);
    };

    // The blades sliding: a short burst of bright noise
    const scrape = (time, length, freq, volume) => {
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        source.buffer = noise;
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = 1.2;
        source.connect(filter);
        play(source, filter, now + time, length, volume);
    };

    // The metal ring as the blades meet
    const ring = (time, freq, volume) => {
        const source = ctx.createOscillator();
        source.type = 'triangle';
        source.frequency.value = freq;
        play(source, source, now + time, 0.12, volume);
    };

    scrape(snipAt, 0.14, 3500, 1);
    scrape(snipAt + 0.13, 0.06, 6000, 1.5);
    ring(snipAt + 0.14, 4200, 0.25);
    ring(snipAt + 0.14, 6300, 0.15);

    applause.then(buffer => {
        if (stopped) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const start = Math.max(now + clapAt, ctx.currentTime);
        const length = Math.min(clapLength, buffer.duration);
        play(source, source, start, length, 1, Math.max(0, length - 1.5));
    });

    return () => {
        stopped = true;
        playing.forEach(source => source.stop());
    };
}