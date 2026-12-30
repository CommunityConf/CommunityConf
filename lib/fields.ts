import { getNames } from "country-list";
export const tracks = {
  "Community & Ecosystem Building":
    "Community strategy, retention, growth, operations and measuring impact",
  "Developer Relations & Experience":
    "Developer advocacy, adoption, open source, ambassador programs and DevRel metrics",
  "GTM & Growth":
    "Product adoption, partnerships, B2B marketing and community-driven acquisition",
  "The Future of Communities":
    "AI, automation, emerging careers and the human connections behind digital ecosystems",
};
export const categories = [
  "Community",
  "Ecosystem",
  "Media",
  "Knowledge",
  "Technology",
  "Sponsorship",
];
export const interests = [
  "Learning from industry experts",
  "Networking",
  "Exploring career opportunities",
  "Finding collaborators",
  "Community building",
  "Developer relations",
  "GTM strategies",
  "Ecosystem partnerships",
  "Other",
];
export type Field = [string, (string | string[])?, boolean?];
const country: Field = ["Country", getNames().sort()];
const photo: Field = ["Profile photograph", "file"];
const name: Field = ["Full name"],
  email: Field = ["Email", "email"],
  linkedin: Field = ["LinkedIn URL", "url"],
  role: Field = ["Designation"],
  org: Field = ["Organization"],
  extra: Field = ["Additional information", "long", true];
export const forms: Record<string, Record<string, Field[]>> = {
  register: {
    "About you": [
      name,
      email,
      country,
      ["City", "text", true],
      ["LinkedIn URL", "url", true],
      ["Profile photograph", "file", true],
    ],
    "Your work": [
      role,
      org,
      [
        "Professional experience",
        [
          "Student",
          "Less than 1 year",
          "1–3 years",
          "3–5 years",
          "5–10 years",
          "10+ years",
        ],
      ],
      [
        "Primary domain",
        [
          "Community",
          "Developer Relations",
          "Developer Experience",
          "GTM",
          "Growth",
          "Marketing",
          "Partnerships",
          "Founder / Entrepreneur",
          "Open Source",
          "Student",
          "Other",
        ],
      ],
    ],
    "Your interests": [
      ["Interests", "multi"],
      ["What question or challenge would you love to discuss?", "long"],
    ],
    "Community preferences": [
      ["Show my profile in the attendee directory", "check", true],
      ["Publish my introduction on the community wall", "check", true],
      ["Send me future CommunityConf updates", "check", true],
      ["Tell me about relevant future initiatives", "check", true],
    ],
  },
  cfp: {
    "Speaker details": [
      name,
      email,
      photo,
      country,
      ["Time zone"],
      role,
      org,
      linkedin,
      ["Professional biography", "long"],
      ["Years of relevant experience", "number"],
      ["Previous speaking experience", "long", true],
      ["Previous speaking link", "url", true],
    ],
    "Your proposal": [
      [
        "Session format",
        [
          "Expert talk (20 minutes + Q&A)",
          "Panel discussion (45 minutes)",
          "Lightning talk (10 minutes)",
        ],
      ],
      ["Conference track", Object.keys(tracks)],
      ["Session title"],
      ["Session abstract", "long"],
      ["First takeaway"],
      ["Second takeaway"],
      ["Third takeaway"],
      ["Availability on conference day"],
      ["Accessibility requirements", "long", true],
      extra,
      [
        "I agree to publication of my approved speaker profile and session details",
        "check",
      ],
    ],
  },
  partners: {
    "Your organization": [
      org,
      ["Organization website", "url"],
      ["Organization type"],
      ["Contact person"],
      role,
      email,
      linkedin,
      country,
      ["Approximate audience size", "number", true],
    ],
    "Partnership proposal": [
      ["Partnership category", categories],
      ["Proposed contribution", "long"],
      extra,
    ],
  },
  contact: {
    "Contact the organizers": [
      name,
      email,
      [
        "Subject",
        [
          "General question",
          "Safety report",
          "Withdraw consent",
          "Delete my data",
          "Application status",
        ],
      ],
      ["Message", "long"],
    ],
  },
  newsletter: {
    "Conference updates": [
      email,
      ["Send me CommunityConf news by email", "check"],
    ],
  },
};
export const statuses = [
  "Submitted",
  "Under review",
  "Shortlisted",
  "Accepted",
  "Waitlisted",
  "Rejected",
  "Withdrawn",
  "Resolved",
];
