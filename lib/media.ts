export const HOME_HERO = "/media/hero-lawn.jpg";

const LEGACY_HOME_HEROES = new Set([
  "/media/hero-day.jpg",
  "/media/hero-garden.jpg",
  "/media/hero-home.jpg",
  "/media/hero.jpg",
]);

export function homepageHeroUrl(url?: string | null) {
  const value = (url || "").trim();
  if (!value || LEGACY_HOME_HEROES.has(value)) return HOME_HERO;
  return value;
}

export const MEDIA = {
  hero: "/media/hero-day.jpg",
  residentialPlots: "/media/residential-plots.jpg",
  commercialPlots: "/media/commercial-cybercity.jpg",
  flats: "/media/flats.jpg",
  industrialPlots: "/media/industrial-factory.jpg",
  agriculturalLand: "/media/agricultural-land.jpg",
  yeida: "/media/yeida.jpg",
  dholera: "/media/dholera.jpg",
  sell: "/media/sell.jpg",
  contact: "/media/contact.jpg",
} as const;

export const CATEGORY_MEDIA: Record<string, string> = {
  "residential-plots": MEDIA.sell,
  "commercial-plots": MEDIA.commercialPlots,
  flats: MEDIA.flats,
  "industrial-plots": MEDIA.industrialPlots,
  "agricultural-land": MEDIA.agriculturalLand,
};

export function blogCoverUrl(url?: string | null) {
  return url || MEDIA.yeida;
}

export function projectCoverUrl(project: {
  cover_image_url?: string | null;
  project_images?: { url: string }[] | null;
}) {
  return project.cover_image_url || project.project_images?.[0]?.url || MEDIA.hero;
}

export const PHOTO_CREDITS = [
  {
    file: "hero-day.jpg",
    title: "City of Greater Noida",
    author: "Him2586",
    license: "CC BY-SA 3.0",
    href: "https://commons.wikimedia.org/wiki/File:City_of_Greater_Noida.jpg",
  },
  {
    file: "residential-plots.jpg",
    title: "Sprawling suburb of Noida",
    author: "McKay Savage",
    license: "CC BY 2.0",
    href: "https://commons.wikimedia.org/wiki/File:India_-_Delhi_-_046_-_Sprawling_suburb_of_Noida_(2146059511).jpg",
  },
  {
    file: "commercial-cybercity.jpg",
    title: "Building in Cybercity Noida",
    author: "Manishontop02",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Building_in_Cybercity_noida_delhi.jpg",
  },
  {
    file: "flats.jpg",
    title: "View from Jaypee Greens Star Court",
    author: "Ddevhsharrma",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Gautam_Buddha_NagarView_from_Star_Court.jpg",
  },
  {
    file: "industrial-factory.jpg",
    title: "Singur Plant of Himadri Speciality Chemicals",
    author: "Sbb1413",
    license: "CC BY 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Singur_Plant_(Chemical_factory)_of_Himadri_Speciality_Chemicals_Limited_in_Hooghly_district_(18_June_2022).jpg",
  },
  {
    file: "agricultural-land.jpg",
    title: "Agricultural field",
    author: "Chenspec",
    license: "CC BY-SA 3.0",
    href: "https://commons.wikimedia.org/wiki/File:Agricultural_field.jpg",
  },
  {
    file: "yeida.jpg",
    title: "Greater Noida expressway",
    author: "K",
    license: "CC BY-SA 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Greaternoida_expressway_Q2.jpg",
  },
  {
    file: "dholera.jpg",
    title: "Dholera International Airport Phase 1",
    author: "Sarvajanik Puralekh",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Dholera_International_Airport_Phase_1_Work-in-Progress_-_Photo_3.jpg",
  },
  {
    file: "sell.jpg",
    title: "Panoramic view of Greater Noida",
    author: "Him2586",
    license: "CC BY-SA 3.0",
    href: "https://commons.wikimedia.org/wiki/File:Panoramic_view_of_Greater_Noida.jpg",
  },
] as const;
