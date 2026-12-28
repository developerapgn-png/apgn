import { ESTABLISHED_YEAR, SUCCESSFUL_DEALS, YAMUNA_EXPRESSWAY_SINCE } from "@/lib/company";

export const COMPANY_STATS = [
  {
    id: "deals",
    end: SUCCESSFUL_DEALS,
    suffix: "+",
    locale: true,
    label: "Successful deals",
    hint: "Closed with buyers and sellers across YEIDA, Yamuna Expressway and Greater Noida.",
  },
  {
    id: "established",
    end: ESTABLISHED_YEAR,
    suffix: "",
    locale: false,
    label: "Working in real estate since",
    hint: "The firm has worked in real estate from this year, from the published offices.",
  },
  {
    id: "expressway",
    end: YAMUNA_EXPRESSWAY_SINCE,
    suffix: "",
    locale: false,
    label: "Working on Yamuna Expressway since",
    hint: "The team has been dealing along Yamuna Expressway from this year.",
  },
] as const;

export type CompanyStat = (typeof COMPANY_STATS)[number];
