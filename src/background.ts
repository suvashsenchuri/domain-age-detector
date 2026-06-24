import type {
  DomainAge,
  DomainInfo,
  RdapResponse,
  RdapEntity,
  MessageRequest,
  MessageResponse,
} from "./types";

// ═══════════════════════════════════════════════════════════════
// Domain Age Logic
// ═══════════════════════════════════════════════════════════════

function calculateAge(creationDateStr: string): DomainAge {
  const creation = new Date(creationDateStr);
  const now = new Date();

  const totalMs = now.getTime() - creation.getTime();
  const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));

  let years = now.getFullYear() - creation.getFullYear();
  let months = now.getMonth() - creation.getMonth();
  let days = now.getDate() - creation.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  return { years, months, days, totalDays };
}

function extractRegistrar(entities?: RdapEntity[]): string | null {
  if (!entities) return null;

  for (const entity of entities) {
    if (entity.roles?.includes("registrar")) {
      if (entity.vcardArray && entity.vcardArray[1]) {
        for (const field of entity.vcardArray[1]) {
          if (field[0] === "fn") {
            return field[3] as string;
          }
        }
      }
      if (entity.publicIds && entity.publicIds.length > 0) {
        return `Registrar ID: ${entity.publicIds[0]!.identifier}`;
      }
    }
  }
  return null;
}

async function fetchDomainInfo(domain: string): Promise<DomainInfo> {
  const rdapUrl = `https://rdap.org/domain/${domain}`;

  const response = await fetch(rdapUrl, {
    headers: { Accept: "application/rdap+json, application/json" },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`Domain "${domain}" not found in RDAP registry.`);
    }
    throw new Error(`RDAP lookup failed (HTTP ${response.status}).`);
  }

  const data: RdapResponse = await response.json();

  let creationDate: string | null = null;
  let expirationDate: string | null = null;
  let updatedDate: string | null = null;

  if (data.events) {
    for (const event of data.events) {
      switch (event.eventAction) {
        case "registration":
          creationDate = event.eventDate;
          break;
        case "expiration":
          expirationDate = event.eventDate;
          break;
        case "last changed":
          updatedDate = event.eventDate;
          break;
      }
    }
  }

  const registrar = extractRegistrar(data.entities);
  const status = data.status || [];
  const age = creationDate ? calculateAge(creationDate) : null;

  return {
    domain: data.ldhName || domain,
    creationDate,
    expirationDate,
    updatedDate,
    registrar,
    status,
    age,
  };
}

// ═══════════════════════════════════════════════════════════════
// Message Listener (Domain Age — tech detection runs in popup)
// ═══════════════════════════════════════════════════════════════

chrome.runtime.onMessage.addListener(
  (
    request: MessageRequest,
    _sender: chrome.runtime.MessageSender,
    sendResponse: (response: MessageResponse) => void
  ) => {
    if (request.action === "getDomainAge" && request.domain) {
      fetchDomainInfo(request.domain)
        .then((data) => sendResponse({ success: true, data }))
        .catch((error: Error) => sendResponse({ success: false, error: error.message }));
      return true;
    }
  }
);
