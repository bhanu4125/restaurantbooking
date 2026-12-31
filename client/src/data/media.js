/**
 * Curated AMBRA media manifest.
 * Sources are high-resolution Unsplash photographs tuned for a warm, editorial
 * restaurant palette. The manifest is expanded section-by-section as the
 * landing experience is assembled.
 */
const unsplash = (slug, width, quality = 80) =>
  `https://images.unsplash.com/${slug}?auto=format&fit=crop&w=${width}&q=${quality}`;

export const media = {
  hero: {
    pill: {
      src: unsplash('photo-1546069901-ba9599a7e63c', 520),
      alt: 'A vibrant seasonal dish served in the AMBRA dining room',
    },
    diningRoom: {
      src: unsplash('photo-1517248135467-4c7edcad34c4', 2000),
      alt: 'Sunlit AMBRA dining room with warm oak tables set for dinner',
    },
  },
};

export default media;
