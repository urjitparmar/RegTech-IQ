import type { Jurisdiction, Regulator, RiskLevel } from "@/lib/types";

export const jurisdictions: Jurisdiction[] = ["US", "UK", "EU", "SG", "AU"];

export const regulators: Regulator[] = [
  "SEC",
  "FCA",
  "ECB",
  "MAS",
  "APRA",
  "CFTC",
  "EBA",
  "FINRA",
];

export const riskLevels: RiskLevel[] = ["HIGH", "MEDIUM", "LOW"];

export const jurisdictionLabels: Record<Jurisdiction, string> = {
  US: "United States",
  UK: "United Kingdom",
  EU: "European Union",
  SG: "Singapore",
  AU: "Australia",
};
