const STORED_COPY_UPDATES: Record<string, string> = {
  Categories: "Property options",
  "Five property types, each with its own brief.": "Browse published listings",
  "Homes, commercial space and plots": "Browse published listings",
  "Choose from residential homes, shops and offices, plotted land and farm parcels across Greater Noida, YEIDA and the Yamuna Expressway.":
    "Open a category to review the properties currently published on this website.",
  Featured: "Current listings",
  "Published properties": "Properties ready for a closer look",
  "Buy or sell property with Anupam Properties": "Buy or sell property in YEIDA and Greater Noida",
  "Search current listings, speak with the team, or send your requirement. Anupam Properties has helped buyers and sellers since 2005.":
    "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Search current listings or send your requirement.",
  "Anupam Properties | YEIDA, Greater Noida and Yamuna Expressway":
    "YEIDA Plots and Greater Noida Property Dealer | Anupam Properties",
  "Buy or sell property in Greater Noida, YEIDA and the Yamuna Expressway with Anupam Properties.":
    "Anupam Properties helps buyers and sellers with YEIDA plots, Greater Noida property and Yamuna Expressway real estate. Greater Noida office, established 2005.",
  "Anupam Properties helps buyers and sellers with YEIDA, Yamuna Expressway and Greater Noida property. Established 2005.":
    "Anupam Properties is a Greater Noida real estate dealer for YEIDA plots, Yamuna Expressway and Greater Noida property. Established 2005.",
  "Search published listings": "YEIDA plots and Greater Noida property listings",
  "Search published listings by market, category, location, budget and area, then enquire on the property you want.":
    "Search YEIDA plots, Greater Noida homes, commercial space and other published listings by location, budget and area.",
  "Buy Property | Anupam Properties": "YEIDA Plots and Greater Noida Property Listings | Anupam Properties",
  "Search published YEIDA, Greater Noida and Yamuna Expressway property listings.":
    "Browse YEIDA plots and Greater Noida property listings, then call, WhatsApp or enquire with Anupam Properties.",
  "Sell Property | Anupam Properties": "Sell Property in YEIDA and Greater Noida | Anupam Properties",
  "YEIDA Property | Yamuna Expressway and Greater Noida | Anupam Properties":
    "YEIDA Plots and Yamuna Expressway Property | Anupam Properties",
  "Explore YEIDA sectors, Yamuna Expressway, Greater Noida and Jewar Airport region property with Anupam Properties.":
    "Explore YEIDA plots, sectors, Yamuna Expressway and Greater Noida property with Anupam Properties.",
  "YEIDA, Yamuna Expressway and Greater Noida": "YEIDA plots, Yamuna Expressway and Greater Noida",
  "Projects | Anupam Properties": "YEIDA and Greater Noida Projects | Anupam Properties",
  "Blog and News | Anupam Properties": "YEIDA and Greater Noida Property Guides | Anupam Properties",
  "Contact Anupam Properties | Greater Noida and Faridabad":
    "Contact Greater Noida Property Dealer | Anupam Properties",
  "Property in Greater Noida | Anupam Properties":
    "Greater Noida Property and Real Estate | Anupam Properties",
  "Greater Noida property | Anupam Properties":
    "Greater Noida Property and Real Estate | Anupam Properties",
  "Greater Noida Property | Anupam Properties":
    "Greater Noida Property and Real Estate | Anupam Properties",
  "Office and site photographs": "Photographs",
  "Browse office photographs, then open Project Photos for published development images.":
    "Browse photographs from the offices and published projects.",
  "Office photographs from Anupam Properties, with a separate Project Photos tab.":
    "Photographs from Anupam Properties offices and published projects.",
};

export function storedCopy(value: string | null | undefined, fallback = "") {
  const text = (value || fallback).trim();
  return STORED_COPY_UPDATES[text] || text || fallback;
}
