import { count } from 'drizzle-orm';
import { db } from './index.ts';
import { products, storeSettings } from './schema.ts';

const DEFAULT_STORE_SETTINGS = {
  key: 'main',
  shopName: 'Al Madina Boucherie',
  tagline: "L'excellence de la viande, le goût de l'exception.",
  phone: '+221 77 000 00 00 (à modifier)',
  whatsappNumber: '221770000000',
  email: 'contact@almadinaboucherie.example',
  address: 'Adresse officielle à renseigner dans l’espace administration',
  city: 'Dakar',
  hoursJson: JSON.stringify([
    { day: 'Lundi - Samedi', hours: '08:30 – 20:30' },
    { day: 'Dimanche', hours: '09:00 – 15:00' },
  ]),
  deliveryFee: 2000,
  freeDeliveryThreshold: 35000,
  storyTitle: 'Le goût de l’exigence et du travail bien fait.',
  storyBody:
    'Chez Al Madina Boucherie, chaque pièce est sélectionnée, parée et préparée avec rigueur pour offrir une tendreté et une fraîcheur irréprochables au quotidien. Ce texte de présentation est entièrement personnalisable depuis votre espace d’administration afin de refléter fidèlement l’histoire et les engagements officiels de votre maison.',
  storyNote:
    'Contenu de démonstration éditable — personnalisez votre histoire, vos coordonnées et vos tarifs officiels depuis l’espace administration.',
  instagramUrl: 'https://www.instagram.com/almadina_boucherie/',
  lat: '14.7167',
  lng: '-17.4677',
};

const DEMO_PRODUCTS = [
  {
    slug: 'entrecote-signature-al-madina',
    name: 'Entrecôte Persillée Signature',
    category: 'Bœuf',
    meatType: 'Bœuf',
    description:
      'Pièce noble au persillage généreux, découpée au couteau pour une cuisson saisie au beurre demi-sel ou sur pierre chaude. Tarif indicatif de démonstration modifiable en administration.',
    preparationInfo:
      'Sortir du réfrigérateur 30 minutes avant cuisson. Saisir à feu vif 2 à 3 minutes par face, puis laisser reposer sous papier aluminium avant de trancher.',
    pricePerUnit: 8500,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 28,
    featured: true,
    popularity: 99,
    imagesJson: JSON.stringify([
      '/assets/generated/hero_prime_cuts_1796381186083.jpg',
      '/assets/aistudio/alma7_66c8f34b.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'pave-boeuf-selection',
    name: 'Pavés de Bœuf Sélection',
    category: 'Bœuf',
    meatType: 'Bœuf',
    description:
      'Tranches épaisses et maigres sélectionnées dans le cœur du rumsteck, présentées en barquette soignée avec herbes fraîches. Tarif indicatif de démonstration.',
    preparationInfo:
      'Idéal à la poêle en fonte ou à la plancha. Assaisonner en fin de cuisson avec fleur de sel et poivre concassé.',
    pricePerUnit: 7800,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 32,
    featured: true,
    popularity: 95,
    imagesJson: JSON.stringify([
      '/assets/aistudio/alma8_47b3685c.jpg',
      '/assets/generated/artisan_butcher_block_1796381187704.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'merguez-artisanales-al-madina',
    name: 'Merguez Artisanales Al Madina',
    category: 'Bœuf',
    meatType: 'Bœuf',
    description:
      'Préparation bouchère maison aux épices douces et relevées, embossée avec soin pour grillades, poêlées et barbecues. Tarif indicatif de démonstration.',
    preparationInfo:
      'Cuire à feu moyen sans piquer les saucisses afin de préserver tout leur jus et leurs arômes.',
    pricePerUnit: 5500,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 40,
    featured: true,
    popularity: 94,
    imagesJson: JSON.stringify(['/assets/aistudio/alma6_5cdd7657.jpg']),
    isDemo: true,
  },
  {
    slug: 'cotes-de-veau-premieres',
    name: 'Côtes de Veau Premières',
    category: 'Veau',
    meatType: 'Veau',
    description:
      'Côtes de veau tendres et délicates, parées à l’os pour conserver moelleux et finesse en bouche. Tarif indicatif de démonstration.',
    preparationInfo:
      'Rôtir doucement au beurre mousseux avec sauge fraîche et gousses d’ail en chemise pendant 8 à 10 minutes.',
    pricePerUnit: 9200,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 18,
    featured: true,
    popularity: 91,
    imagesJson: JSON.stringify([
      '/assets/generated/category_veal_chops_1796381186734.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'carre-agneau-pare',
    name: "Carré d'Agneau Paré",
    category: 'Agneau',
    meatType: 'Agneau',
    description:
      'Côtelettes d’agneau manchonnées à la main, d’une tendreté exceptionnelle et prêtes à rôtir ou griller. Tarif indicatif de démonstration.',
    preparationInfo:
      'Enduire d’huile d’olive, thym et poivre noir, saisir puis passer 12 minutes au four à 200°C pour une cuisson rosée.',
    pricePerUnit: 8900,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 22,
    featured: true,
    popularity: 93,
    imagesJson: JSON.stringify([
      '/assets/generated/category_lamb_rack_1796381186715.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'epaule-gigot-mouton-selection',
    name: 'Gigot de Mouton Sélection',
    category: 'Mouton',
    meatType: 'Mouton',
    description:
      'Pièce entière ou découpée sur demande, idéale pour les grands repas familiaux, méchouis et cuissons lentes au four. Tarif indicatif de démonstration.',
    preparationInfo:
      'Piquer d’ail et de romarin, arroser régulièrement de jus de cuisson pendant 1h30 à 180°C.',
    pricePerUnit: 6800,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '1',
    stepWeightKg: '0.5',
    stock: 20,
    featured: false,
    popularity: 86,
    imagesJson: JSON.stringify([
      '/assets/generated/category_lamb_rack_1796381186715.jpg',
      '/assets/generated/artisan_butcher_block_1796381187704.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'cuisses-de-poulet-selection',
    name: 'Cuisses de Poulet Sélection',
    category: 'Volaille',
    meatType: 'Volaille',
    description:
      'Cuisses de poulet fraîches préparées avec soin, idéales pour rôtir, braiser ou mariner. Tarif indicatif basé sur l’offre promotionnelle en boutique.',
    preparationInfo:
      'Cuire 35 à 40 minutes au four à 190°C ou braiser à feu doux avec citron, ail et fines herbes.',
    pricePerUnit: 3500,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '1',
    stepWeightKg: '1',
    stock: 60,
    featured: true,
    popularity: 97,
    imagesJson: JSON.stringify(['/assets/aistudio/alma1_1147d3c3.jpg']),
    isDemo: true,
  },
  {
    slug: 'brochettes-marinees-epices',
    name: 'Brochettes Marinées aux Épices',
    category: 'Viandes marinées',
    meatType: 'Bœuf & Agneau',
    description:
      'Cubes de viande tendre marinés 24h dans notre mélange d’herbes fraîches, huile d’olive et épices torréfiées. Tarif indicatif de démonstration.',
    preparationInfo:
      'Griller 6 à 8 minutes au barbecue ou à la plancha bien chaude en retournant régulièrement.',
    pricePerUnit: 7200,
    unitLabel: 'kg',
    isWeighted: true,
    minWeightKg: '0.5',
    stepWeightKg: '0.5',
    stock: 26,
    featured: true,
    popularity: 92,
    imagesJson: JSON.stringify([
      '/assets/generated/category_marinated_cuts_1796381185965.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'gambas-semi-decortiquees',
    name: 'Gambas Semi-Décortiquées',
    category: 'Autres produits',
    meatType: 'Fruits de mer',
    description:
      'Gambas calibre royal préparées et semi-décortiquées avec soin en barquette scellée Al Madina. Tarif indicatif de démonstration.',
    preparationInfo:
      'Poêler 2 minutes par face avec beurre aillé, persil plat et un filet de citron frais.',
    pricePerUnit: 9500,
    unitLabel: 'barquette',
    isWeighted: false,
    minWeightKg: '1',
    stepWeightKg: '1',
    stock: 24,
    featured: true,
    popularity: 90,
    imagesJson: JSON.stringify([
      '/assets/aistudio/alma4_d1213e99.jpg',
      '/assets/aistudio/alma3_2a31424d.jpg',
    ]),
    isDemo: true,
  },
  {
    slug: 'gambas-decortiquees',
    name: 'Gambas Décortiquées Prêtes à Cuire',
    category: 'Autres produits',
    meatType: 'Fruits de mer',
    description:
      'Barquette de gambas entièrement décortiquées et prêtes pour vos woks, pâtes gastronomiques ou grillades. Tarif indicatif de démonstration.',
    preparationInfo:
      'Saisir vivement 3 minutes à la poêle ou au grill pour conserver une chair ferme et juteuse.',
    pricePerUnit: 10500,
    unitLabel: 'barquette',
    isWeighted: false,
    minWeightKg: '1',
    stepWeightKg: '1',
    stock: 19,
    featured: false,
    popularity: 85,
    imagesJson: JSON.stringify(['/assets/aistudio/alma2_04526729.jpg']),
    isDemo: true,
  },
  {
    slug: 'cordon-bleu-chicken-tenders',
    name: 'Cordon Bleu & Chicken Tenders Maison',
    category: 'Volaille',
    meatType: 'Volaille',
    description:
      'Préparations panées croustillantes façon bouchère, dorées et généreusement garnies pour toute la famille. Tarif indicatif de démonstration.',
    preparationInfo:
      'Dorer à la poêle ou au four à 190°C pendant 12 à 15 minutes jusqu’à obtenir une panure croustillante.',
    pricePerUnit: 4500,
    unitLabel: 'barquette',
    isWeighted: false,
    minWeightKg: '1',
    stepWeightKg: '1',
    stock: 35,
    featured: false,
    popularity: 88,
    imagesJson: JSON.stringify(['/assets/aistudio/alma5_84c25793.jpg']),
    isDemo: true,
  },
  {
    slug: 'crunchy-burger-pimente',
    name: 'Crunchy Burger & Version Pimentée',
    category: 'Viandes marinées',
    meatType: 'Volaille',
    description:
      'Steaks panés croustillants version classique ou relevée aux épices pimentées, prêts à dorer. Tarif indicatif de démonstration.',
    preparationInfo:
      'Cuire 4 à 5 minutes de chaque côté à la poêle ou 15 minutes au four ventilé.',
    pricePerUnit: 4200,
    unitLabel: 'barquette',
    isWeighted: false,
    minWeightKg: '1',
    stepWeightKg: '1',
    stock: 30,
    featured: false,
    popularity: 84,
    imagesJson: JSON.stringify(['/assets/aistudio/alma5_84c25793.jpg']),
    isDemo: true,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [{ value: settingsCount }] = await db
          .select({ value: count() })
          .from(storeSettings);
        if (settingsCount === 0) {
          await db
            .insert(storeSettings)
            .values(DEFAULT_STORE_SETTINGS)
            .onConflictDoNothing();
        }

        const [{ value: productCount }] = await db
          .select({ value: count() })
          .from(products);
        if (productCount === 0) {
          await db
            .insert(products)
            .values(DEMO_PRODUCTS)
            .onConflictDoNothing();
        }
      } catch (err) {
        seedPromise = null;
        throw err;
      }
    })();
  }
  return seedPromise;
}
