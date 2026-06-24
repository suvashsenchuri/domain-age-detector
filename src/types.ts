export interface DomainInfo {
  domain: string;
  creationDate: string | null;
  expirationDate: string | null;
  updatedDate: string | null;
  registrar: string | null;
  status: string[];
  age: DomainAge | null;
}

export interface DomainAge {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}

export interface RdapEvent {
  eventAction: string;
  eventDate: string;
}

export interface RdapEntity {
  roles?: string[];
  vcardArray?: any[];
  publicIds?: { type: string; identifier: string }[];
}

export interface RdapResponse {
  handle?: string;
  ldhName?: string;
  name?: string;
  events?: RdapEvent[];
  entities?: RdapEntity[];
  status?: string[];
  errorCode?: number;
  title?: string;
}

// ─── Tech Stack ────────────────────────────────────────────────
export type TechCategory =
  | "framework"
  | "library"
  | "css"
  | "cms"
  | "analytics"
  | "cdn"
  | "fonts"
  | "security"
  | "tools"
  | "server";

export interface TechItem {
  name: string;
  category: TechCategory;
  icon: string;
  version?: string;
}

// ─── Theme ─────────────────────────────────────────────────────
export type ThemeMode = "dark" | "light" | "system";

// ─── Messaging ─────────────────────────────────────────────────
export interface MessageRequest {
  action: "getDomainAge" | "detectTechStack";
  domain?: string;
  tabId?: number;
}

export interface MessageResponse {
  success: boolean;
  data?: DomainInfo;
  techs?: TechItem[];
  error?: string;
}
