// Scene 04 settled exhibition timeline:
// Immediately displays the rear-facing character, all 5 curved project screens,
// labels, and exhibition lighting upon entry — zero waiting or empty room stage.

const T = {
  wake: [0, 0],
  ring: [0, 0],
  floor: [0, 0],
  person: [0, 0],
  turn: [0, 0],
  deck: [0, 0],
  labels: [0, 0],
  live: 0,
};

export const T4 = T;

export function sample4() {
  return {
    wake: 1,
    ring: 1,
    floor: 1,
    spark: 1,
    person: 1,
    turn: 1,
    deck: 1,
    labels: 1,
    live: true,
    grain: 0.05,
  };
}

export function cardIn() {
  return 1;
}

export function popEase() {
  return 1;
}
