/**
 * Drawn map of Kerala for the Branches page, in SVG units (viewBox 0 0 172 292).
 * The outline is simplified, and each pin sits on its town's approximate location, not the exact address.
 */
export const KERALA_VIEWBOX = "0 0 172 292";

export const KERALA_OUTLINE =
  "M18 14.6L25.1 32L31 43.4L37.5 56L47.6 69.8L54.7 77L60 86L66.5 95.6L71.2 107L76.6 119L80.1 135.8L85.4 147.2" +
  "L96.1 168.8L99 183.8L102 200L103.7 212.6L111.4 231.8L118.5 248.6L126.2 258.2L139.2 273.2L143.3 279.2L151 284" +
  "L154.6 278L156.9 269L153.4 257L153.4 243.8L152.8 230L155.8 215L154 204.8L159.9 191L161.7 179L159.3 168.8" +
  "L156.9 162.2L146.9 159.2L138 155L139.2 144.8L135.7 134L132.1 122L127.4 111.2L114.4 101L108.5 89L107.3 81.2" +
  "L91.9 71L83.6 63.2L74.2 56L60 44L49.4 30.8L37.5 20Z";

export const BRANCH_PINS: Record<string, [number, number]> = {
  calicut: [74.2, 109.4],
  kaipamangalam: [92.5, 161],
  chalakkudy: [104.3, 163.4],
  perambra: [102, 158.4],
  kazhakootam: [136.2, 266.8],
  mettukada: [141.6, 274.6],
  ulloor: [139.4, 269.6],
  karyavattom: [134.6, 268.6],
  kadappakada: [120.3, 248.6],
  mevaram: [123.4, 251.2],
  karunagappally: [116.2, 238.4],
  oachira: [114.6, 234.2],
  pattom: [143.2, 270.6],
  killipalam: [138.6, 274.2],
  parippally: [129.2, 254],
  bharanikkavu: [119.4, 231],
};

/** District labels sit out in the sea, with a short line to their group of pins. */
export const DISTRICT_LABELS = [
  { name: "Kozhikode", districts: ["Kozhikode"], at: [58, 106], to: [72, 109] },
  { name: "Thrissur", districts: ["Thrissur"], at: [76, 160], to: [91, 161] },
  { name: "Kollam", districts: ["Kollam", "Kollam / Alappuzha"], at: [98, 243], to: [113, 241] },
  { name: "Thiruvananthapuram", districts: ["Thiruvananthapuram"], at: [124, 283], to: [134, 274] },
] as const;
