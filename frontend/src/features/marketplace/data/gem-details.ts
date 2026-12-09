import type { SellerGemListing } from "@cgx/shared";
import { GEM_LISTINGS, type GemListing } from "@/features/marketplace/data/gem-listings";
import { VERIFIED_DEALERS } from "@/features/dealers/data/dealers";

export interface GemMediaItem {
  id: string;
  kind: "image" | "video";
  label: string;
  caption: string;
  src: string;
  duration?: string;
  lightingTag: string;
}

export interface GemSpecifications {
  species: string;
  variety: string;
  caratWeight: string;
  dimensionsMm: string;
  shapeAndCut: string;
  colorGrade: string;
  clarity: string;
  treatment: string;
  origin: string;
  refractiveIndex: string;
  specificGravity: string;
  labName: string;
  labReportNo: string;
  passportId: string;
  sku: string;
}

export interface GemReviewEntry {
  id: string;
  author: string;
  initials: string;
  location: string;
  rating: number;
  dateLabel: string;
  verifiedPurchase: boolean;
  comment: string;
}

export interface GemQuestionEntry {
  id: string;
  asker: string;
  askedAt: string;
  question: string;
  answer?: string;
  answeredBy?: string;
  answeredAt?: string;
}

export interface GemProductDetail extends GemListing {
  headline: string;
  description: string;
  highlights: string[];
  media: GemMediaItem[];
  specs: GemSpecifications;
  reviews: GemReviewEntry[];
  questions: GemQuestionEntry[];
  liveStreamId: string | null;
  dealerResponseTime: string;
  dealerCompletedTrades: number;
  dealerNgjaLicense: string;
}

function deriveDimensions(weightStr: string, type: string): string {
  const ct = Number.parseFloat(weightStr) || 3.0;
  const base = Math.cbrt(ct) * 5.6;
  const l = (base * 1.18).toFixed(2);
  const w = (base * 0.94).toFixed(2);
  const d = (base * 0.64).toFixed(2);
  if (type.toLowerCase().includes("cat's eye")) {
    return `${l} × ${w} × ${(base * 0.78).toFixed(2)} mm (High Dome Cabochon)`;
  }
  return `${l} × ${w} × ${d} mm`;
}

function deriveCut(type: string): string {
  const lower = type.toLowerCase();
  if (lower.includes("cat's eye") || lower.includes("star") || lower.includes("moonstone")) {
    return "High-Dome Oval Cabochon";
  }
  if (lower.includes("padparadscha")) return "Antique Ceylon Cushion Mixed Cut";
  if (lower.includes("ruby")) return "Oval Mixed Cut (Brilliant Crown)";
  if (lower.includes("alexandrite")) return "Cushion Modified Brilliant";
  if (lower.includes("spinel")) return "Octagonal Step / Emerald Cut";
  return "Ceylon Oval Mixed Cut";
}

function deriveSpecies(type: string): string {
  const lower = type.toLowerCase();
  if (lower.includes("sapphire") || lower.includes("ruby")) return "Natural Corundum";
  if (lower.includes("chrysoberyl") || lower.includes("alexandrite")) return "Natural Chrysoberyl";
  if (lower.includes("spinel")) return "Natural Spinel";
  if (lower.includes("garnet")) return "Natural Garnet";
  if (lower.includes("moonstone")) return "Natural Orthoclase Feldspar";
  if (lower.includes("tourmaline")) return "Natural Tourmaline";
  if (lower.includes("zircon")) return "Natural Zircon";
  if (lower.includes("emerald") || lower.includes("aquamarine") || lower.includes("morganite")) {
    return "Natural Beryl";
  }
  return "Natural Ceylon Gemstone";
}

function deriveOpticalSpecs(type: string): { ri: string; sg: string } {
  const lower = type.toLowerCase();
  if (lower.includes("sapphire") || lower.includes("ruby")) return { ri: "1.762 – 1.770", sg: "4.00" };
  if (lower.includes("chrysoberyl") || lower.includes("alexandrite")) {
    return { ri: "1.746 – 1.755", sg: "3.73" };
  }
  if (lower.includes("spinel")) return { ri: "1.718", sg: "3.60" };
  if (lower.includes("zircon")) return { ri: "1.925 – 1.984", sg: "4.69" };
  return { ri: "1.620 – 1.640", sg: "3.15" };
}

export function getGemDetailById(id: string): GemProductDetail | null {
  const gem = GEM_LISTINGS.find((item) => item.id === id);
  if (!gem) return null;

  const dealer = VERIFIED_DEALERS.find((d) => d.slug === gem.shop.slug);
  const labName = gem.grade.split("·")[1]?.trim() || "GIA";
  const qualityGrade = gem.grade.split("·")[0]?.trim() || "AAA";
  const optical = deriveOpticalSpecs(gem.type);
  const treatmentText = gem.unheated
    ? "100% Natural · Unheated (No Thermal Enhancement)"
    : "Natural · Standard Traditional Heat Only (Disclosed)";

  const secondaryPhoto =
    gem.type.toLowerCase().includes("blue")
      ? "/images/hero/ceylon-sapphire-hero.jpg"
      : gem.type.toLowerCase().includes("padparadscha") || gem.type.toLowerCase().includes("pink")
        ? "/images/hero/ceylon-high-jewelry.jpg"
        : "/images/hero/ceylon-gemstones-trove.jpg";

  const media: GemMediaItem[] = [
    {
      id: `${gem.id}-studio`,
      kind: "image",
      label: "Macro Studio",
      caption: `${gem.name} (${gem.weight}) — Direct 5500K Daylight Studio Macro`,
      src: gem.image,
      lightingTag: "5500K Studio",
    },
    {
      id: `${gem.id}-video`,
      kind: "video",
      label: "360° Video",
      caption: `Full 360° turntable & daylight hand inspection reel of ${gem.name}`,
      src: gem.image,
      duration: "0:28 HD",
      lightingTag: "360° Daylight Video",
    },
    {
      id: `${gem.id}-loupe`,
      kind: "image",
      label: "Brilliance & Setting",
      caption: `Facet brilliance, pavilion depth & luxury mounting perspective`,
      src: secondaryPhoto,
      lightingTag: "Natural Daylight",
    },
    {
      id: `${gem.id}-provenance`,
      kind: "image",
      label: `${gem.origin} Origin`,
      caption: `Ethically sourced from artisanal alluvial gem gravels in ${gem.origin}, Sri Lanka`,
      src: "/images/hero/ratnapura-gem-washing.jpg",
      lightingTag: "Mine Provenance",
    },
    {
      id: `${gem.id}-heritage`,
      kind: "image",
      label: "CGX Vault & Lab",
      caption: `Sealed with ${labName} certification & Digital Gem Passport ${gem.passport}`,
      src: "/images/heritage/chronicle-04-royal-sapphire.jpg",
      lightingTag: `${labName} Certified`,
    },
  ];

  const labReportNo = `${labName}-${gem.passport.replace("CGX-LK-", "26")}-SL`;

  const specs: GemSpecifications = {
    species: deriveSpecies(gem.type),
    variety: gem.type,
    caratWeight: gem.weight,
    dimensionsMm: deriveDimensions(gem.weight, gem.type),
    shapeAndCut: deriveCut(gem.type),
    colorGrade: `${qualityGrade} Collector Saturation`,
    clarity: gem.type.toLowerCase().includes("cat's eye")
      ? "Translucent Milk-and-Honey Chatoyancy"
      : "Eye-Clean (VVS / Loupe Clean)",
    treatment: treatmentText,
    origin: `${gem.origin}, Sri Lanka (Ceylon)`,
    refractiveIndex: optical.ri,
    specificGravity: optical.sg,
    labName,
    labReportNo,
    passportId: gem.passport,
    sku: `LOT-${gem.passport.slice(-4)}`,
  };

  const headline = `${gem.unheated ? "Unheated " : ""}${gem.origin} Origin · ${gem.weight} · ${labName} Certified`;

  const description = `This exceptional ${gem.weight} natural ${gem.type} hails directly from the historic gem-bearing gravels of ${gem.origin}, Sri Lanka. Carefully cut by master Sri Lankan lapidaries into a ${specs.shapeAndCut.toLowerCase()}, the stone displays remarkable scintillation, balanced proportions, and vivid ${qualityGrade} color intensity under both natural daylight and warm indoor lighting. Independently tested by ${labName} (${labReportNo}) and registered on the Ceylon Gem Exchange with Digital Gem Passport ${gem.passport}, this investment-grade gemstone is held in ${gem.shop.name}'s verified physical vault and qualifies for 100% CGX Escrow Protection and insured international courier dispatch via Brinks or Malca-Amit.`;

  const highlights = [
    `${gem.unheated ? "100% Unheated & Untreated" : "Fully Disclosed Natural Treatment"} — verified by ${labName} (${labReportNo})`,
    `Authentic ${gem.origin}, Sri Lanka provenance with QR-linked CGX Digital Passport (${gem.passport})`,
    `Precision ${specs.shapeAndCut} (${specs.dimensionsMm}) maximizing brilliance and face-up spread`,
    `Eligible for 7-Day Independent Lab Re-Verification Guarantee under CGX Escrow Hold`,
    `Dispatched with official NGJA Sri Lanka Export Invoice & 100% insured door-to-door courier`,
  ];

  const reviews: GemReviewEntry[] = [
    {
      id: `${gem.id}-rev-1`,
      author: "Elena Vance",
      initials: "EV",
      location: "Zurich, Switzerland",
      rating: 5,
      dateLabel: "4 days ago",
      verifiedPurchase: true,
      comment: `Inspected ${gem.shop.name}'s ${gem.type} collection in daylight video before finalizing escrow. The color accuracy, cut symmetry, and ${labName} paperwork matched 100% upon arrival in Zurich.`,
    },
    {
      id: `${gem.id}-rev-2`,
      author: "Kenji Takahashi",
      initials: "KT",
      location: "Tokyo, Japan",
      rating: 5,
      dateLabel: "2 weeks ago",
      verifiedPurchase: true,
      comment: `Fast NGJA export documentation and ultra-secure Malca-Amit packaging. Zero surprises — the stone has incredible life under natural light.`,
    },
    {
      id: `${gem.id}-rev-3`,
      author: "Dr. Arjuna De Silva",
      initials: "AD",
      location: "Colombo, Sri Lanka",
      rating: 5,
      dateLabel: "3 weeks ago",
      verifiedPurchase: true,
      comment: `Very transparent dealer. Verified the physical stone and passport ID directly before settlement. Highly recommended for collector-grade Ceylon stones.`,
    },
  ];

  const questions: GemQuestionEntry[] = [
    {
      id: `${gem.id}-qa-1`,
      asker: "Marcus L. (London)",
      askedAt: "2 days ago",
      question: `Is the original hardcopy ${labName} lab certificate shipped together with the gemstone?`,
      answer: `Yes! The original physical ${labName} certificate (${labReportNo}), official NGJA export invoice, and tamper-evident CGX Digital Passport seal are included inside the insured parcel.`,
      answeredBy: gem.shop.name,
      answeredAt: "2 days ago",
    },
    {
      id: `${gem.id}-qa-2`,
      asker: "Sophia W. (Singapore)",
      askedAt: "5 days ago",
      question: "Can I request a live daylight hand-video next to a millimeter gauge before placing a trade offer?",
      answer: `Absolutely — once signed in, send us a Direct Offer or click Message Dealer and our gemologist will share a live daylight video from our ${gem.origin} desk within ${dealer?.responseTime ?? "15 mins"}.`,
      answeredBy: gem.shop.name,
      answeredAt: "5 days ago",
    },
  ];

  return {
    ...gem,
    headline,
    description,
    highlights,
    media,
    specs,
    reviews,
    questions,
    liveStreamId: dealer?.liveStreamId ?? null,
    dealerResponseTime: dealer?.responseTime ?? "Under 15 mins",
    dealerCompletedTrades: dealer?.completedTrades ?? 120,
    dealerNgjaLicense: dealer?.ngjaLicense ?? "NGJA-EXP-7804",
  };
}

export function getRelatedGems(currentId: string, type: string, limit = 4): GemListing[] {
  const sameType = GEM_LISTINGS.filter((g) => g.id !== currentId && g.type === type);
  const others = GEM_LISTINGS.filter((g) => g.id !== currentId && g.type !== type);
  return [...sameType, ...others].slice(0, limit);
}

export function buildGemDetailFromSellerListing(item: SellerGemListing): GemProductDetail {
  const optical = deriveOpticalSpecs(item.type);
  const treatmentText = item.unheated
    ? "100% Natural · Unheated (No Thermal Enhancement)"
    : "Natural · Standard Traditional Heat Only (Disclosed)";

  const media: GemMediaItem[] = [
    {
      id: `${item.id}-main`,
      kind: "image",
      label: "Seller Studio",
      caption: `${item.name} (${item.weight}) — Direct listing by ${item.dealerName}`,
      src: item.image,
      lightingTag: "Verified Upload",
    },
    {
      id: `${item.id}-video`,
      kind: "video",
      label: "360° Video",
      caption: `Interactive 360° daylight inspection preview for ${item.name}`,
      src: item.image,
      duration: "0:28 HD",
      lightingTag: "360° Daylight Video",
    },
    {
      id: `${item.id}-origin`,
      kind: "image",
      label: `${item.origin} Origin`,
      caption: `Ethically sourced from ${item.origin}, Sri Lanka`,
      src: "/images/hero/ratnapura-gem-washing.jpg",
      lightingTag: "Mine Provenance",
    },
    {
      id: `${item.id}-vault`,
      kind: "image",
      label: "CGX Passport",
      caption: `Registered under CGX Digital Gem Passport ${item.passport}`,
      src: "/images/heritage/chronicle-04-royal-sapphire.jpg",
      lightingTag: `${item.labName} Certified`,
    },
  ];

  const labReportNo = `${item.labName}-${item.passport.replace("CGX-LK-", "26")}-SL`;

  return {
    id: item.id,
    name: item.name,
    weight: item.weight,
    priceUsd: item.priceUsd,
    origin: item.origin,
    type: item.type,
    grade: item.grade,
    passport: item.passport,
    image: item.image,
    bids: item.bids,
    unheated: item.unheated,
    certified: true,
    shop: {
      slug: item.dealerSlug,
      name: item.dealerName,
      initials: item.dealerInitials,
      avatarBg: "from-[#087A60] to-[#071B38]",
      rating: 5.0,
      reviewCount: 12,
      verified: true,
    },
    headline: `${item.unheated ? "Unheated " : ""}${item.origin} Origin · ${item.weight} · ${item.labName} Certified`,
    description: item.description,
    highlights: [
      `${treatmentText} — certified by ${item.labName} (${labReportNo})`,
      `Directly listed from ${item.dealerName}'s live CGX Seller Studio vault`,
      `Precision ${item.shapeAndCut} (${item.dimensionsMm})`,
      `Protected by CGX Escrow Hold & 7-Day Independent Lab Re-Verification Guarantee`,
    ],
    media,
    specs: {
      species: deriveSpecies(item.type),
      variety: item.type,
      caratWeight: item.weight,
      dimensionsMm: item.dimensionsMm || deriveDimensions(item.weight, item.type),
      shapeAndCut: item.shapeAndCut || deriveCut(item.type),
      colorGrade: `${item.grade} Collector Grade`,
      clarity: item.clarity || "Eye-Clean (VVS)",
      treatment: treatmentText,
      origin: `${item.origin}, Sri Lanka (Ceylon)`,
      refractiveIndex: optical.ri,
      specificGravity: optical.sg,
      labName: item.labName,
      labReportNo,
      passportId: item.passport,
      sku: item.sku,
    },
    reviews: [],
    questions: [
      {
        id: `${item.id}-qa-init`,
        asker: "CGX Verification Desk",
        askedAt: "Listed Today",
        question: "Does this stone include CGX Escrow & Digital Gem Passport protection?",
        answer: `Yes! ${item.passport} is registered on CGX and qualifies for full Escrow protection and insured delivery.`,
        answeredBy: item.dealerName,
        answeredAt: "Listed Today",
      },
    ],
    liveStreamId: null,
    dealerResponseTime: "Under 15 mins",
    dealerCompletedTrades: 15,
    dealerNgjaLicense: "NGJA-VERIFIED",
  };
}
