export function validateRouterOrigin(input) {
  if (typeof input !== "string" || !input.trim()) {
    return { ok: false, error: "Enter the router origin." };
  }

  let url;
  try {
    url = new URL(input.trim());
  } catch {
    return { ok: false, error: "Enter a valid absolute HTTP or HTTPS URL." };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: "Only HTTP or HTTPS router origins are allowed." };
  }
  if (url.username || url.password) {
    return { ok: false, error: "Do not include credentials in the router origin." };
  }
  if (url.search || url.hash) {
    return { ok: false, error: "Do not include a query or fragment." };
  }
  if (url.pathname !== "/") {
    return { ok: false, error: "Enter the origin only, without an admin page path." };
  }

  return { ok: true, origin: url.origin };
}

export function originPermissionPattern(origin) {
  const validated = validateRouterOrigin(origin);
  if (!validated.ok) return null;
  return `${validated.origin}/*`;
}

export function urlMatchesOrigin(url, origin) {
  const validated = validateRouterOrigin(origin);
  if (!validated.ok) return false;
  try {
    return new URL(url).origin === validated.origin;
  } catch {
    return false;
  }
}
