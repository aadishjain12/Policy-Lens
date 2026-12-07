export type NeedId = 'cost' | 'claims' | 'mat' | 'cond';
export type PlanTag = 'big' | 'cost' | 'cond' | 'flex' | 'mat' | 'fam';

export interface PlanDefinition {
  slug: string;
  name: string;
  insurer: string;
  base: number;
  claimsRatio: number;
  tags: PlanTag[];
  features: string[];
  bestFor: string;
  roomRent: string;
  restoration: string;
  noClaimBonus: string;
  copay: string;
  waitingPeriod: string;
  pts?: [number, number][];
}

export interface PricedPlan extends PlanDefinition {
  yearly: number;
  monthly: number;
  isQuoted: boolean;
}

export interface RankedPlan extends PricedPlan {
  score: number;
  why: string;
}

export interface PolicyAnalysisResult {
  insurer: string;
  planName: string;
  annualPremiumInr: number;
  sumInsuredLakhs: number;
  coverIdx: number;
  roomRentNote: string;
  copayNote: string;
  waitingPeriodNote: string;
  strengths: string[];
  flags: string[];
  summary: string;
  isSample?: boolean;
}

export interface SamplePolicyPreset {
  id: string;
  buttonLabel: string;
  description: string;
  result: PolicyAnalysisResult;
}

export const SAMPLE_POLICIES: SamplePolicyPreset[] = [
  {
    id: 'legacy-overpriced',
    buttonLabel: 'Sample: Legacy ₹10L policy (₹31,400/yr)',
    description: 'High premium with room-rent cap & 20% co-pay',
    result: {
      insurer: 'National Insurance',
      planName: 'Parivar Mediclaim Plus',
      annualPremiumInr: 31400,
      sumInsuredLakhs: 10,
      coverIdx: 1,
      roomRentNote: 'Capped at 1% of sum insured (₹10,000/day)',
      copayNote: '20% co-pay applies on claims above age 60',
      waitingPeriodNote: '4 years for pre-existing conditions',
      strengths: [
        'Covers pre- and post-hospitalisation expenses',
        'Wide PSU network hospital access across India',
      ],
      flags: [
        '1% room-rent cap can trigger proportionate cuts across your entire hospital bill if you choose a costlier room.',
        '4-year pre-existing disease waiting period is longer than the 2–3 year market standard.',
        'At ₹31,400/year, comparable modern plans offer no room-rent cap for roughly ₹12,000–₹15,000 less.',
      ],
      summary:
        'You appear to be paying significantly above market rate while carrying a 1% room-rent limit and a longer waiting period.',
      isSample: true,
    },
  },
  {
    id: 'well-priced-modern',
    buttonLabel: 'Sample: Modern ₹10L policy (₹16,800/yr)',
    description: 'Competitive price with no room-rent cap',
    result: {
      insurer: 'Niva Bupa',
      planName: 'ReAssure 2.0 Titanium+',
      annualPremiumInr: 16800,
      sumInsuredLakhs: 10,
      coverIdx: 1,
      roomRentNote: 'Any room, no capping',
      copayNote: '0% mandatory co-pay',
      waitingPeriodNote: '3 years for pre-existing conditions',
      strengths: [
        'No room-rent restriction protects against proportionate claim deductions.',
        '0% co-pay keeps your out-of-pocket share minimal during hospitalisation.',
        'Unused base cover carries forward with automatic claim refill.',
      ],
      flags: [
        'Check whether your preferred local hospitals are in the insurer’s cashless network.',
      ],
      summary:
        'Your current premium and policy terms are competitive—switching is unlikely to save much unless you need higher claim settlement support.',
      isSample: true,
    },
  },
];

export const PLANS: PlanDefinition[] = [
  {
    slug: 'optima-secure',
    name: 'Optima Secure',
    insurer: 'HDFC ERGO',
    base: 13100,
    claimsRatio: 97.37,
    tags: ['big'],
    features: [
      'Up to 4x cover through plan benefits',
      'Cover increases from day one',
      'Optional critical illness cover',
    ],
    bestFor: 'a bigger safety net on a base cover',
    roomRent: 'Any room (no cap)',
    restoration: '100% automatic restore once per year',
    noClaimBonus: '2x cover from day 1; up to 4x total',
    copay: '0% mandatory co-pay',
    waitingPeriod: '3 yrs pre-existing disease',
  },
  {
    slug: 'care-supreme',
    name: 'Care Supreme',
    insurer: 'Care Health',
    base: 6100,
    claimsRatio: 96.74,
    tags: ['cost'],
    features: [
      'No room-rent restriction',
      'Bonus up to 500% on your cover',
      'Air ambulance up to ₹5 lakh a year',
    ],
    bestFor: 'a low price with a growing cover',
    roomRent: 'Any room (no cap)',
    restoration: 'Unlimited 100% restore for all illnesses',
    noClaimBonus: '50% per yr up to 100% (500% with rider)',
    copay: '0% mandatory co-pay',
    waitingPeriod: '3 yrs pre-existing disease',
  },
  {
    slug: 'activ-health-platinum-enhanced',
    name: 'Activ Health Platinum Enhanced',
    insurer: 'Aditya Birla',
    base: 8215,
    claimsRatio: 95.68,
    tags: ['cond'],
    features: [
      'Chronic disease management programme',
      'Mental illness treatment cover',
      'International cashless treatment',
    ],
    bestFor: 'people managing a long-term condition',
    roomRent: 'Single private AC room',
    restoration: '100% reload for unrelated illness',
    noClaimBonus: '50% per yr up to 100% bonus',
    copay: '0% mandatory co-pay',
    waitingPeriod: 'Day-1 cover for select chronic care',
  },
  {
    slug: 'prohealth-prime',
    name: 'ProHealth Prime',
    insurer: 'ManipalCigna',
    base: 12640,
    claimsRatio: 93.70,
    tags: ['flex'],
    features: [
      'Three variants to choose from',
      'Flexible cover options',
      'Benefits matched to your health needs',
    ],
    bestFor: 'choosing exactly the cover you want',
    roomRent: 'Single private AC room (upgradable)',
    restoration: 'Unlimited 100% restore from 2nd claim',
    noClaimBonus: '25% guaranteed bonus up to 200%',
    copay: '0% (optional discount with co-pay)',
    waitingPeriod: '2–3 yrs depending on variant',
  },
  {
    slug: 'aspire',
    name: 'Aspire',
    insurer: 'Niva Bupa',
    base: 5924,
    claimsRatio: 92.39,
    tags: ['cost', 'mat'],
    features: [
      'Maternity and infertility cover',
      'No sub-limit on surgeries',
      'Unused sum insured carries forward',
    ],
    bestFor: 'couples planning a baby',
    roomRent: 'Any room (no cap)',
    restoration: '100% unlimited ReAssure+ trigger',
    noClaimBonus: 'Up to 10x lock-in & carry-forward',
    copay: '0% mandatory co-pay',
    waitingPeriod: '24–36 mos (maternity rider options)',
  },
  {
    slug: 'reassure-3',
    name: 'ReAssure 3.0',
    insurer: 'Niva Bupa',
    base: 6400,
    claimsRatio: 92.39,
    tags: ['fam'],
    features: [
      'Unlimited cover option',
      'Cover refills after your first paid claim',
      'Premium locked by entry age until a claim',
    ],
    bestFor: 'families who want cover that refills',
    roomRent: 'Any room (no cap)',
    restoration: 'Unlimited refill after 1st paid claim',
    noClaimBonus: 'Booster+ carries forward unused cover',
    copay: '0% mandatory co-pay',
    waitingPeriod: '3 yrs pre-existing disease',
    pts: [
      [25, 7392],
      [30, 7529],
      [35, 7664],
      [50, 13413],
    ],
  },
  {
    slug: 'lifeline-supreme',
    name: 'Lifeline Supreme',
    insurer: 'Royal Sundaram',
    base: 7519,
    claimsRatio: 90.25,
    tags: ['fam'],
    features: [
      'Teleconsultation included',
      'Domestic air ambulance',
      'International hospitalisation cover',
    ],
    bestFor: 'extra hospital and emergency benefits',
    roomRent: 'Any room (no cap)',
    restoration: '100% reload once per policy year',
    noClaimBonus: '20% per yr up to 100%',
    copay: '0% mandatory co-pay',
    waitingPeriod: '3 yrs pre-existing disease',
  },
  {
    slug: 'assure',
    name: 'Assure',
    insurer: 'Star Health',
    base: 7259,
    claimsRatio: 86.34,
    tags: ['mat', 'fam'],
    features: [
      'Cover restores automatically',
      'Wellness renewal discount',
      'Maternity and newborn benefits',
    ],
    bestFor: 'families who want cover restored after a claim',
    roomRent: 'Any room (for ₹7.5L+ cover)',
    restoration: 'Unlimited automatic 100% restore',
    noClaimBonus: '25% per yr up to 100%',
    copay: '0% up to entry age 60',
    waitingPeriod: '3 yrs pre-existing disease',
  },
];

export const INSURERS = [
  'HDFC ERGO',
  'Care Health',
  'Aditya Birla',
  'ManipalCigna',
  'Niva Bupa',
  'Royal Sundaram',
  'Star Health',
];

export const COVER_MULT = [1.0, 1.4, 1.7, 2.2, 3.2];
export const COVER_LABELS = ['₹5 lakh', '₹10 lakh', '₹15 lakh', '₹25 lakh', '₹50 lakh'];

export const CITIES = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Gurgaon',
  'Noida',
  '📌 Another city',
];

export const NEEDS: { id: NeedId; label: string }[] = [
  { id: 'cost', label: '💰 Lowest price' },
  { id: 'claims', label: '🛡️ Fewer claim worries' },
  { id: 'mat', label: '🤰 Maternity' },
  { id: 'cond', label: '🩺 I have a health condition' },
];

export function ageFactor(age: number): number {
  if (age <= 25) return 0.85;
  if (age <= 30) return 1.00;
  if (age <= 35) return 1.25;
  if (age <= 40) return 1.55;
  if (age <= 45) return 1.95;
  if (age <= 50) return 2.50;
  if (age <= 60) return 3.80;
  return 6.00;
}

export function indivPrice(plan: PlanDefinition, age: number, coverIdx: number): number {
  if (plan.pts) {
    const pts = plan.pts;
    let base10 = pts[0][1];
    if (age <= pts[0][0]) {
      base10 = pts[0][1];
    } else if (age >= pts[pts.length - 1][0]) {
      base10 = pts[pts.length - 1][1] * (ageFactor(age) / ageFactor(50));
    } else {
      for (let i = 0; i < pts.length - 1; i++) {
        const [a1, p1] = pts[i];
        const [a2, p2] = pts[i + 1];
        if (age >= a1 && age <= a2) {
          base10 = p1 + ((age - a1) / (a2 - a1)) * (p2 - p1);
          break;
        }
      }
    }
    if (coverIdx === 0) return base10 * 0.85;
    if (coverIdx === 1) return base10;
    return base10 * (COVER_MULT[coverIdx] / 1.4);
  }
  return plan.base * ageFactor(age) * COVER_MULT[coverIdx];
}

export function familyPrice(
  plan: PlanDefinition,
  adults: number[],
  childrenCount: number,
  city: string,
  coverIdx: number
): { yearly: number; monthly: number; isQuoted: boolean } {
  const safeAdults = adults.length > 0 ? adults : [34];
  const sorted = [...safeAdults].sort((a, b) => b - a);
  let total = 0;
  sorted.forEach((age, i) => {
    total += indivPrice(plan, age, coverIdx) * (i === 0 ? 1 : 0.68);
  });
  total += childrenCount * (indivPrice(plan, 25, coverIdx) * 0.5);
  if (city === 'Another city') total *= 0.9;
  const yearly = Math.round(total / 100) * 100;
  const monthly = Math.round(yearly / 12);
  const isQuoted = Boolean(
    plan.pts &&
      (coverIdx === 0 || coverIdx === 1) &&
      safeAdults.every((a) => a >= 25 && a <= 50)
  );
  return { yearly, monthly, isQuoted };
}

export function formatInr(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function rankPlans(
  adults: number[],
  childrenCount: number,
  city: string,
  need: NeedId,
  coverIdx: number
): RankedPlan[] {
  const priced: PricedPlan[] = PLANS.map((p) => ({
    ...p,
    ...familyPrice(p, adults, childrenCount, city, coverIdx),
  }));

  const mc = Math.max(...priced.map((p) => p.claimsRatio));
  const mp = Math.min(...priced.map((p) => p.yearly));

  return priced
    .map((p) => {
      let score: number;
      if (need === 'cost') {
        score = 0.8 * (mp / p.yearly) + 0.2 * (p.claimsRatio / mc);
      } else if (need === 'claims') {
        score = 0.85 * (p.claimsRatio / mc) + 0.15 * (mp / p.yearly);
      } else {
        score = 0.6 * (p.claimsRatio / mc) + 0.4 * (mp / p.yearly);
        if (need === 'mat' && p.tags.includes('mat')) score += 0.5;
        if (need === 'cond' && p.tags.includes('cond')) score += 0.5;
      }

      let why: string;
      if (need === 'cost') {
        why = `${formatInr(p.yearly)} a year is among the lowest here. Best for ${p.bestFor}.`;
      } else if (need === 'claims') {
        why = `Settles ${p.claimsRatio.toFixed(2)}% of claims, one of the higher rates here. Best for ${p.bestFor}.`;
      } else if (need === 'mat') {
        why = p.tags.includes('mat')
          ? `Includes maternity cover. Best for ${p.bestFor}.`
          : `Strong overall, but check maternity waiting periods. Best for ${p.bestFor}.`;
      } else {
        why = p.tags.includes('cond')
          ? `Built around long-term condition care. Best for ${p.bestFor}.`
          : `Check the waiting period for your condition first. Best for ${p.bestFor}.`;
      }

      return { ...p, score, why };
    })
    .sort((a, b) => b.score - a.score);
}

export interface LearnArticle {
  id: string;
  title: string;
  summary: string;
  readTime: string;
  sections: { heading: string; body: string }[];
}

export const LEARN_ARTICLES: LearnArticle[] = [
  {
    id: 'how-much-cover',
    title: 'How much health cover do you really need?',
    summary:
      'A practical guide to sizing your sum insured for hospital costs in Indian metros and smaller cities.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'Start with realistic hospital bills',
        body: 'In cities like Mumbai, Delhi, Bengaluru, and Gurgaon, a cardiac procedure, joint surgery, or multi-day ICU stay can easily cross ₹6–12 lakh. A ₹5 lakh base policy can be exhausted in a single admission.',
      },
      {
        heading: 'Why ₹10 lakh is a practical baseline',
        body: 'For a young couple or family of three in a metro city, ₹10 lakh provides meaningful room for major procedures without pushing the yearly premium out of reach. Moving from ₹5 lakh to ₹10 lakh usually raises the premium by around 40%, not double.',
      },
      {
        heading: 'When ₹15–25 lakh makes sense',
        body: 'If you have parents above 55, live in a Tier-1 city, or want protection against two hospitalisations in the same policy year, consider ₹15 lakh or ₹25 lakh—or look for plans that restore or refill your cover automatically after a claim.',
      },
    ],
  },
  {
    id: 'clauses-that-change-claim',
    title: 'Waiting periods, co-pay and room rent: the three clauses that change your claim',
    summary:
      'How three lines in your policy wording can quietly reduce what the insurer pays out.',
    readTime: '5 min read',
    sections: [
      {
        heading: '1. Room-rent limits cause proportionate deductions',
        body: 'If your policy caps room rent at 1% of sum insured (₹5,000/day on a ₹5 lakh plan) and you pick a ₹10,000/day room, insurers often cut every linked bill—surgeon fees, diagnostics, OT charges—by 50%, not just the room difference. Look for "No room-rent restriction" or "Single private AC room".',
      },
      {
        heading: '2. Co-pay means sharing every bill',
        body: 'A 20% co-pay requires you to pay 20% of every approved claim out of pocket. Co-pay clauses are common in senior-citizen policies or zone-based upgrades when treated in a metro hospital.',
      },
      {
        heading: '3. Waiting periods matter when switching',
        body: 'Most policies carry a 30-day initial wait, 24 months for specified procedures (cataract, hernia, knee replacement), and 24–36 months for pre-existing diseases. When porting an existing policy, ensure your accrued waiting-period credit transfers cleanly.',
      },
    ],
  },
  {
    id: 'individual-vs-floater',
    title: 'Individual vs family floater',
    summary:
      'When a shared family plan makes sense, and when parents are better off on their own policy.',
    readTime: '4 min read',
    sections: [
      {
        heading: 'How a family floater prices everyone',
        body: 'In a floater, everyone shares one sum insured. Insurers price the policy primarily around the oldest member’s age, with smaller additions for younger adults and children.',
      },
      {
        heading: 'Keep parents on a separate policy',
        body: 'Adding a 62-year-old parent onto a floater with a 32-year-old couple drives up the entire family’s premium and risks one parent’s hospitalisation draining the shared cover for everyone else.',
      },
      {
        heading: 'When a floater wins',
        body: 'For two adults in their 20s–40s and young children, a single family floater keeps administration simple and usually costs less per person than separate individual plans.',
      },
    ],
  },
  {
    id: 'reading-a-schedule',
    title: 'How to read your policy schedule in two minutes',
    summary:
      'Where to find your sum insured, room-rent cap, co-pay, and waiting period dates on page one.',
    readTime: '3 min read',
    sections: [
      {
        heading: 'Look at the summary table first',
        body: 'Page 1 of your policy schedule lists the insured members, sum insured, cumulative bonus, and total annual premium including 18% GST.',
      },
      {
        heading: 'Check the Special Conditions / Endorsements box',
        body: 'Any member-specific co-pay, permanent exclusion, or loading applied during underwriting appears in the Endorsements or Special Conditions box—never skip those lines.',
      },
    ],
  },
];

export interface FaqItem {
  question: string;
  answer: string;
  extra?: boolean;
}

export const FAQS: FaqItem[] = [
  {
    question: 'Do I need to sign up?',
    answer:
      'No. You can see ranked plans, yearly prices and comparisons without creating an account or entering your phone number.',
  },
  {
    question: 'Why do you ask for everyone’s age?',
    answer:
      'Each person’s age affects the total premium, not just the oldest member. Adding everyone gives you a much closer estimate.',
  },
  {
    question: 'Are the prices exact?',
    answer:
      'Prices are indicative. Some are insurer-quoted rates for specific ages and cover amounts; others are scaled estimates. Your exact price comes from the insurer after underwriting.',
  },
  {
    question: 'What happens to the policy I upload?',
    answer:
      'It is read once to extract your insurer, plan, cover and premium, and is not stored anywhere.',
  },
  {
    question: 'Why are parents priced differently?',
    answer:
      'Health insurance premiums rise sharply with age. Putting parents on their own separate policy is often cheaper than combining them with younger family members.',
  },
  {
    question: 'Where do claim settlement ratios come from?',
    answer:
      'Claim settlement ratios shown are insurer-level figures for FY 2025–26 as published by PolicyX.',
    extra: true,
  },
  {
    question: 'Does Policy Lens earn commissions if I buy?',
    answer:
      'No. Policy Lens by Aldun does not accept commissions from insurers to rank plans higher or steer recommendations.',
    extra: true,
  },
];
