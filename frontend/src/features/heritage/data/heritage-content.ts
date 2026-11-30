export interface HeritageMetric {
  value: string;
  label: string;
  sublabel: string;
}

export interface ChronicleMilestone {
  era: string;
  title: string;
  sinhalaTitle: string;
  subtitle: string;
  description: string;
  artifactNote: string;
  image: string;
}

export interface HeritageGemRegion {
  id: string;
  districtId: string;
  name: string;
  sinhala: string;
  title: string;
  pinX: number;
  pinY: number;
  accentColor: string;
  signatureGems: string[];
  geology: string;
  story: string;
  highlightFact: string;
  image: string;
  marketplaceQuery: string;
}

export interface CraftStage {
  step: string;
  title: string;
  sinhala: string;
  subtitle: string;
  description: string;
  image: string;
  badge: string;
}

export interface CrownGemEntry {
  name: string;
  sinhala: string;
  etymology: string;
  origin: string;
  opticalSignature: string;
  description: string;
  image: string;
  query: string;
}

export interface EthicalPillar {
  code: string;
  title: string;
  sinhala: string;
  description: string;
}

export const HERITAGE_METRICS: HeritageMetric[] = [
  {
    value: "2,500+",
    label: "Years of Recorded Trade",
    sublabel: "Chronicled from the Mahavamsa to Marco Polo",
  },
  {
    value: "70+",
    label: "Natural Gem Varieties",
    sublabel: "Highest gemstone density per sq. km on Earth",
  },
  {
    value: "100%",
    label: "Artisanal Eco-Mining",
    sublabel: "Hand-dug shafts with mandatory land restoration",
  },
  {
    value: "NGJA",
    label: "Regulated Sovereign Origin",
    sublabel: "Licensed mining, assaying & legal global export",
  },
];

export const ROYAL_CHRONICLE: ChronicleMilestone[] = [
  {
    era: "6th Century BCE",
    title: "Ratnadipa — The Island of Gems",
    sinhalaTitle: "රත්නදීපය — ශ්‍රී ලංකාවේ පුරාණ මැණික් උරුමය",
    subtitle: "Ancient Chronicles & Maritime Silk Road",
    description:
      "Ancient Sanskrit and Pali texts named Sri Lanka 'Ratnadipa' (Island of Gems). Greek geographer Ptolemy and Roman historian Pliny the Elder recorded Ceylon's luminous sapphires and rubies sailing from the ancient ports of Mantai and Galle to Alexandria, Rome, and Persia.",
    artifactNote: "Referenced in Mahavamsa & Periplus of the Erythraean Sea",
    image: "/images/heritage/chronicle-01-ratnadipa.jpg",
  },
  {
    era: "1292 CE",
    title: "Marco Polo & the Kingdom of Serendib",
    sinhalaTitle: "මාර්කෝ පෝලෝ සහ සෙරන්ඩිබ් රාජධානිය",
    subtitle: "World's Finest Corundum Acclaimed in Europe",
    description:
      "Returning from the East, Venetian explorer Marco Polo wrote that Ceylon produced 'the finest sapphires, topazes, amethysts, and rubies in the whole world.' Arab mariners called the island 'Serendib,' inspiring the legendary Valley of Diamonds in Sindbad the Sailor.",
    artifactNote: "The Travels of Marco Polo · Book III",
    image: "/images/heritage/chronicle-02-serendib.jpg",
  },
  {
    era: "1899 – 1937",
    title: "Museum Icons: Star of India & Blue Belle of Asia",
    sinhalaTitle: "ලෝක ප්‍රසිද්ධ කෞතුකාගාර මැණික්",
    subtitle: "Monumental Ceylon Sapphires Enter History",
    description:
      "Ratnapura's alluvial gravels yielded the 563.35-carat Star of India (housed at the American Museum of Natural History), the 423-carat Logan Sapphire at the Smithsonian, and the 392.52-carat Blue Belle of Asia — later setting a world auction record of $17.3 million at Christie's Geneva.",
    artifactNote: "Smithsonian · AMNH · Christie's Geneva Record",
    image: "/images/heritage/chronicle-03-museum-icons.jpg",
  },
  {
    era: "1981 – Present",
    title: "The Royal Ceylon Blue Engagement Sapphire",
    sinhalaTitle: "රාජකීය සෙයිලෝන් නිල් මැණික",
    subtitle: "Global Symbol of Unheated Cornflower Prestige",
    description:
      "A vivid 12-carat oval Ceylon Blue Sapphire encircled by fourteen solitaire diamonds became the most recognized engagement jewel in modern history — worn by Diana, Princess of Wales, and today by Catherine, Princess of Wales, forever defining 'Ceylon Blue' as the benchmark of royalty.",
    artifactNote: "12.00 ct Oval Ceylon Sapphire · British Royal Collection",
    image: "/images/heritage/chronicle-04-royal-sapphire.jpg",
  },
  {
    era: "1993 – Present",
    title: "NGJA Governance & Ethical Artisanal Standards",
    sinhalaTitle: "ජාතික මැණික් හා ස්වර්ණාභරණ අධිකාරියේ නියාමනය",
    subtitle: "Protecting Miners, Rivers, and Buyer Trust",
    description:
      "Under Sri Lanka's National Gem & Jewellery Authority (NGJA), industrial strip-mining is prohibited in traditional gem fields. Hand-dug timber shafts, river-washed cane baskets, and compulsory post-mining land restoration keep Ceylon gems among the most ethically sourced colored stones on Earth.",
    artifactNote: "Act No. 50 of 1993 · Mandatory Reclamation Compliance",
    image: "/images/heritage/chronicle-05-ngja-ethical.jpg",
  },
  {
    era: "2026 & Beyond",
    title: "CGX — Digital Provenance & Live Global Exchange",
    sinhalaTitle: "CGX ඩිජිටල් මැණික් හුවමාරු යුගය",
    subtitle: "Mine-to-Vault Transparency for Global Collectors",
    description:
      "Ceylon Gem Exchange bridges Sri Lanka's generational gem families in Ratnapura, Beruwala, and Elahera directly with international collectors and jewelers — pairing real-time live video showrooms, GIA/GRS/Gübelin lab reports, and tamper-evident CGX Digital Gem Passports.",
    artifactNote: "Direct Verified Trading · 16 Global Currencies",
    image: "/images/heritage/chronicle-06-cgx-digital.jpg",
  },
];

export const HERITAGE_GEM_REGIONS: HeritageGemRegion[] = [
  {
    id: "ratnapura",
    districtId: "ratnapura",
    name: "Ratnapura",
    sinhala: "රත්නපුර",
    title: "The City of Gems · World Capital of Ceylon Blue & Padparadscha",
    pinX: 178,
    pinY: 652,
    accentColor: "#2878DB",
    signatureGems: ["Cornflower Blue Sapphire", "Lotus Padparadscha", "Yellow & Pink Sapphire", "Star Sapphire"],
    geology:
      "Deep Pleistocene alluvial gem-bearing gravel layers ('Illam') deposited across the Kalu Ganga river basin over millions of years of metamorphic highland erosion.",
    story:
      "Literally translating to 'City of Gems' in Sinhala, Ratnapura has supplied royal treasuries for over two millennia. Its unheated cornflower-velvet sapphires and rare lotus-sunset Padparadschas remain unmatched in optical brightness and crystal purity.",
    highlightFact: "Produces the world's benchmark Unheated Cornflower Blue & Padparadscha Sapphires",
    image: "/images/gemstones/royal-blue-sapphire.jpg",
    marketplaceQuery: "Ratnapura",
  },
  {
    id: "elahera",
    districtId: "matale",
    name: "Elahera",
    sinhala: "ඇලහැර",
    title: "Highland Corundum Belt · Vivid Rubies & Electric Spinels",
    pinX: 230,
    pinY: 428,
    accentColor: "#EA3943",
    signatureGems: ["Ceylon Crimson Ruby", "Cobalt & Vivid Pink Spinel", "Star Ruby", "Deep Royal Sapphire"],
    geology:
      "Shallow eluvial and residual gem gravels along the Amban Ganga watershed in Sri Lanka's Highland Complex, rich in chromium-bearing marble bands.",
    story:
      "Celebrated since ancient Kandyan kingdoms, Elahera sits northeast of Matale and is famed for vibrant crimson-red rubies, fine pink-red spinels, and intensely saturated sapphires with crystal-clear daylight fluorescence.",
    highlightFact: "Renowned for bright, high-clarity rubies and rare natural spinels",
    image: "/images/gemstones/ceylon-ruby.jpg",
    marketplaceQuery: "Elahera",
  },
  {
    id: "balangoda",
    districtId: "ratnapura",
    name: "Balangoda",
    sinhala: "බලන්ගොඩ",
    title: "Southern Highland Rim · Honey-Milk Cat's Eye Sanctuary",
    pinX: 214,
    pinY: 626,
    accentColor: "#D4AF37",
    signatureGems: ["Chrysoberyl Cat's Eye", "Golden Chrysoberyl", "Padparadscha", "Tourmaline"],
    geology:
      "Pegmatite-derived high-altitude alluvial deposits bordering Sabaragamuwa and Uva escarpments, uniquely enriched with beryllium minerals.",
    story:
      "Balangoda's finest Chrysoberyl Cat's Eyes display the coveted 'Milk and Honey' optical effect — a razor-sharp silver chatoyant band dividing translucent golden honey from soft milky luster under a single beam of light.",
    highlightFact: "Global gold standard for 'Milk & Honey' Chrysoberyl Cat's Eye",
    image: "/images/gemstones/cats-eye.jpg",
    marketplaceQuery: "Balangoda",
  },
  {
    id: "okkampitiya",
    districtId: "moneragala",
    name: "Okkampitiya",
    sinhala: "ඔක්කම්පිටිය",
    title: "Eastern Gem Valley · Rare Color-Change Alexandrite & Hessonite",
    pinX: 318,
    pinY: 604,
    accentColor: "#16C784",
    signatureGems: ["Color-Change Alexandrite", "Blue & Teal Sapphire", "Cinnamon Hessonite", "Zircon"],
    geology:
      "Rich alluvial valleys nourished by the Kumbukkan Oya river in Moneragala District, yielding large, clean beryllium-chromium crystals.",
    story:
      "Collectors around the world prize Okkampitiya Alexandrites for their dramatic dual personality — shifting from lush forest teal-green in daylight to regal amethyst-violet under warm incandescent candlelight.",
    highlightFact: "One of Earth's premier sources for clean, large-carat natural Alexandrite",
    image: "/images/gemstones/ceylon-alexandrite.jpg",
    marketplaceQuery: "Okkampitiya",
  },
  {
    id: "meetiyagoda",
    districtId: "galle",
    name: "Meetiyagoda",
    sinhala: "මීටියාගොඩ",
    title: "Coastal Moonstone Vein · Electric Blue Adularescence",
    pinX: 118,
    pinY: 736,
    accentColor: "#93C5FD",
    signatureGems: ["Royal Blue Moonstone", "Rainbow Moonstone", "White Adularia"],
    geology:
      "A singular kaolinized pegmatite vein near the southern coast of Galle — the world's most celebrated primary deposit of blue-sheen orthoclase feldspar.",
    story:
      "Located minutes from Sri Lanka's southern coastline, Meetiyagoda's historic moonstone mines yield translucent gemstones glowing with an ethereal floating blue moonlight shimmer revered in Art Nouveau and contemporary high jewelry.",
    highlightFact: "World's most historic primary deposit for Royal Blue Moonstone",
    image: "/images/hero/ceylon-gemstones-trove.jpg",
    marketplaceQuery: "Moonstone",
  },
  {
    id: "beruwala",
    districtId: "kalutara",
    name: "Beruwala (China Fort)",
    sinhala: "බේරුවල · චීන කොටුව",
    title: "International Lapidary & Trading Bourse · Gateway to the World",
    pinX: 108,
    pinY: 658,
    accentColor: "#E8CC6E",
    signatureGems: ["Precision Faceted Sapphires", "Calibrated Suites", "Investment Collector Lots"],
    geology:
      "Historic maritime trading settlement along Sri Lanka's southwest coast, home to multi-generational gem cutters, evaluators, and global export houses.",
    story:
      "Known across Bangkok, Geneva, and Hong Kong as 'China Fort,' Beruwala is the beating heart of Sri Lanka's precision cutting and international wholesale bourse — where rough stones from every inland pit are transformed into museum-caliber masterpieces.",
    highlightFact: "Sri Lanka's premier hub for master gem cutting & global wholesale trade",
    image: "/images/hero/ceylon-high-jewelry.jpg",
    marketplaceQuery: "Sapphire",
  },
];

export const CRAFT_STAGES: CraftStage[] = [
  {
    step: "01",
    title: "Eco-Friendly Traditional Pit Mining",
    sinhala: "පාරම්පරික පතල් කැණීම",
    subtitle: "Hand-Dug Timber Shafts · Zero Strip Mining",
    description:
      "Unlike industrial open-cast mining that scars entire landscapes, Sri Lankan miners carefully sink narrow vertical shafts reinforced with local rubber and areca timber to reach the deep gem-bearing gravel layer ('Illam'). Once mined, every pit is refilled and restored to lush paddy fields or rubber plantations.",
    image: "/images/heritage/ratnapura-heritage.jpg",
    badge: "Zero Heavy Machinery",
  },
  {
    step: "02",
    title: "River-Washed Cane Basket Sorting",
    sinhala: "වට්ටියෙන් මැණික් ගැරීම (නම්බුව)",
    subtitle: "Pure Flowing Water · Zero Toxic Chemicals",
    description:
      "Excavated Illam gravel is carried to clear water pools and rhythmically swirled in hand-woven conical cane baskets ('Wattiya'). Because precious corundum and chrysoberyl have higher specific gravity than common sand, nature's heavy treasures settle cleanly at the base ('Nambuwa') without mercury or harsh acids.",
    image: "/images/hero/ratnapura-gem-washing.jpg",
    badge: "100% Chemical-Free",
  },
  {
    step: "03",
    title: "Master Lapidary Faceting & Polish",
    sinhala: "ශ්‍රී ලාංකික මැණික් කැපීමේ කලාව",
    subtitle: "Generational Eye for Color & Brilliance",
    description:
      "Every rough crystal is examined under natural daylight by master Sri Lankan cutters in Ratnapura and Beruwala. Facet angles are tailored individually to each stone's pleochroism and silk inclusions — unlocking vivid internal fire while preserving natural weight and authentic Ceylon proportions.",
    image: "/images/hero/ceylon-gemstones-trove.jpg",
    badge: "Bespoke Hand-Cutting",
  },
  {
    step: "04",
    title: "Independent Lab Assay & CGX Passport",
    sinhala: "රසායනාගාර සහතිකය සහ ඩිජිටල් පාස්පෝට්",
    subtitle: "GIA · GRS · Gübelin · NGJA Traceability",
    description:
      "Before entering the CGX Vault or Live Dealer Showroom, investment stones undergo gemological testing for natural origin and heat-treatment disclosure. Each verified stone receives a tamper-evident CGX Digital Gem Passport linking origin, lab certificate, and high-resolution macro inspection for insured worldwide delivery.",
    image: "/images/hero/ceylon-high-jewelry.jpg",
    badge: "Verified Mine-to-Vault",
  },
];

export const CROWN_FIVE_GEMS: CrownGemEntry[] = [
  {
    name: "Ceylon Royal Blue Sapphire",
    sinhala: "සෙයිලෝන් නිල් මැණික",
    etymology: "Corundum · Al₂O₃ with Iron & Titanium",
    origin: "Ratnapura & Elahera",
    opticalSignature: "Velvety Cornflower to Royal Blue with luminous open brilliance",
    description:
      "Celebrated worldwide for staying bright and vibrant even in dim evening light — unlike overly dark sapphires from other continents.",
    image: "/images/gemstones/royal-blue-sapphire.jpg",
    query: "Blue Sapphire",
  },
  {
    name: "Lotus Padparadscha Sapphire",
    sinhala: "පද්මරාග (Padma Raga)",
    etymology: "Derived from Sinhala 'Padma Raga' — Lotus Blossom Color",
    origin: "Ratnapura Valley",
    opticalSignature: "Delicate marriage of sunrise pink and tropical lotus orange",
    description:
      "The rarest of all sapphires. Authentic Ceylon Padparadscha is prized by Swiss and Japanese connoisseurs for its ethereal sunset pastel balance.",
    image: "/images/gemstones/padparadscha-sapphire.jpg",
    query: "Padparadscha",
  },
  {
    name: "Elahera Crimson Ruby",
    sinhala: "රතු මැණික (රත)",
    etymology: "Chromium-rich Natural Corundum",
    origin: "Elahera & Ratnapura",
    opticalSignature: "Electric raspberry-crimson glow with natural UV fluorescence",
    description:
      "Ceylon rubies are treasured for their bright, open crystal clarity and lively pinkish-red fire that gleams vividly under natural sunlight.",
    image: "/images/gemstones/ceylon-ruby.jpg",
    query: "Ruby",
  },
  {
    name: "Balangoda Honey Cat's Eye",
    sinhala: "වෛරෝඩි මැණික",
    etymology: "Chatoyant Chrysoberyl · BeAl₂O₄",
    origin: "Balangoda & Rakwana",
    opticalSignature: "Crisp silver slit across golden 'Milk & Honey' body tone",
    description:
      "Fine rutile silk needles aligned naturally inside the crystal create a moving luminous eye that opens and closes as the cabochon tilts.",
    image: "/images/gemstones/cats-eye.jpg",
    query: "Cat's Eye",
  },
  {
    name: "Okkampitiya Alexandrite",
    sinhala: "පසිංගල් / ඇලෙක්සැන්ඩ්‍රයිට්",
    etymology: "Color-Change Chrysoberyl · 'Emerald by Day, Ruby by Night'",
    origin: "Okkampitiya & Ratnapura",
    opticalSignature: "Dramatic daylight forest-teal to incandescent royal-violet shift",
    description:
      "Among the rarest collector gemstones on Earth — Ceylon specimens are coveted for their clean crystal size and unmistakable spectral color shift.",
    image: "/images/gemstones/ceylon-alexandrite.jpg",
    query: "Alexandrite",
  },
];

export const ETHICAL_PILLARS: EthicalPillar[] = [
  {
    code: "01",
    title: "The 'Hawal' Fair-Share Tradition",
    sinhala: "හවුල් බෙදාගැනීමේ සාධාරණ ක්‍රමය",
    description:
      "For generations, Sri Lankan gem mining has operated on a cooperative profit-sharing model ('Hawal'): landowners, financiers, pump operators, and the miners themselves all share directly in the proceeds whenever a fine gem is unearthed.",
  },
  {
    code: "02",
    title: "Mandatory Land Reclamation",
    sinhala: "පරිසර ප්‍රතිසංස්කරණ වගකීම",
    description:
      "Under NGJA licensing regulations, small-scale shafts must be backfilled with original topsoil once the Illam gravel is harvested — returning gem fields safely back to rice cultivation and rural ecosystems.",
  },
  {
    code: "03",
    title: "100% Conflict-Free & Sovereign Regulated",
    sinhala: "නීත්‍යානුකූල හා සාමකාමී මූලාශ්‍රය",
    description:
      "Every stone exported via CGX follows Sri Lanka's transparent National Gem & Jewellery Authority valuation, customs assay, and legal export channel — offering full peace of mind for international luxury houses.",
  },
  {
    code: "04",
    title: "Strict Treatment Disclosure",
    sinhala: "අවංක තත්ත්ව හෙළිදරව් කිරීම",
    description:
      "CGX enforces uncompromising honesty between Unheated (Natural) and Heated gemstones, backed by internationally recognized laboratories (GIA, GRS, Gübelin, SSEF, NGJA) and verifiable QR Gem Passports.",
  },
];
