export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  services: [string, string];
  coverImage: string;
  role: string;
  client: string;
  projectType: string;
  overview: string;
  projectUrl?: string;
  gallery: string[];
  sortOrder?: number;
}

export const SERVICES = [
  "Frontend Engineering",
  "Full-Stack Web",
  "E-Commerce",
  "UI Motion",
  "Design Systems",
] as const;

export type ServiceFilter = (typeof SERVICES)[number] | "All";

const SHARED_GALLERY = [
  "/images/gallery-1.jpg",
  "/images/gallery-2.jpg",
  "/images/gallery-3.jpg",
  "/images/gallery-4.jpg",
  "/images/gallery-5.jpg",
  "/images/gallery-6.jpg",
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "ostro-coffee",
    slug: "ostro-coffee",
    title: "Ostro Coffee",
    services: ["Frontend Engineering", "E-Commerce"],
    coverImage: "/images/ostro-coffee.webp",
    role: "Web Developer",
    client: "Ostro Coffee Co.",
    projectType: "Headless storefront",
    overview:
      "Ostro is a seafront coffee roaster moving beyond local counter orders into nationwide subscriptions. I engineered a headless storefront with instant roast filtering, recurring bundle checkout, and fluid page transitions built for mobile speed.",
    gallery: SHARED_GALLERY,
  },
  {
    id: "ovenbird-bakery",
    slug: "ovenbird-bakery",
    title: "Ovenbird Bakery",
    services: ["Frontend Engineering", "UI Motion"],
    coverImage: "/images/ovenbird-bakery.webp",
    role: "Web Developer",
    client: "Ovenbird Bakery",
    projectType: "Pre-order web app",
    overview:
      "Ovenbird is a neighborhood patisserie whose morning lines outgrew paper order slips. I built a real-time daily menu and pickup-slot web app with live inventory sync and tactile scroll micro-interactions.",
    gallery: SHARED_GALLERY,
  },
  {
    id: "contrada",
    slug: "contrada",
    title: "Contrada",
    services: ["Full-Stack Web", "UI Motion"],
    coverImage: "/images/contrada.webp",
    role: "Web Developer",
    client: "Contrada Vini",
    projectType: "Editorial campaign site",
    overview:
      "Contrada is a family sparkling wine label bringing decades of cellar archives online. The web experience pairs smooth scroll choreography with a custom cellar-allocation portal for hospitality partners.",
    gallery: SHARED_GALLERY,
  },
  {
    id: "solene",
    slug: "solene",
    title: "Solene",
    services: ["Full-Stack Web", "Design Systems"],
    coverImage: "/images/solene.webp",
    role: "Web Developer",
    client: "Solene Beauty",
    projectType: "DTC web platform",
    overview:
      "Solene spent a decade as a salon-only label before launching direct-to-consumer. I architected a modular component library and responsive storefront engineered for sub-second navigation and guided shade matching.",
    gallery: SHARED_GALLERY,
  },
  {
    id: "plump-soda",
    slug: "plump-soda",
    title: "Plump Soda",
    services: ["UI Motion", "E-Commerce"],
    coverImage: "/images/plump-soda.webp",
    role: "Web Developer",
    client: "Plump Beverage Co.",
    projectType: "Product launch site",
    overview:
      "Plump is a bold mango soda entering a crowded beverage market. I developed an interactive launch site with playful 3D flavor switching, store-locator mapping, and high-conversion cart flows.",
    gallery: SHARED_GALLERY,
  },
  {
    id: "dusk-chocolate",
    slug: "dusk-chocolate",
    title: "Dusk Chocolate",
    services: ["Frontend Engineering", "Design Systems"],
    coverImage: "/images/dusk-chocolate.webp",
    role: "Web Developer",
    client: "Dusk Chocolate Makers",
    projectType: "Subscription web app",
    overview:
      "Dusk crafts small-batch chocolate designed as an evening ritual rather than an impulse gift. I built their custom tasting-box configurator and accessible design system from prototype to production.",
    gallery: SHARED_GALLERY,
  },
];

export const HERO_RING_IMAGES = [
  { src: "/images/ostro-coffee.webp", alt: "Ostro Coffee" },
  { src: "/images/ovenbird-bakery.webp", alt: "Ovenbird Bakery" },
  { src: "/images/solene.webp", alt: "Solene" },
  { src: "/images/plump-soda.webp", alt: "Plump Soda" },
  { src: "/images/dusk-chocolate.webp", alt: "Dusk Chocolate" },
  { src: "/images/contrada.webp", alt: "Contrada" },
  { src: "/images/hero-ring-extra.webp", alt: "Web Development Showcase" },
];

export const PRELOADER_IMAGES = [
  "/images/ostro-coffee.webp",
  "/images/ovenbird-bakery.webp",
  "/images/solene.webp",
  "/images/contrada.webp",
  "/images/dusk-chocolate.webp",
  "/images/plump-soda.webp",
];
