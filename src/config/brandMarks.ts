/**
 * Apostrophe (`'`) color per featured slide.
 * Source: docs/apostrophecolor.pptx (TQC → GCP, left to right).
 */
export const brandMarkBySlug: Record<string, string> = {
  'time-capsule-quiz': '#D85A3A',
  shinkanji: '#FFE866',
  mirrornote: '#9A9590',
  appup: '#E8BAC6',
  'appup-home': '#B7C9B0',
  'appup-flow': '#ADD8E6',
  'annoying-ninja': '#101010',
  'mens-cycle': '#E08520',
  'window-runner': '#FFFFFF',
  madokei: '#000000',
  ticktone: '#F96441',
  wordforest: '#BE584B',
  suddenlyyou: '#000000',
  jichitaishuffle: '#E8D08F',
  hitokore: '#D8C8FC',
  'tiled-screen-sync': '#2B5B84',
  logroom: '#738365',
  'goo-choki-paa': '#8E8A86',
  henohenomoheji: '#18120E',
  'function-coloring': '#C27736',
  'voronoi-photo-art': '#A8AB90',
  'voronoi-photo-puzzle': '#456D22',
  'akiyasurvival': '#000000',
  'hum-guesser': '#063275',
  'sliceit': '#FE6C17',
  topoguesser: '#1C4120',
  sliceword: '#EC6E34',
  nurserybeats: '#FFFFFF',
  'married-hunt': '#000000',
  'ground-ball-hitter': '#556B2F',
  'fly-ball-hitter': '#2D6CDF',
  pebbler: '#A8B9B9',
  appdevtracker: '#8F7A32',
};

export const defaultBrandMark = brandMarkBySlug['time-capsule-quiz'] ?? '#D85A3A';

export function brandMarkForSlug(slug: string): string {
  return brandMarkBySlug[slug] ?? defaultBrandMark;
}
