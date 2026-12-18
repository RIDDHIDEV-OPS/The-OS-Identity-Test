import { supabase } from "../config/supabase";
import {
  consentPolicies,
  consentPolicySetVersion,
} from "../consent/policies";

import type { ConsentPreferences } from "../consent/policies";

export interface CurrentConsent {
  acceptedAt: string;
  preferences: ConsentPreferences;
}

function parsePreferences(value: unknown): ConsentPreferences {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    throw new Error("Stored consent preferences are invalid.");
  }

  const storedPreferences = value as Record<string, unknown>;
  const preferences: ConsentPreferences = {};

  for (const policy of consentPolicies) {
    const choice = storedPreferences[policy.id];

    if (
      typeof choice !== "boolean" ||
      (policy.required && !choice)
    ) {
      throw new Error("Stored consent preferences are invalid.");
    }

    preferences[policy.id] = choice;
  }

  return preferences;
}

export async function getCurrentConsent(
  userId: string
): Promise<CurrentConsent | null> {
  const { data, error } = await supabase
    .from("user_consent_events")
    .select("preferences, accepted_at")
    .eq("user_id", userId)
    .eq("policy_set_version", consentPolicySetVersion)
    .order("accepted_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load consent status.");
  }

  if (!data) {
    return null;
  }

  if (typeof data.accepted_at !== "string") {
    throw new Error("Stored consent record is invalid.");
  }

  return {
    acceptedAt: data.accepted_at,
    preferences: parsePreferences(data.preferences),
  };
}

export async function recordConsent(
  userId: string,
  preferences: ConsentPreferences
): Promise<void> {
  const recordedPreferences = Object.fromEntries(
    consentPolicies.map((policy) => [
      policy.id,
      policy.required || preferences[policy.id] === true,
    ])
  );

  const { error } = await supabase
    .from("user_consent_events")
    .insert({
      user_id: userId,
      policy_set_version: consentPolicySetVersion,
      preferences: recordedPreferences,
    });

  if (error) {
    throw new Error("Unable to save consent choices.");
  }
}
