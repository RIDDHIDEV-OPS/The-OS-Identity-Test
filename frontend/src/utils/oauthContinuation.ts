const OAUTH_CONSENT_PATH = "/oauth/consent";
const INTERNAL_ORIGIN = "https://identity.invalid";

export function getOAuthConsentReturnTo(
  value: unknown
): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) {
    return null;
  }

  try {
    const url = new URL(value, INTERNAL_ORIGIN);
    const authorizationIds =
      url.searchParams.getAll("authorization_id");
    const accountChoiceValues =
      url.searchParams.getAll("account_chosen");

    if (
      url.origin !== INTERNAL_ORIGIN ||
      url.pathname !== OAUTH_CONSENT_PATH ||
      url.hash ||
      [...url.searchParams.keys()].some(
        (key) =>
          key !== "authorization_id" &&
          key !== "account_chosen"
      ) ||
      authorizationIds.length !== 1 ||
      !authorizationIds[0].trim() ||
      authorizationIds[0].length > 2048 ||
      accountChoiceValues.length > 1 ||
      accountChoiceValues.some((value) => value !== "1")
    ) {
      return null;
    }

    const query = new URLSearchParams({
      authorization_id: authorizationIds[0],
    });

    if (accountChoiceValues.length === 1) {
      query.set("account_chosen", "1");
    }

    return `${OAUTH_CONSENT_PATH}?${query}`;
  } catch {
    return null;
  }
}

export function markOAuthConsentAccountChosen(
  value: string | null
): string | null {
  const safeReturnTo = getOAuthConsentReturnTo(value);

  if (!safeReturnTo) {
    return null;
  }

  const url = new URL(safeReturnTo, INTERNAL_ORIGIN);
  url.searchParams.set("account_chosen", "1");
  return getOAuthConsentReturnTo(
    `${url.pathname}${url.search}`
  );
}

export function getOAuthConsentReturnToFromSearch(
  search: string
): string | null {
  const returnToValues = new URLSearchParams(search).getAll(
    "returnTo"
  );

  return returnToValues.length === 1
    ? getOAuthConsentReturnTo(returnToValues[0])
    : null;
}

export function withOAuthConsentReturnTo(
  path: string,
  returnTo: string | null
): string {
  const safeReturnTo = getOAuthConsentReturnTo(returnTo);

  if (!safeReturnTo) {
    return path;
  }

  const url = new URL(path, INTERNAL_ORIGIN);
  url.searchParams.set("returnTo", safeReturnTo);
  return `${url.pathname}${url.search}`;
}
