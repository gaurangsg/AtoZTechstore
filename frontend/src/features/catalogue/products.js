/**
 * Normalized product-card shape.
 * Prices and availability remain display-only until confirmed by the store API.
 */
export const placeholderProducts = [
  {
    id: 'v42-pro',
    name: 'V4.1 EMS Foot & Hand Massager',
    model: 'Made in India · Copper acupressure plates · One-year mat warranty',
    slug: 'v4-1-ems-foot-hand-massager',
    legacySlugs: ['v4-2-pro'],
    category: 'Personal wellness electronics',
    description: 'An EMS massage mat for foot and hand use, with copper acupressure plates and a controller for selecting a mode and adjusting intensity.',
    sellingPrice: null,
    mrp: null,
    displayPrice: '₹1,499',
    discountPercent: null,
    availability: 'unknown',
    availabilityLabel: 'Availability pending',
    rating: null,
    reviewCount: null,
    supports3d: true,
    variants: [
      { id: 'v42-pro-black-silver', name: 'Black / Silver', sku: null, image: null },
      { id: 'v42-pro-pink-silver', name: 'Black / Pink', sku: null, image: null }
    ],
    specificationLabels: ['Technology', 'Modes', 'Control', 'Plate design', 'Origin', 'Warranty'],
    specifications: [
      'EMS massage technology',
      'Six operating modes',
      'Adjustable intensity using the controller',
      'Pure-copper acupressure plates; described as patented by AtoZTechstore',
      'Made in India',
      'One-year warranty on the mat'
    ],
    images: [
      {
        src: '/images/products/v4-2-pro/v42-pro-mat-main.jpg',
        alt: 'AtoZTechstore EMS massage mat with copper acupressure plates',
        label: 'EMS mat'
      },
      {
        src: '/images/products/v4-2-pro/v42-pro-product-details.jpg',
        alt: 'Product dimensions, controller, cable, and usage details',
        label: 'Product details'
      },
      {
        src: '/images/products/v4-2-pro/v42-pro-six-modes.jpg',
        alt: 'EMS mat showing its six operating modes',
        label: 'Six modes'
      },
      {
        src: '/images/products/v4-2-pro/v42-pro-how-to-use.jpg',
        alt: 'Instructions for using the EMS massage mat',
        label: 'How to use'
      }
    ]
  },
  {
    id: 'bracelet-kada-collection',
    name: '925 Sterling Silver Kada — Six Designs',
    model: 'Unisex styles · Purity stamp · Authenticity certificate',
    slug: '925-sterling-silver-kada',
    category: 'Jewelry & accessories',
    description: 'A unisex kada collection offered in six designs. A purity stamp and authenticity certificate are included, according to the supplied product details.',
    sellingPrice: 500,
    mrp: 500,
    displayPrice: '\u20b9500',
    discountPercent: null,
    availability: 'unknown',
    availabilityLabel: 'Availability pending',
    rating: null,
    reviewCount: null,
    variants: [{ id: 'bracelet-kada-collection', name: 'Six-design collection' }],
    specificationLabels: ['Material', 'Designs', 'Authentication'],
    specifications: [
      '925 sterling silver',
      'Six unisex designs',
      'Purity stamp and authenticity certificate'
    ],
    images: [
      {
        src: '/images/products/bracelets/bracelet-woven.jpg',
        alt: 'Woven silver kada from the supplied AtoZTechstore product photos',
        label: 'Woven design'
      },
      {
        src: '/images/products/bracelets/bracelet-dark-link.jpg',
        alt: 'Dark and silver-tone kada from the supplied AtoZTechstore product photos',
        label: 'Dark-link design'
      },
      {
        src: '/images/products/bracelets/bracelet-silver.jpg',
        alt: 'Silver-tone kada from the supplied AtoZTechstore product photos',
        label: 'Silver design'
      },
      {
        src: '/images/products/bracelets/bracelet-pair.jpg',
        alt: 'Pair of silver-tone kadas from the supplied AtoZTechstore product photos',
        label: 'Pair design'
      }
    ]
  },
  {
    id: 'superhero-book-stand',
    name: 'Superhero Metal Book Stand',
    model: 'Metal bookend · Comic-inspired silhouette',
    slug: 'superhero-metal-book-stand',
    category: 'Reading accessories',
    description: 'A metal bookend with a comic-inspired superhero silhouette, made to bring a distinctive accent to a desk, study table, or bookshelf.',
    sellingPrice: null,
    mrp: null,
    displayPrice: '₹499',
    discountPercent: null,
    availability: 'unknown',
    availabilityLabel: 'Availability pending',
    rating: null,
    reviewCount: null,
    variants: [{ id: 'superhero-book-stand-standard', name: 'Superhero design' }],
    specificationLabels: ['Material', 'Style', 'Use'],
    specifications: [
      'Metal construction',
      'Comic-inspired superhero silhouette',
      'Bookend for a desk, study table, or shelf'
    ],
    images: [
      {
        src: '/images/products/book-stand/superhero-book-stand-main.jpg',
        alt: 'Superhero silhouette metal bookend holding a row of books',
        label: 'Book stand'
      }
    ]
  },
  {
    id: 'women-book-stand',
    name: 'Superwoman Adjustable Reading Stand',
    model: 'Adjustable metal stand · Superwoman silhouette',
    slug: 'womens-silhouette-book-stand',
    legacySlugs: ['superwoman-book-stand'],
    category: 'Reading accessories',
    description: 'An adjustable metal reading stand with a superwoman silhouette, designed for a desk, study table, or home office.',
    sellingPrice: null,
    mrp: null,
    displayPrice: '₹499',
    discountPercent: null,
    availability: 'unknown',
    availabilityLabel: 'Availability pending',
    rating: null,
    reviewCount: null,
    variants: [{ id: 'women-book-stand-standard', name: 'Superwoman design' }],
    specificationLabels: ['Material', 'Design', 'Use'],
    specifications: [
      'Metal construction',
      'Adjustable reading stand with a superwoman silhouette',
      'For a desk, study table, or home office'
    ],
    images: [
      {
        src: '/images/products/book-stand/superwoman-book-stand-main.jpg',
        alt: 'Superwoman silhouette metal book stand shown with books',
        label: 'Reading stand'
      },
      {
        src: '/images/products/book-stand/book-stand-specifications.jpg',
        alt: 'Product details for the adjustable metal book stand',
        label: 'Product details'
      },
      {
        src: '/images/products/book-stand/book-stand-in-use.jpg',
        alt: 'Metal book stand shown holding a book',
        label: 'In use'
      }
    ]
  }
];

const legacyBracelets = [
  {
    id: 'bracelet-woven',
    name: 'Woven Silver-Tone Bracelet',
    model: 'Woven design',
    slug: 'woven-silver-tone-bracelet',
    category: 'Jewelry & accessories',
    description: 'A woven bracelet shown in the product photos supplied by AtoZTechstore.',
    displayPrice: '₹00',
    variants: [{ id: 'bracelet-woven-standard', name: 'Standard' }],
    images: [{ src: '/images/products/bracelets/bracelet-woven.jpg', alt: 'Woven silver-tone bracelet', label: 'Woven design' }],
    specifications: []
  },
  {
    id: 'bracelet-dark-link',
    name: 'Dark-Link Bracelet',
    model: 'Dark and silver-tone link design',
    slug: 'dark-link-bracelet',
    category: 'Jewelry & accessories',
    description: 'A dark-link bracelet shown in the product photos supplied by AtoZTechstore.',
    displayPrice: '₹00',
    variants: [{ id: 'bracelet-dark-link-standard', name: 'Standard' }],
    images: [{ src: '/images/products/bracelets/bracelet-dark-link.jpg', alt: 'Dark-link bracelet', label: 'Dark-link design' }],
    specifications: []
  },
  {
    id: 'bracelet-silver',
    name: 'Silver-Tone Bracelet',
    model: 'Braided design',
    slug: 'silver-tone-bracelet',
    category: 'Jewelry & accessories',
    description: 'A braided bracelet shown in the product photos supplied by AtoZTechstore.',
    displayPrice: '₹00',
    variants: [{ id: 'bracelet-silver-standard', name: 'Standard' }],
    images: [{ src: '/images/products/bracelets/bracelet-silver.jpg', alt: 'Silver-tone braided bracelet', label: 'Braided design' }],
    specifications: []
  },
  {
    id: 'bracelet-pair',
    name: 'Silver-Tone Bracelet Pair',
    model: 'Bracelet pair',
    slug: 'silver-tone-bracelet-pair',
    category: 'Jewelry & accessories',
    description: 'A pair of bracelets shown in the product photos supplied by AtoZTechstore.',
    displayPrice: '₹00',
    variants: [{ id: 'bracelet-pair-standard', name: 'Pair' }],
    images: [{ src: '/images/products/bracelets/bracelet-pair.jpg', alt: 'Pair of silver-tone bracelets', label: 'Bracelet pair' }],
    specifications: []
  }
];

export const allProducts = [...placeholderProducts, ...legacyBracelets];
