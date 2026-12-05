/* Five real constellations. Star positions come from RA/Dec, normalised
   0–1 into the stage box (north up, east left). `lines` is the stick
   figure; `jobs` picks which five stars carry experience entries, the rest
   are drawn as faint companion stars. `art` is a line-art mask in
   public/constellations (Sidney Hall, "Urania's Mirror", 1825 — public domain). */
export const FORMATIONS = [
  {
    name: "Orion",
    art: "orion.png",
    stars: [[0.1, 0.1], [0.685, 0.149], [0.549, 0.461], [0.471, 0.503], [0.374, 0.538], [0.237, 0.9], [0.9, 0.831]],
    lines: [[0, 1], [0, 4], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6]],
    jobs: [0, 1, 3, 5, 6],
  },
  {
    name: "Cassiopeia",
    art: "cassiopeia.png",
    stars: [[0.1, 0.1], [0.314, 0.486], [0.534, 0.43], [0.664, 0.9], [0.9, 0.606]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    jobs: [0, 1, 2, 3, 4],
  },
  {
    name: "Ursa Major",
    art: "ursamajor.png",
    stars: [[0.889, 0.1], [0.899, 0.446], [0.647, 0.618], [0.545, 0.403], [0.356, 0.472], [0.21, 0.538], [0.1, 0.9]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    jobs: [0, 2, 3, 5, 6],
  },
  {
    name: "Perseus",
    art: "perseus.png",
    stars: [[0.9, 0.1], [0.609, 0.315], [0.328, 0.439], [0.852, 0.844], [0.1, 0.9]],
    lines: [[0, 1], [1, 2], [2, 4], [1, 3]],
    jobs: [0, 1, 2, 3, 4],
  },
  {
    name: "Leo",
    art: "leo.png",
    stars: [[0.9, 0.1], [0.679, 0.367], [0.755, 0.9], [0.327, 0.32], [0.1, 0.724]],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 2]],
    jobs: [0, 1, 2, 3, 4],
  },
];
