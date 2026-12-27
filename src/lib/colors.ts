export const CV_COLORS = {
  ardoise: { id: "ardoise", label: "Ardoise", sidebar: "#243038", accent: "#d9e2ec", heading: "#243038", name: "#1a1a1a" },
  foret: { id: "foret", label: "Forêt", sidebar: "#1c3d32", accent: "#e7f2ec", heading: "#1c3d32", name: "#143028" },
  ocean: { id: "ocean", label: "Océan", sidebar: "#1e4d6b", accent: "#e8f2f7", heading: "#1e4d6b", name: "#16384d" },
  bordeaux: { id: "bordeaux", label: "Bordeaux", sidebar: "#6b2d3c", accent: "#f8ecef", heading: "#6b2d3c", name: "#4a1f2a" },
} as const;

export type CvColorId = keyof typeof CV_COLORS;

export function resolveColor(id?: string | null) {
  if (id && id in CV_COLORS) return CV_COLORS[id as CvColorId];
  return CV_COLORS.ardoise;
}
