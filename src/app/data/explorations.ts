export type Piece = {
  title: string;
  /** Short line under the title. */
  note?: string;
  /** Image on the page. */
  img: string;
  /** Larger image for the viewer. Defaults to `img`. */
  full?: string;
  /** Opens this page in a new tab instead of the viewer. */
  url?: string;
  /** Very long artwork, which the viewer scrolls instead of shrinking. */
  long?: 'wide' | 'tall';
};

const THUMBS = '/images/explorations/thumbs';
const ARTSTATION = 'https://cdna.artstation.com/p/assets/images/images';

export const VISUALS: Piece[] = [
  { title: 'Lamborghini Huracán', note: '3D, on ArtStation', img: `${ARTSTATION}/088/801/282/large/sohum-group-8.jpg?1749204965`, url: 'https://www.artstation.com/artwork/6L2NGw' },
  { title: 'Huntsman Knife', note: '3D, on ArtStation', img: `${ARTSTATION}/089/857/486/large/sohum-knife-scene-ps-copy.jpg?1752143066`, url: 'https://www.artstation.com/artwork/mAYEBd' },
  { title: 'Ancient Temple Ruins', note: '3D, on ArtStation', img: `${ARTSTATION}/090/415/182/large/sohum-newlevelsequence-0000.jpg?1753859721`, url: 'https://www.artstation.com/artwork/dyV6QA' },
  { title: 'BMW Illustration', note: 'Graphic design', img: '/images/explorations/graphic-01.webp' },
  { title: 'Polar Bear Low Poly', note: 'Graphic design', img: `${THUMBS}/polar-bear.webp`, full: '/images/explorations/graphic-02.webp' },
  { title: '3D Portfolio Banner', note: 'Graphic design', img: `${THUMBS}/banner.webp`, full: '/images/explorations/graphic-03.webp', long: 'tall' },
  { title: 'JAS Water Purifiers', note: 'Product catalogue', img: '/images/explorations/catalogue-01.webp', long: 'wide' },
];

export const PHOTOS: Piece[] = [
  { title: 'Crested Hawk-Eagle', note: 'Patience is just focus with nowhere to be.', img: `${THUMBS}/eagle.webp`, full: '/images/about/eagle.webp' },
  { title: 'Leopard', note: 'Spent 20 minutes staring before I saw it.', img: `${THUMBS}/leopard.webp`, full: '/images/about/leopard.webp' },
  { title: 'Indian Peacock', note: 'The blue that made me reconsider every UI I had ever built.', img: `${THUMBS}/peacock.webp`, full: '/images/about/peacock.webp' },
  { title: 'Green Bee-eater', note: 'Nature’s colour palette beats any Figma swatch.', img: `${THUMBS}/bee-eater.webp`, full: '/images/about/bee-eater.webp' },
  { title: 'Macaques on the Riverbank', img: '/images/about-photos/macaques.webp' },
];
