export interface FeaturedServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface FullServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  roles?: string[];
  focusLabel: string;
}

export interface SearchProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface PrincipleItem {
  number: string;
  title: string;
  description: string;
}

export interface ExecutivePromiseItem {
  number: string;
  title: string;
  description: string;
}

export const HERO_ROLE_PILLARS: string[] = [
  "Sporting Directors",
  "Technical Directors",
  "Heads of Recruitment",
];

export const FEATURED_SERVICES: FeaturedServiceItem[] = [
  {
    id: "executive-search",
    number: "01",
    title: "Executive Search",
    description:
      "Sporting directors, technical directors, heads of recruitment, academy directors and football operations leaders.",
  },
  {
    id: "confidential-succession",
    number: "02",
    title: "Confidential Succession",
    description:
      "Quietly identifying the right successor while your current leader is still in the role.",
  },
  {
    id: "leadership-assessment",
    number: "03",
    title: "Leadership Assessment",
    description:
      "Independent, evidence-based evaluation of your shortlist or internal candidates.",
  },
];

export const ALL_SERVICES: FullServiceItem[] = [
  {
    id: "executive-search",
    number: "01",
    title: "Executive Search",
    focusLabel: "Retained Mandate",
    description:
      "Retained searches for the leaders of your football operation. Each search includes a full market map, evidence-based candidate profiles and support through to appointment.",
    roles: [
      "Sporting Director / Director of Football",
      "Technical Director",
      "Head of Recruitment",
      "Academy Director",
      "Football Operations and General Management roles",
    ],
  },
  {
    id: "confidential-succession",
    number: "02",
    title: "Confidential Succession",
    focusLabel: "Discreet Planning",
    description:
      "Need to plan for a change before it becomes public? We identify and approach candidates discreetly, so you are ready to act the moment you decide.",
  },
  {
    id: "leadership-assessment",
    number: "03",
    title: "Leadership Assessment",
    focusLabel: "Objective Evaluation",
    description:
      "Already have candidates in mind, or an internal option? We provide an independent, evidence-based assessment of each person's record and fit for your club.",
  },
  {
    id: "department-design",
    number: "04",
    title: "Football Department Design",
    focusLabel: "Structural Alignment",
    description:
      "Building or restructuring your football department? We help define the leadership structure, roles and responsibilities, then find the people to lead it.",
  },
  {
    id: "interim-leadership",
    number: "05",
    title: "Interim Leadership",
    focusLabel: "Continuity & Transition",
    description:
      "When a key leader leaves mid-season, we place experienced interim executives to protect your plans while the permanent search runs.",
  },
];

export const WHY_KENZ_CARDS: PrincipleItem[] = [
  {
    number: "01",
    title: "Evidence, not reputation",
    description:
      "Every candidate comes with a record of their decisions: signings, sales, academy promotions and results against budget.",
  },
  {
    number: "02",
    title: "Complete discretion",
    description:
      "Searches are run confidentially, from first call to announcement.",
  },
  {
    number: "03",
    title: "Senior roles only",
    description:
      "We work exclusively on the appointments that shape a club's future.",
  },
];

export const SEARCH_PROCESS_STEPS: SearchProcessStep[] = [
  {
    step: "01",
    title: "Brief",
    description:
      "We learn your club's ambition, budget, structure and playing philosophy.",
  },
  {
    step: "02",
    title: "Market Map",
    description:
      "We identify every credible candidate, including those not actively looking.",
  },
  {
    step: "03",
    title: "Evidence Profiles",
    description: "We assess each candidate's track record in detail.",
  },
  {
    step: "04",
    title: "Shortlist",
    description:
      "You receive a focused shortlist with full profiles and our recommendation.",
  },
  {
    step: "05",
    title: "Appointment",
    description:
      "We support interviews, negotiation and the first months in post.",
  },
];

export const EXECUTIVE_NETWORK_ROLES: string[] = [
  "Sporting Directors",
  "Directors of Football",
  "Technical Directors",
  "Heads of Recruitment",
  "Academy Directors",
  "Senior Football Operations Leaders",
];

export const EXECUTIVE_PROMISES: ExecutivePromiseItem[] = [
  {
    number: "01",
    title: "Confidential",
    description: "Your details are never shared without your permission.",
  },
  {
    number: "02",
    title: "Free",
    description: "Executives never pay us.",
  },
  {
    number: "03",
    title: "Senior Only",
    description:
      "We contact you only about leadership roles that match your experience.",
  },
];

export const ABOUT_VALUES: PrincipleItem[] = [
  {
    number: "01",
    title: "Discretion",
    description: "Confidentiality in every search.",
  },
  {
    number: "02",
    title: "Evidence",
    description: "Decisions backed by real records, not reputation alone.",
  },
  {
    number: "03",
    title: "Integrity",
    description: "Honest advice for clubs and candidates.",
  },
  {
    number: "04",
    title: "Partnership",
    description: "We measure success by how our appointments perform.",
  },
];
