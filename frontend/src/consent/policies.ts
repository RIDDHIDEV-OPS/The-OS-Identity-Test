export interface ConsentPolicySection {
  heading: string;
  paragraphs: string[];
}

export interface ConsentPolicy {
  id: string;
  title: string;
  version: string;
  required: boolean;
  sections: ConsentPolicySection[];
}

export type ConsentPreferences = Record<string, boolean>;

const draftNotice =
  "Draft placeholder only. Replace this content with approved policy text before using it as a final legal document.";

export const consentPolicies: ConsentPolicy[] = [
  {
    id: "terms_and_conditions",
    title: "Terms & Conditions",
    version: "draft-1",
    required: true,
    sections: [
      {
        heading: "Draft placeholder",
        paragraphs: [
          draftNotice,
          "Add the approved terms, account rules, user responsibilities, and service conditions here.",
        ],
      },
    ],
  },
  {
    id: "privacy_notice",
    title: "Privacy Notice",
    version: "draft-1",
    required: true,
    sections: [
      {
        heading: "Draft placeholder",
        paragraphs: [
          draftNotice,
          "Add the approved notice describing the personal information collected, purposes, retention, sharing, and user rights here.",
        ],
      },
    ],
  },
  {
    id: "essentials",
    title: "Essentials",
    version: "draft-1",
    required: true,
    sections: [
      {
        heading: "Required to provide the service",
        paragraphs: [
          draftNotice,
          "Describe the essential account, security, and service operations that cannot be disabled while using the account.",
        ],
      },
    ],
  },
  {
    id: "marketing",
    title: "Marketing",
    version: "draft-1",
    required: false,
    sections: [
      {
        heading: "Optional marketing",
        paragraphs: [
          draftNotice,
          "Describe the marketing messages, channels, and how the user can withdraw this choice.",
        ],
      },
    ],
  },
  {
    id: "data_analytics",
    title: "Data & Analytics",
    version: "draft-1",
    required: false,
    sections: [
      {
        heading: "Optional analytics",
        paragraphs: [
          draftNotice,
          "Describe the analytics data, purposes, providers, retention, and how the user can withdraw this choice.",
        ],
      },
    ],
  },
];

export const consentPolicySetVersion = consentPolicies
  .map(({ id, version }) => `${id}:${version}`)
  .join("|");

export function createDefaultConsentPreferences(): ConsentPreferences {
  return Object.fromEntries(
    consentPolicies.map((policy) => [
      policy.id,
      policy.required,
    ])
  );
}
