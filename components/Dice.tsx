import { useEffect, useState, type CSSProperties } from "react";
import styles from "./Dice.module.css";

const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};

/** Faces flicked through while the die is rolling. */
const SHUFFLE = [4, 2, 6, 1, 5, 3];
const FLICK_MS = 90;
/** How long a fresh roll tumbles before showing its value; matches the CSS toss. */
const TOSS_MS = 900;

type Props = {
  value: number | null;
  rolls: number; // increments on every roll so the die tosses again
  canRoll: boolean;
  pending: boolean; // we asked the host to roll and are waiting
  size?: number;
  onRoll?: () => void;
};

export function Dice({ value, rolls, canRoll, pending, size = 72, onRoll }: Props) {
  const ready = canRoll && !pending;
  const [tick, setTick] = useState(0);
  const [settled, setSettled] = useState<number | null>(null); // the last roll that finished tumbling
  const tossing = pending || (!ready && value !== null && settled !== rolls);

  useEffect(() => {
    if (!tossing) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flick = still ? undefined : setInterval(() => setTick((t) => t + 1), FLICK_MS);
    const stop = pending ? undefined : setTimeout(() => setSettled(rolls), still ? 0 : TOSS_MS);
    return () => {
      clearInterval(flick);
      clearTimeout(stop);
    };
  }, [tossing, pending, rolls]);

  const face = tossing ? SHUFFLE[tick % SHUFFLE.length] : value ?? 1;
  return (
    <button
      type="button"
      className={`${styles.die} ${ready ? styles.ready : ""} ${pending ? styles.pending : ""} ${value === null && !pending ? styles.unrolled : ""}`}
      style={{ "--s": `${size}px` } as CSSProperties}
      onClick={onRoll}
      disabled={!ready}
      aria-label={canRoll ? "Roll the die" : value ? `Die showing ${value}` : "Die"}
    >
      <span key={rolls} className={styles.face}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={PIPS[face].includes(i) ? `${styles.pip} ${face === 1 ? styles.one : ""}` : undefined} />
        ))}
      </span>
    </button>
  );
}
