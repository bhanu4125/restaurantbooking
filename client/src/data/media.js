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
  signature: {
    tableService: {
      src: unsplash('photo-1559339352-11d035aa65de', 1200),
      alt: 'A waiter setting a candlelit table during evening service at AMBRA',
    },
    dishes: [
      {
        name: 'Truffle Tagliolini',
        src: unsplash('photo-1621996346565-e3dbc646d9a9', 240),
        alt: 'Hand-rolled truffle tagliolini finished with parmesan',
      },
      {
        name: 'Wagyu Tenderloin',
        src: unsplash('photo-1546833999-b9f581a1996d', 240),
        alt: 'Seared wagyu tenderloin with red wine jus',
      },
      {
        name: 'Seared Sea Bass',
        src: unsplash('photo-1519708227418-c8fd9a32b7a2', 240),
        alt: 'Seared sea bass with charred broccolini',
      },
      {
        name: 'Golden Soufflé',
        src: unsplash('photo-1565958011703-44f9829ba187', 240),
        alt: 'Golden vanilla soufflé dusted with sugar',
      },
    ],
  },
  environment: {
    zones: {
      'intimate-dining': {
        src: unsplash('photo-1414235077428-338989a2e8c0', 1400),
        alt: 'Candlelit tables and velvet booths in the intimate dining room',
      },
      'private-events': {
        src: unsplash('photo-1519167758481-83f550bb49b3', 1400),
        alt: 'Grand private events salon set for a celebration',
      },
      'curated-wine-cellar': {
        src: unsplash('photo-1568213816046-0ee1c42bd559', 1400),
        alt: 'Oak-lined curated wine cellar lined with reserve vintages',
      },
      'seasonal-outdoor-terrace': {
        src: unsplash('photo-1578474846511-04ba529f0b88', 1400),
        alt: 'Olive-shaded seasonal terrace set for a dusky dinner',
      },
    },
  },
  occasions: {
    categories: {
      starters: {
        src: unsplash('photo-1540189549336-e6e99c3679fe', 800),
        alt: 'A bright seasonal starter plate',
      },
      mains: {
        src: unsplash('photo-1544025162-d76694265947', 800),
        alt: 'A fire-kissed main course',
      },
      seafood: {
        src: unsplash('photo-1519708227418-c8fd9a32b7a2', 800),
        alt: 'A delicate seafood plate',
      },
      desserts: {
        src: unsplash('photo-1563805042-7684c019e1cb', 800),
        alt: 'An elegant dessert finished with sugar',
      },
      drinks: {
        src: unsplash('photo-1551024709-8f23befc6f87', 800),
        alt: 'A hand-crafted cocktail from the bar',
      },
    },
  },
  testimonials: {
    dining: {
      src: unsplash('photo-1550966871-3ed3cdb5ed0c', 2000),
      alt: 'Guests sharing a candlelit dinner in the AMBRA dining room',
    },
  },
};

export default media;
