/*
 * REVIEW ONLY, NEVER SHIP. Fernando asked (Nov 30 2026) for a copy of /new
 * whose hero uses Nike Running's and Strava's own photos, to compare against
 * ours, with nothing else changed. The photos load straight from their
 * servers (nothing is copied into this public repo), and /new-ref is noindexed.
 * Delete this file and the /new-ref route before the landing goes live.
 *
 * One entry per hero slide, in the hero's order (run, climb, yoga, swim);
 * the chats on top stay as they are. x/y is the crop's focus point.
 */
const HERO_REF_PHOTOS = [
  {
    src: 'https://web-assets.strava.com/assets/landing-pages/_next/static/media/DesktopWide-Col-3-en-US@2x.2220d07a.webp',
    alt: 'Two women in rain shells laughing as they run toward the camera on a coastal road (Strava)',
    x: 42, w: 1877, h: 1250,
  },
  {
    src: 'https://static.nike.com/a/images/f_auto,cs_srgb/w_1920,c_limit/6281b239-c51c-40bd-a455-783950425bb4/everything-you-need-to-know-before-running-your-first-ultramarathon.jpg',
    alt: 'A city run club charging toward the camera down a narrow street, a smiling man in front (Nike Running)',
    x: 25, w: 1824, h: 1216,
  },
  {
    src: 'https://static.nike.com/a/images/f_auto,cs_srgb/w_1920,c_limit/b567ab11-ae1b-4670-b616-08443a46c148/running.jpg',
    alt: 'Two women running away from the camera on a curving forest road (Nike Running)',
    x: 50, w: 880, h: 1100,
  },
  {
    src: 'https://static.nike.com/a/images/f_auto,cs_srgb/t_prod/w_1920,c_limit/dd7464c9-1354-436c-864a-c72389bbf0cd/the-best-nike-running-jackets-and-vests.jpg',
    alt: 'A runner in a magenta tracksuit mid-stride under a big blue sky (Nike Running)',
    x: 52, w: 1824, h: 1216,
  },
];

export default HERO_REF_PHOTOS;
