
import { identityConfig } from "../config/supabase.js";

interface OIDCDiscovery {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  userinfo_endpoint: string;
  scopes_supported: string[];
  response_types_supported: string[];
  grant_types_supported: string[];
  code_challenge_methods_supported: string[];
  id_token_signing_alg_values_supported: string[];
}

export async function getOIDCDiscovery(): Promise<OIDCDiscovery> {
  if (!identityConfig.discoveryUrl) {
    throw new Error("SUPABASE_URL is not configured");
  }

  const response = await fetch(identityConfig.discoveryUrl, {
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });

  if (!response.ok) {
    throw new Error("OIDC discovery request failed");
  }

  const discovery = (await response.json()) as OIDCDiscovery;

  if (discovery.issuer !== identityConfig.issuer) {
    throw new Error("OIDC issuer mismatch");
  }

  if (
    discovery.authorization_endpoint !==
    `${identityConfig.issuer}/oauth/authorize`
  ) {
    throw new Error("Unexpected authorization endpoint");
  }

  if (
    discovery.token_endpoint !==
    `${identityConfig.issuer}/oauth/token`
  ) {
    throw new Error("Unexpected token endpoint");
  }

  if (discovery.jwks_uri !== identityConfig.jwksUrl) {
    throw new Error("Unexpected JWKS endpoint");
  }

  if (
    discovery.userinfo_endpoint !==
    `${identityConfig.issuer}/oauth/userinfo`
  ) {
    throw new Error("Unexpected UserInfo endpoint");
  }

  if (!discovery.scopes_supported?.includes("openid")) {
    throw new Error("OpenID scope is not supported");
  }

  if (!discovery.response_types_supported?.includes("code")) {
    throw new Error("Authorization Code Flow is not supported");
  }

  if (!discovery.grant_types_supported?.includes("authorization_code")) {
    throw new Error("Authorization code grant is not supported");
  }

  if (!discovery.code_challenge_methods_supported?.includes("S256")) {
    throw new Error("PKCE S256 is not supported");
  }

  if (!discovery.id_token_signing_alg_values_supported?.includes("ES256")) {
    throw new Error("ES256 signing is not supported");
  }

  return discovery;
}
