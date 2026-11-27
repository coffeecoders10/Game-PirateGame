import * as Dialog from "@radix-ui/react-dialog";
import { CHARGES, COST, DAMAGE, MAX_HP, RANGE, THROW_RANGE } from "@/lib/rules";
import { ITEM_INFO } from "./ItemIcon";
import styles from "./Rules.module.css";

export function Rules({ label = "How to play" }: { label?: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button className="btn ghost">{label}</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.content}>
          <Dialog.Title>How to play</Dialog.Title>
          <Dialog.Description>Find a key, reach the chest, and stay out of range.</Dialog.Description>
          <ul>
            <li><b>Your turn:</b> roll the die. The number is your move points. Select a highlighted tile to step there, to any of the six neighbouring hexagons. Each tile shows its cost.</li>
            <li><b>Cost:</b> land 1. Water 2, or 1 with a ship. You need enough moves for a step or an item; if nothing is affordable, confirm to end your turn.</li>
            <li><b>Ships:</b> visit a harbour to get one. It lasts one trip: after you go to sea and come ashore again, you need to visit a harbour for another.</li>
            <li><b>Pick-ups:</b> keys and items are collected just by passing over them. Keys can start anywhere, even at sea. The chart is 17 × 20 hexagons; use Zoom in to see your surroundings.</li>
            <li><b>Win:</b> step on the treasure chest while carrying a key. There is one key fewer than there are pirates.</li>
            {(["sword", "pistol", "cannon"] as const).map((w) => (
              <li key={w}><b>{ITEM_INFO[w].label}:</b> range {RANGE[w]}, damage {DAMAGE[w]}, cost {COST[w]}, uses {CHARGES[w]}.</li>
            ))}
            <li><b>Missing:</b> you may use a weapon with nobody in range. It hits nothing, and the use and moves are still spent.</li>
            <li><b>Eyepatch:</b> cost {COST.eyepatch}, uses {CHARGES.eyepatch}. Doubles your roll for that turn, once per turn.</li>
            <li><b>Potion:</b> cost {COST.potion}, uses {CHARGES.potion}. Restores full health.</li>
            <li><b>Used-up items</b> return to the tile they were found on, marked by a faint shadow.</li>
            <li><b>Health:</b> every pirate has {MAX_HP}.</li>
            <li><b>Knocked out:</b> at 0 health you lose all your items and your ship, and miss your next turn. A greyed-out pirate can&apos;t be hit, and gets up with full health once the missed turn has gone by. When the turn of whoever hit you ends, you hurl any key you carry to a tile up to {THROW_RANGE} away.</li>
          </ul>
          <Dialog.Close asChild><button className="btn">Got it</button></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
