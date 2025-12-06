const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

// Detect which role API should be used based on endpoint prefix
function getApiPrefix(endpoint: string) {
  if (endpoint.startsWith("/sponsor")) return "/api/sponsors";
  if (endpoint.startsWith("/exhibitor")) return "/api/exhibitors";
  throw new Error(
    "Invalid endpoint: must start with /sponsor or /exhibitor"
  );
}

// Detect correct refresh URL based on role
function getRefreshUrl(endpoint: string) {
  if (endpoint.startsWith("/sponsor")) return `${BASE_URL}/api/sponsors/refresh-token`;
  if (endpoint.startsWith("/exhibitor")) return `${BASE_URL}/api/exhibitors/refresh-token`;
  return null;
}

// Refresh Access Token via httpOnly refresh cookie
async function refreshAccessToken(endpoint: string) {
  try {
    const refreshUrl = getRefreshUrl(endpoint);
    if (!refreshUrl) return null;

    const res = await fetch(refreshUrl, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });

    const json = await res.json();
    if (!res.ok) throw new Error(json?.message || "Refresh failed");

    // No localStorage token needed (middleware uses cookies)
    return json.accessToken;
  } catch (err) {
    console.error("Refresh failed:", err);
    return null;
  }
}

/**
 * Universal API Helper
 * Works for both Sponsors and Exhibitors
 * Compatible with Next.js Middleware (token in cookies)
 */
export async function api(endpoint: string, options: RequestInit = {}) {
  const publicEndpoints = ["/login", "/forgot-password", "/reset-password"];
  const isPublic = publicEndpoints.some((p) => endpoint.includes(p));

  const apiPrefix = getApiPrefix(endpoint);
  const finalUrl = `${BASE_URL}${apiPrefix}${endpoint.replace(/^(\/sponsor|\/exhibitor)/, "")}`;

  const makeRequest = async () =>
    fetch(finalUrl, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      credentials: "include", // REQUIRED: sends accessToken + refreshToken cookies
    });

  let res = await makeRequest();

  // If token expired → try refresh (only for protected routes)
  if (res.status === 401 && !isPublic) {
    const newToken = await refreshAccessToken(endpoint);

    if (newToken) {
      // Backend already sets cookie; just retry request
      res = await makeRequest();
    }
  }

  let json: any;
  try {
    json = await res.json();
  } catch {
    throw new Error("Invalid server response");
  }

  if (!res.ok) throw new Error(json?.message || "Request failed");

  return json;
}
