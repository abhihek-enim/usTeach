export interface IceServerConfig {
  urls: string | string[];
  username?: string;
  credential?: string;
}

const defaultIceServers: IceServerConfig[] = [
  { urls: "stun:stun.l.google.com:19302" },
];

export function loadIceServers(): IceServerConfig[] {
  const raw = process.env.ICE_SERVERS_JSON?.trim();
  if (!raw) return defaultIceServers;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      "ICE_SERVERS_JSON must contain a JSON array of ICE servers.",
    );
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("ICE_SERVERS_JSON must contain at least one ICE server.");
  }

  for (const server of parsed) {
    if (!server || typeof server !== "object" || !("urls" in server)) {
      throw new Error("Each ICE server must include a urls property.");
    }
    const urls = server.urls;
    const validUrls =
      (typeof urls === "string" && urls.length > 0) ||
      (Array.isArray(urls) &&
        urls.length > 0 &&
        urls.every((url) => typeof url === "string" && url.length > 0));
    if (!validUrls) {
      throw new Error(
        "Each ICE server urls value must be a string or non-empty string array.",
      );
    }
    if (
      ("username" in server && typeof server.username !== "string") ||
      ("credential" in server && typeof server.credential !== "string")
    ) {
      throw new Error(
        "ICE server username and credential values must be strings.",
      );
    }
  }

  return parsed as IceServerConfig[];
}
