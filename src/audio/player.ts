import type { Note } from "./score";

export class GraphAudio {
  private context?: AudioContext;
  private nodes = new Map<OscillatorNode, GainNode>();
  private frame = 0;
  private generation = 0;
  private paused = false;
  private transition = 0;
  private tick?: () => void;

  constructor(private interrupted: () => void) {}

  private release(node: OscillatorNode) {
    node.onended = null;
    node.disconnect();
    this.nodes.get(node)?.disconnect();
    this.nodes.delete(node);
  }

  stop() {
    this.generation++;
    this.transition++;
    cancelAnimationFrame(this.frame);
    this.tick = undefined;
    this.paused = false;
    for (const node of this.nodes.keys()) {
      node.stop();
      this.release(node);
    }
  }

  dispose() {
    this.stop();
    if (this.context) {
      this.context.onstatechange = null;
      void this.context.close();
      this.context = undefined;
    }
  }

  pause() {
    this.paused = true;
    const transition = ++this.transition;
    cancelAnimationFrame(this.frame);
    void this.context?.suspend().catch(() => {
      if (this.transition === transition) this.interrupted();
    });
  }

  resume() {
    const transition = ++this.transition;
    void this.context
      ?.resume()
      .then(() => {
        if (transition === this.transition) {
          this.paused = false;
          cancelAnimationFrame(this.frame);
          this.tick?.();
        }
      })
      .catch(() => {
        if (this.transition === transition) this.interrupted();
      });
  }

  private tone(
    context: AudioContext,
    notes: Note[],
    origin: number,
    tail: number,
  ) {
    const node = context.createOscillator();
    const gain = context.createGain();
    const start = origin + notes[0].time;
    const end = origin + notes.at(-1)!.time + tail;
    node.frequency.setValueAtTime(notes[0].hz, start);
    for (const note of notes.slice(1))
      node.frequency.linearRampToValueAtTime(note.hz, origin + note.time);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.012);
    gain.gain.setValueAtTime(0.12, end - 0.025);
    gain.gain.linearRampToValueAtTime(0, end);
    node.connect(gain).connect(context.destination);
    this.nodes.set(node, gain);
    node.onended = () => this.release(node);
    node.start(start);
    node.stop(end);
  }

  play(
    notes: Note[],
    bars: boolean,
    speed: number,
    draw: (index: number, fraction: number) => void,
    done: () => void,
  ) {
    this.stop();
    const generation = this.generation;
    try {
      const context = (this.context ??= new AudioContext());
      context.onstatechange = () => {
        if (context.state !== "running" && !this.paused && this.tick)
          this.interrupted();
      };
      void context.resume().catch(() => {
        if (generation === this.generation) this.interrupted();
      });
      const origin = context.currentTime + 0.025;
      const tail = notes.length === 1 ? 0.28 : (bars ? 0.7 : 0.4) / speed;
      if (bars)
        for (const note of notes) this.tone(context, [note], origin, tail);
      else this.tone(context, notes, origin, tail);
      let index = 0;
      this.tick = () => {
        if (this.paused || generation !== this.generation) return;
        const time = Math.max(0, context.currentTime - origin);
        while (notes[index + 1]?.time <= time) index++;
        const next = notes[index + 1];
        const fraction =
          bars || !next
            ? 0
            : (time - notes[index].time) / (next.time - notes[index].time);
        draw(index, fraction);
        if (time >= notes.at(-1)!.time + tail) {
          this.stop();
          done();
        } else this.frame = requestAnimationFrame(this.tick!);
      };
      this.tick();
    } catch {
      this.interrupted();
    }
  }
}
