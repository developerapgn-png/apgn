import { formatArea, formatPrice, statusLabel } from "@/lib/format";
import type { PropertyRecord } from "@/lib/types";

export const PROPERTY_INFO_SPEC_KEYS = [
  "highlights",
  "considerations",
  "nearby",
  "possession",
  "ownership",
  "documentation",
  "parking",
  "extra_fields",
] as const;

export type ExtraField = { label: string; value: string };

export type ComparisonInsight = {
  slug: string;
  title: string;
  pros: string[];
  cons: string[];
};

function specText(property: PropertyRecord, key: string) {
  const value = property.specs?.[key];
  if (value == null) return "";
  return String(value).trim();
}

export function splitLines(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function propertyHighlights(property: PropertyRecord) {
  return splitLines(specText(property, "highlights"));
}

export function propertyConsiderations(property: PropertyRecord) {
  return splitLines(specText(property, "considerations"));
}

export function propertyExtraFields(property: PropertyRecord): ExtraField[] {
  const raw = specText(property, "extra_fields");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as ExtraField[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        label: String(item?.label || "").trim(),
        value: String(item?.value || "").trim(),
      }))
      .filter((item) => item.label && item.value);
  } catch {
    return [];
  }
}

export function propertyInfoRows(property: PropertyRecord) {
  return [
    ["Nearby", specText(property, "nearby")],
    ["Possession", specText(property, "possession")],
    ["Ownership", specText(property, "ownership")],
    ["Documentation", specText(property, "documentation")],
    ["Parking", specText(property, "parking")],
    ...propertyExtraFields(property).map((item) => [item.label, item.value] as [string, string]),
  ].filter(([, value]) => value);
}

export function visibleSpecs(property: PropertyRecord) {
  const hidden = new Set<string>(PROPERTY_INFO_SPEC_KEYS);
  return Object.entries(property.specs || {}).filter(
    ([key, value]) => !hidden.has(key) && value !== null && value !== "",
  );
}

function publishedPrice(property: PropertyRecord) {
  if (property.price_on_request || !property.price_visible || property.price == null) return null;
  return property.price;
}

function pricePerUnit(property: PropertyRecord) {
  const price = publishedPrice(property);
  if (price == null || property.area_value == null || property.area_value <= 0) return null;
  return { value: price / property.area_value, unit: property.area_unit || "unit" };
}

function formatUnitPrice(property: PropertyRecord) {
  const rate = pricePerUnit(property);
  if (!rate) return "Not published";
  return `${formatPrice(Math.round(rate.value), false, true)} / ${rate.unit}`;
}

export function comparisonValue(property: PropertyRecord, key: string) {
  switch (key) {
    case "price":
      return formatPrice(property.price, property.price_on_request, property.price_visible);
    case "area":
      return formatArea(property.area_value, property.area_unit) || "Not published";
    case "rate":
      return formatUnitPrice(property);
    case "location":
      return property.locations?.name || "Not published";
    case "category":
      return property.property_categories?.name || "Not published";
    case "status":
      return statusLabel(property.property_status);
    case "bedrooms":
      return property.bedrooms != null ? String(property.bedrooms) : "Not published";
    case "bathrooms": {
      const value = property.specs?.bathrooms;
      return value == null || value === "" ? "Not published" : String(value);
    }
    case "amenities":
      return property.amenities?.length ? property.amenities.join(", ") : "Not published";
    case "highlights":
      return propertyHighlights(property).join("; ") || "Not published";
    case "considerations":
      return propertyConsiderations(property).join("; ") || "Not published";
    default: {
      const info = propertyInfoRows(property).find(([label]) => label === key);
      if (info) return info[1];
      const spec = property.specs?.[key];
      return spec == null || spec === "" ? "Not published" : String(spec);
    }
  }
}

export const COMPARISON_ROWS = [
  { key: "category", label: "Property type" },
  { key: "location", label: "Location" },
  { key: "status", label: "Status" },
  { key: "price", label: "Price" },
  { key: "area", label: "Area" },
  { key: "rate", label: "Price per unit" },
  { key: "bedrooms", label: "Bedrooms" },
  { key: "bathrooms", label: "Bathrooms" },
  { key: "amenities", label: "Amenities" },
  { key: "highlights", label: "Highlights" },
  { key: "considerations", label: "Considerations" },
  { key: "Nearby", label: "Nearby" },
  { key: "Possession", label: "Possession" },
  { key: "Ownership", label: "Ownership" },
  { key: "Documentation", label: "Documentation" },
  { key: "Parking", label: "Parking" },
] as const;

function otherTitles(properties: PropertyRecord[]) {
  return properties.map((item) => item.title).join(", ");
}

export function buildComparisonInsights(properties: PropertyRecord[]): ComparisonInsight[] {
  return properties.map((property) => {
    const others = properties.filter((item) => item.id !== property.id);
    const pros = [...propertyHighlights(property)];
    const cons = [...propertyConsiderations(property)];
    const price = publishedPrice(property);
    const pricedOthers = others.filter((item) => publishedPrice(item) != null);

    if (price != null && pricedOthers.length) {
      const cheaperThan = pricedOthers.filter((item) => price < (publishedPrice(item) as number));
      const dearerThan = pricedOthers.filter((item) => price > (publishedPrice(item) as number));
      if (cheaperThan.length) {
        pros.push(`Lower published price than ${otherTitles(cheaperThan)}.`);
      }
      if (dearerThan.length) {
        cons.push(`Higher published price than ${otherTitles(dearerThan)}.`);
      }
    } else if (price == null) {
      cons.push("Price is not published, so cost cannot be compared from the listing alone.");
    }

    if (property.area_value != null) {
      const sameUnitOthers = others.filter(
        (item) => item.area_value != null && (item.area_unit || "") === (property.area_unit || ""),
      );
      const largerThan = sameUnitOthers.filter((item) => property.area_value! > item.area_value!);
      const smallerThan = sameUnitOthers.filter((item) => property.area_value! < item.area_value!);
      if (largerThan.length) pros.push(`Larger published area than ${otherTitles(largerThan)}.`);
      if (smallerThan.length) cons.push(`Smaller published area than ${otherTitles(smallerThan)}.`);
    }

    const rate = pricePerUnit(property);
    if (rate) {
      const comparable = others.filter((item) => {
        const otherRate = pricePerUnit(item);
        return otherRate && otherRate.unit === rate.unit;
      });
      const betterRate = comparable.filter((item) => rate.value < (pricePerUnit(item)?.value || 0));
      const weakerRate = comparable.filter((item) => rate.value > (pricePerUnit(item)?.value || 0));
      if (betterRate.length) {
        pros.push(`Lower published price per ${rate.unit} than ${otherTitles(betterRate)}.`);
      }
      if (weakerRate.length) {
        cons.push(`Higher published price per ${rate.unit} than ${otherTitles(weakerRate)}.`);
      }
    }

    const differentTypes = others.filter(
      (item) => item.property_categories?.slug && item.property_categories.slug !== property.property_categories?.slug,
    );
    if (differentTypes.length) {
      cons.push(`Different property type from ${otherTitles(differentTypes)}, so price and size need a like-for-like review.`);
    }

    const amenityCount = property.amenities?.length || 0;
    const moreAmenities = others.filter((item) => amenityCount > (item.amenities?.length || 0));
    const fewerAmenities = others.filter((item) => amenityCount < (item.amenities?.length || 0));
    if (amenityCount && moreAmenities.length) {
      pros.push(`More listed amenities than ${otherTitles(moreAmenities)}.`);
    }
    if (fewerAmenities.length) {
      cons.push(`Fewer listed amenities than ${otherTitles(fewerAmenities)}.`);
    }

    if (property.property_status === "available") {
      const unavailable = others.filter((item) => item.property_status !== "available");
      if (unavailable.length) {
        pros.push(`Currently marked available, unlike ${otherTitles(unavailable)}.`);
      }
    } else {
      cons.push(`Status is ${statusLabel(property.property_status).toLowerCase()}, so availability should be confirmed.`);
    }

    if (!pros.length) {
      pros.push("No extra advantage is published against the other selected listings.");
    }
    if (!cons.length) {
      cons.push("No extra drawback is published against the other selected listings.");
    }

    return { slug: property.slug, title: property.title, pros, cons };
  });
}
