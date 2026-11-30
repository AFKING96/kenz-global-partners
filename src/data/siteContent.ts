export interface ServiceCardItem {
  id: string;
  number: string;
  title: string;
  description: string;
  aboutShortDescription: string;
  iconName: "users" | "laptop" | "layers";
}

export interface RemoteTeamCategory {
  number: string;
  title: string;
  description: string;
  iconName: "headphones" | "briefcase" | "clipboard" | "calculator" | "code";
}

export interface WorkStep {
  step: string;
  title: string;
  description: string;
}

export interface ValueItem {
  title: string;
  description: string;
  iconName: "shield" | "award" | "globe" | "handshake";
}

export const WHAT_WE_DO_SERVICES: ServiceCardItem[] = [
  {
    id: "recruitment",
    number: "01",
    title: "Recruitment",
    description:
      "International and local hiring for the roles your business needs.",
    aboutShortDescription: "International and local hiring.",
    iconName: "users",
  },
  {
    id: "remote-workforce",
    number: "02",
    title: "Remote Workforce Solutions",
    description:
      "Dedicated international remote teams, built around your company.",
    aboutShortDescription: "Dedicated international remote teams.",
    iconName: "laptop",
  },
  {
    id: "business-expansion",
    number: "03",
    title: "Business Expansion",
    description:
      "Support to enter new markets, set up locally and find partners.",
    aboutShortDescription: "Entering and establishing in new markets.",
    iconName: "layers",
  },
];

export const REMOTE_TEAMS_WE_BUILD: RemoteTeamCategory[] = [
  {
    number: "01",
    title: "Customer Support",
    description: "Help your customers across channels and time zones.",
    iconName: "headphones",
  },
  {
    number: "02",
    title: "Sales & Business Development",
    description: "Find leads and open new opportunities.",
    iconName: "briefcase",
  },
  {
    number: "03",
    title: "Virtual Assistants",
    description: "Keep daily administration organized.",
    iconName: "clipboard",
  },
  {
    number: "04",
    title: "Finance, Accounting & IT",
    description: "Support your core business operations.",
    iconName: "calculator",
  },
  {
    number: "05",
    title: "Engineering & Technical Support",
    description: "Add technical skills to your projects.",
    iconName: "code",
  },
];

export const SERVICES_PAGE_REMOTE_CATEGORIES: string[] = [
  "Customer Support Teams",
  "Sales & Business Development",
  "Virtual Assistants",
  "Finance, Accounting & IT",
  "Engineering & Technical Support",
];

export const HOW_WE_WORK_STEPS: WorkStep[] = [
  {
    step: "01",
    title: "Understand",
    description: "We learn about your business and what you need.",
  },
  {
    step: "02",
    title: "Search",
    description: "We look for suitable people or partners.",
  },
  {
    step: "03",
    title: "Select",
    description: "You review a shortlist and choose.",
  },
  {
    step: "04",
    title: "Support",
    description: "We stay with you as work begins.",
  },
];

export const WHY_KENZ_VALUES: ValueItem[] = [
  {
    title: "Trust",
    description: "Honest and transparent with clients and candidates.",
    iconName: "shield",
  },
  {
    title: "Quality",
    description: "The right match, not just a fast one.",
    iconName: "award",
  },
  {
    title: "Partnership",
    description: "Your long-term success is our goal.",
    iconName: "handshake",
  },
];

export const ABOUT_VALUES: ValueItem[] = [
  {
    title: "Trust",
    description: "We are honest and transparent with clients and candidates.",
    iconName: "shield",
  },
  {
    title: "Quality",
    description: "We focus on the right match, not just a fast one.",
    iconName: "award",
  },
  {
    title: "Global View, Local Knowledge",
    description: "We work to understand each market we serve.",
    iconName: "globe",
  },
  {
    title: "Partnership",
    description: "Our clients' long-term success is our goal.",
    iconName: "handshake",
  },
];
