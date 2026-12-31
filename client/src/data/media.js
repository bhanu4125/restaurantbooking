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
  story: {
    avatars: [
      {
        src: unsplash('photo-1494790108377-be9c29b29330', 160),
        alt: 'AMBRA guest smiling after dinner',
      },
      {
        src: unsplash('photo-1507003211169-0a1dd7228f2d', 160),
        alt: 'AMBRA guest enjoying an evening at the table',
      },
      {
        src: unsplash('photo-1534528741775-53994a69daeb', 160),
        alt: 'AMBRA guest raising a glass',
      },
      {
        src: unsplash('photo-1500648767791-00dcc994a43e', 160),
        alt: 'AMBRA guest at a celebration dinner',
      },
    ],
    dining: {
      src: unsplash('photo-1528605248644-14dd04022da1', 1400),
      alt: 'Friends sharing a long, candlelit dinner at AMBRA',
    },
  },
};

export default media;
