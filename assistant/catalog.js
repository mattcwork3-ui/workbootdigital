export const prices = {
  audit: "Free audit and preview · $0",
  setup: "Online Presence Setup · from $699 once",
  care: "Online Presence Operator · from $69.99/month",
  both: "Setup and Operator · from $699 once plus $69.99/month"
};

export const answers = {
  pricing: "The audit and preview are free. Setup starts at $699 and ongoing Operator service starts at $69.99/month. We confirm scope and price in writing before work begins.",
  audit: "We compare your Google Business Profile with three nearby competitors, check how customers find and book you, and show you a private preview. Nothing goes live without your approval.",
  setup: "Setup covers your Google Business Profile, website, booking paths, reviews and follow-up tools. You own your site, domain, profile and customer list.",
  care: "Operator keeps your site and profile current. It includes missed-call texts, quote follow-ups, review requests and a monthly report.",
  area: "We work with trades and local service businesses in Calgary, Airdrie, Cochrane, Chestermere, Okotoks, Strathmore, Red Deer and Brooks. Ask us about other areas.",
  contact: "Call or text 403-909-1262 or email hello@workbootdigital.ca. You can also request a free audit below.",
  other: "For that question, call or text Workboot at 403-909-1262. I can help with pricing, the free audit, website setup and ongoing support."
};

export function localTopic(q) {
  /** @type {Array<[string, RegExp]>} */
  const patterns = [
    ["pricing", /cost|pric|how much|budget|fee|charge|estimate|quote/i],
    ["contact", /phone|email|contact|human|person|call you/i],
    ["area", /where|area|city|calgary|location|serve|airdrie/i],
    ["audit", /free|audit|preview/i],
    ["care", /monthly|operator|ongoing|missed|support|maintain|follow.up/i],
    ["setup", /website|setup|own|profile|build|domain|booking/i]
  ];
  for (const [topic, pattern] of patterns) if (pattern.test(q)) return topic;
  return "other";
}

export function qualify(goal, timing, budget) {
  const plan = budget === "explore" ? "audit" : goal;
  const next = plan === "audit" ? "Start with a free review" :
    timing === "This month" ? "Discuss scope this month" : "Plan a scope review";
  return { next, estimate: prices[plan] };
}

export function estimateSelection(setup, care, timing, budget) {
  const goal = setup ? (care ? "both" : "setup") : care ? "care" : "audit";
  const interest = {setup:"Setup", care:"Operator", both:"Setup and Operator", audit:"Audit only"}[goal];
  return {interest, ...qualify(goal, timing, budget)};
}
