/**
 * Franchise Profiles and Dynamic Data Store
 * Generates fully customized, realistic datasets for each Home Services Franchise,
 * ensuring complete uniqueness across KPIs, Funnels, Drivers, Agent Contributions, and Logs.
 */

export interface KPIItem {
  label: string;
  value: string;
  trend: string;
  isUp: boolean;
  raw: string;
  history: number[];
  driver: string;
  projection: number[];
}

export interface FunnelStage {
  lead: number;
  visit: number;
  quote: number;
  sale: number;
}

export interface AgentContribution {
  name: string;
  contribution: number;
}

export interface DriverDetail {
  revenueLift: number;
  roi: number;
  agents: AgentContribution[];
}

export interface ActionLog {
  text: string;
  category: 'Lead' | 'Sales' | 'Analytics';
  source: string;
  zip: string;
  time: string;
}

export const FRANCHISES = [
  'The Cleaning Authority',
  'Junkluggers',
  'Homewatch CareGivers',
  'Mosquito Squad',
  'Lawn Squad',
  'DoodyCalls',
  'Woofies',
  'Monster Tree Service',
  'Screenmobile',
  'One Hour Heating & Air',
  'Benjamin Franklin Plumbing',
  'Mister Sparky',
  'DryMedic',
  'Stop Restoration',
  'ASP Pool Co'
];

// Helper to hash string deterministically
function getHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

// Generate brand-specific multipliers
export function getFranchiseProfile(franchise: string) {
  const hash = getHash(franchise);
  
  // Custom archetypes
  let archetype = 'General';
  let leadBase = 120;
  let convBase = 30; // 30%
  let cacBase = 320;
  let revBase = 85; // $85k
  let primeSource = 'Meta';
  let secSource = 'TikTok';
  let serviceKeyword = 'service';

  if (franchise.includes('Cleaning') || franchise === 'DoodyCalls' || franchise === 'Woofies') {
    archetype = 'Recurring Cleaning';
    leadBase = 150 + (hash % 40); // 150-190
    convBase = 35 + (hash % 10);  // 35-45%
    cacBase = 180 + (hash % 50);   // $180-$230
    revBase = 90 + (hash % 30);    // $90k-$120k
    primeSource = 'Meta';
    secSource = 'Referral';
    serviceKeyword = franchise === 'Woofies' ? 'pet care appointment' : franchise === 'DoodyCalls' ? 'yard waste removal' : 'weekly house cleaning';
  } else if (franchise.includes('Lawn') || franchise.includes('Mosquito') || franchise.includes('Tree')) {
    archetype = 'Outdoor Care';
    leadBase = 110 + (hash % 30);  // 110-140
    convBase = 25 + (hash % 8);    // 25-33%
    cacBase = 220 + (hash % 40);   // $220-$260
    revBase = 65 + (hash % 20);    // $65k-$85k
    primeSource = 'TikTok';
    secSource = 'Meta';
    serviceKeyword = franchise.includes('Lawn') ? 'lawn fertilizer application' : franchise.includes('Mosquito') ? 'barrier spray treatment' : 'stump grinding work';
  } else if (franchise.includes('Heating') || franchise.includes('Plumbing') || franchise.includes('Sparky') || franchise.includes('Medic') || franchise.includes('Restoration')) {
    archetype = 'Emergency High Ticket';
    leadBase = 55 + (hash % 20);   // 55-75
    convBase = 50 + (hash % 15);   // 50-65% (extremely high conversion for emergency dispatch)
    cacBase = 420 + (hash % 100);  // $420-$520 (competitive emergency search words)
    revBase = 140 + (hash % 60);   // $140k-$200k
    primeSource = 'Direct';
    secSource = 'Meta';
    serviceKeyword = franchise.includes('Heating') ? 'furnace replacement draft' : franchise.includes('Plumbing') ? 'leak inspection dispatch' : franchise.includes('Sparky') ? 'electrical panel panel diagnostic' : 'water extraction truck dispatched';
  } else if (franchise.includes('CareGivers')) {
    archetype = 'Long Term Care';
    leadBase = 45 + (hash % 15);   // 45-60
    convBase = 40 + (hash % 8);    // 40-48%
    cacBase = 580 + (hash % 120);  // $580-$700 (high consideration search keywords)
    revBase = 220 + (hash % 80);   // $220k-$300k
    primeSource = 'Referral';
    secSource = 'Direct';
    serviceKeyword = 'live-in caregiver intake assessment';
  } else {
    // Brand custom defaults
    archetype = 'Property Preservation';
    leadBase = 80 + (hash % 30);   // 80-110
    convBase = 28 + (hash % 10);   // 28-38%
    cacBase = 280 + (hash % 60);   // $280-$340
    revBase = 75 + (hash % 25);    // $75k-$100k
    primeSource = hash % 2 === 0 ? 'Meta' : 'TikTok';
    secSource = 'Referral';
    serviceKeyword = 'on-site quote estimate';
  }

  return {
    archetype,
    leadBase,
    convBase,
    cacBase,
    revBase,
    primeSource,
    secSource,
    serviceKeyword,
    hash
  };
}

// 1. DYNAMIC KPIs
export function getFranchiseKPIs(franchise: string): KPIItem[] {
  const p = getFranchiseProfile(franchise);
  const hash = p.hash;

  // Leads Month
  const leadVal = p.leadBase;
  const leadPrev = Math.round(leadVal * 0.9);
  const leadTrend = `+${Math.round(((leadVal - leadPrev) / leadPrev) * 100)}%`;
  const leadHistory = [
    Math.round(leadVal * 0.8),
    Math.round(leadVal * 0.86),
    Math.round(leadVal * 0.82),
    Math.round(leadVal * 0.92),
    Math.round(leadVal * 0.9),
    Math.round(leadVal * 0.94),
    leadVal
  ];
  const leadProj = [
    Math.round(leadVal * 1.05),
    Math.round(leadVal * 1.08),
    Math.round(leadVal * 1.12),
    Math.round(leadVal * 1.15)
  ];

  // Conversion
  const convVal = p.convBase;
  const convPrev = convVal + (hash % 2 === 0 ? 2 : -2);
  const convIsUp = convVal > convPrev;
  const convTrend = `${convIsUp ? '+' : ''}${convVal - convPrev}%`;
  const convHistory = [
    convVal + 4,
    convVal + 3,
    convVal + 1,
    convPrev,
    convPrev,
    convVal,
    convVal
  ];
  const convProj = [
    convVal + (hash % 2 === 0 ? 1 : 0),
    convVal + 1,
    convVal + (hash % 2 === 0 ? 2 : 1),
    convVal + 2
  ];

  // New Clients
  const clientsVal = Math.round(leadVal * (convVal / 100));
  const clientsPrev = Math.round(leadPrev * (convPrev / 100));
  const clientsTrend = `+${Math.max(1, Math.round(((clientsVal - clientsPrev) / (clientsPrev || 1)) * 100))}%`;
  const clientsHistory = leadHistory.map((lh, idx) => {
    const ratio = convHistory[idx] ? (convHistory[idx] / 100) : 0.3;
    return Math.round(lh * ratio);
  });
  const clientsProj = leadProj.map((lp, idx) => {
    const ratio = convProj[idx] ? (convProj[idx] / 100) : 0.35;
    return Math.round(lp * ratio);
  });

  // CAC
  const cacVal = p.cacBase;
  const cacPrev = Math.round(cacVal * 1.08); // CAC going down is good!
  const cacTrend = `-${Math.round(((cacPrev - cacVal) / cacPrev) * 100)}%`;
  const cacHistory = [
    Math.round(cacVal * 1.18),
    Math.round(cacVal * 1.14),
    Math.round(cacVal * 1.12),
    Math.round(cacVal * 1.09),
    Math.round(cacVal * 1.06),
    Math.round(cacVal * 1.03),
    cacVal
  ];
  const cacProj = [
    Math.round(cacVal * 0.98),
    Math.round(cacVal * 0.96),
    Math.round(cacVal * 0.95),
    Math.round(cacVal * 0.93)
  ];

  // Revenue
  const revVal = p.revBase;
  const revPrev = Math.round(revVal * 0.88);
  const revTrend = `+${Math.round(((revVal - revPrev) / revPrev) * 100)}%`;
  const revHistory = [
    Math.round(revVal * 0.8),
    Math.round(revVal * 0.83),
    Math.round(revVal * 0.85),
    Math.round(revVal * 0.88),
    Math.round(revVal * 0.91),
    Math.round(revVal * 0.95),
    revVal
  ];
  const revProj = [
    Math.round(revVal * 1.04),
    Math.round(revVal * 1.09),
    Math.round(revVal * 1.13),
    Math.round(revVal * 1.18)
  ];

  const driverMessages = {
    'Recurring Cleaning': 'Driven by recurring subscription renewals and high advocacy loops.',
    'Outdoor Care': 'Highly impacted by seasonal service schedules and geofence bids.',
    'Emergency High Ticket': 'Driven by immediate text automation and extreme priority routing.',
    'Long Term Care': 'Highly dependent on reputation referral trust networks.',
    'General': 'Driven by optimized Meta & TikTok local campaign ad efficiency.'
  };

  const currentDriverMsg = driverMessages[p.archetype as keyof typeof driverMessages] || driverMessages['General'];

  return [
    {
      label: "Leads/Month",
      value: String(leadVal),
      trend: leadTrend,
      isUp: true,
      raw: `Last Period: ${leadPrev}`,
      history: leadHistory,
      driver: currentDriverMsg,
      projection: leadProj
    },
    {
      label: "Appt. Conversion",
      value: `${convVal}%`,
      trend: convTrend,
      isUp: convIsUp,
      raw: `Last Period: ${convPrev}%`,
      history: convHistory,
      driver: 'Optimized by instant conversational AI outreach.',
      projection: convProj
    },
    {
      label: "New Clients",
      value: String(clientsVal),
      trend: clientsTrend,
      isUp: true,
      raw: `Last Period: ${clientsPrev}`,
      history: clientsHistory,
      driver: 'Leveraged by strategic agent-led referral campaigns.',
      projection: clientsProj
    },
    {
      label: "Blended CAC",
      value: `$${cacVal}`,
      trend: cacTrend,
      isUp: false, // down is good, red means trend is negative
      raw: `Last Period: $${cacPrev}`,
      history: cacHistory,
      driver: 'Decreased on account of precise localized search bids.',
      projection: cacProj
    },
    {
      label: "Monthly Revenue",
      value: `$${revVal}k`,
      trend: revTrend,
      isUp: true,
      raw: `Last Period: $${revPrev}k`,
      history: revHistory,
      driver: `Influenced by highly optimized local ${p.archetype.toLowerCase()} contracts.`,
      projection: revProj
    }
  ];
}

// 2. DYNAMIC GEOSPATIAL FUNNEL VOLUME PER ZIP
const ZIP_CODES = ['75093', '75025', '75024', '75033', '75034', '75035', '75019', '75022', '75028', '75063', '75007', '75010'];

export function getFranchiseFunnelData(franchise: string) {
  const p = getFranchiseProfile(franchise);
  const scale = p.leadBase / 100; // Base index
  const convFactor = p.convBase / 30; // Scale the conversions

  const funnel: Record<string, FunnelStage> = {};
  const targets: Record<string, FunnelStage> = {};

  ZIP_CODES.forEach((zip, index) => {
    const zipHash = getHash(zip + franchise);
    
    // Create base weights for zip codes
    const baseLead = Math.round((40 + (zipHash % 50)) * scale);
    const baseVisit = Math.round(baseLead * 0.78 * (0.9 + (zipHash % 4) / 20));
    const baseQuote = Math.round(baseVisit * 0.75 * convFactor * (0.85 + (zipHash % 3) / 20));
    const baseSale = Math.round(baseQuote * 0.8 * convFactor * (0.8 + (zipHash % 3) / 20));

    funnel[zip] = {
      lead: Math.max(10, baseLead),
      visit: Math.max(8, baseVisit),
      quote: Math.max(6, baseQuote),
      sale: Math.max(4, baseSale)
    };

    targets[zip] = {
      lead: Math.round(Math.max(12, baseLead * 1.15)),
      visit: Math.round(Math.max(10, baseVisit * 1.18)),
      quote: Math.round(Math.max(8, baseQuote * 1.2)),
      sale: Math.round(Math.max(5, baseSale * 1.25))
    };
  });

  return { funnel, targets };
}

// 3. DYNAMIC REVENUE DRIVERS & AGENTS PER ZIP
export function getFranchiseRevenueDrivers(franchise: string): Record<string, Record<string, DriverDetail>> {
  const p = getFranchiseProfile(franchise);
  const scale = p.revBase / 75; // Normalize scale multiplier

  const sources = ['Meta', 'TikTok', 'Referral', 'Direct'];
  const drivers: Record<string, Record<string, DriverDetail>> = {};

  ZIP_CODES.forEach((zip) => {
    drivers[zip] = {};
    const zipHash = getHash(zip + franchise);

    sources.forEach((source) => {
      // Base calculation
      let mult = 1.0;
      if (source === p.primeSource) mult = 1.45;
      else if (source === p.secSource) mult = 1.2;
      else if (source === 'Direct') mult = 0.6;
      else mult = 0.8;

      let baseLift = Math.round((200 + (zipHash % 400)) * scale * mult);
      let baseRoi = Number((15 + (zipHash % 30) + (mult * 5)).toFixed(1));

      // Build out specific Agent shares
      let agentsList: AgentContribution[] = [];
      if (source === 'Meta') {
        agentsList = [
          { name: 'Acquisition Agent', contribution: Math.round(baseLift * 0.65) },
          { name: 'Analytics Agent', contribution: Math.round(baseLift * 0.35) }
        ];
      } else if (source === 'TikTok') {
        agentsList = [
          { name: 'Lead Response Agent', contribution: Math.round(baseLift * 0.7) },
          { name: 'Acquisition Agent', contribution: Math.round(baseLift * 0.3) }
        ];
      } else if (source === 'Referral') {
        agentsList = [
          { name: 'Review & Advocacy Agent', contribution: Math.round(baseLift * 0.8) },
          { name: 'Lead Response Agent', contribution: Math.round(baseLift * 0.2) }
        ];
      } else { // Direct
        agentsList = [
          { name: 'Lead Response Agent', contribution: Math.round(baseLift * 0.6) },
          { name: 'Analytics Agent', contribution: Math.round(baseLift * 0.4) }
        ];
      }

      drivers[zip][source] = {
        revenueLift: baseLift,
        roi: baseRoi,
        agents: agentsList
      };
    });
  });

  return drivers;
}

// 4. DYNAMIC LEAD DENSITY (FOR HEATMAP)
export interface ZipDensityItem {
  zip: string;
  val: number;
}

export function getFranchiseLeadDensity(franchise: string) {
  const p = getFranchiseProfile(franchise);
  const scale = p.leadBase / 100;

  const zipDataList: ZipDensityItem[] = [];
  const zipDriverBreakdownList: Record<string, { driver: string; count: number }[]> = {};

  ZIP_CODES.forEach((zip) => {
    const zipHash = getHash(zip + franchise);
    const densityVal = Math.round((30 + (zipHash % 60)) * scale);
    zipDataList.push({ zip, val: densityVal });

    // Partition counts across sources matching premium preferences
    let primeShare = 0.45;
    let secShare = 0.30;
    let refShare = 0.15;
    let dirShare = 0.10;

    if (p.primeSource === 'TikTok') { primeShare = 0.15; secShare = 0.50; }
    else if (p.primeSource === 'Referral') { primeShare = 0.15; refShare = 0.55; }
    else if (p.primeSource === 'Direct') { primeShare = 0.20; dirShare = 0.45; }

    zipDriverBreakdownList[zip] = [
      { driver: 'Meta', count: Math.round(densityVal * primeShare) },
      { driver: 'TikTok', count: Math.round(densityVal * secShare) },
      { driver: 'Referral', count: Math.round(densityVal * refShare) },
      { driver: 'Direct', count: Math.round(densityVal * dirShare) }
    ];
  });

  return {
    zipData: zipDataList,
    zipDriverBreakdown: zipDriverBreakdownList
  };
}

// 5. DYNAMIC RECENT ACTIONS
export function getFranchiseRecentActions(franchise: string, geoFilter: string[]): ActionLog[] {
  const p = getFranchiseProfile(franchise);
  const zips = geoFilter.length > 0 ? geoFilter : ZIP_CODES;
  const hash = p.hash;

  const actionTemplates = [
    {
      text: `Acquisition Agent: Active local campaign refresh on Meta targeting high density zones.`,
      category: 'Sales' as const,
      source: 'Meta'
    },
    {
      text: `Lead Response Agent: Sent automated SMS scheduler following ${p.serviceKeyword} interest.`,
      category: 'Lead' as const,
      source: 'TikTok'
    },
    {
      text: `Analytics Agent: Live conversion report generated matching ${p.archetype} baseline metrics.`,
      category: 'Analytics' as const,
      source: p.primeSource
    },
    {
      text: `Review & Advocacy Agent: Loop initiated for positive reviews following service completions.`,
      category: 'Lead' as const,
      source: 'Referral'
    },
    {
      text: `Acquisition Agent: Budget auto-allocated to higher performing Google maps neighborhood vectors.`,
      category: 'Sales' as const,
      source: p.secSource
    }
  ];

  const list: ActionLog[] = [];
  for (let i = 0; i < 5; i++) {
    const tIdx = (hash + i) % actionTemplates.length;
    const template = actionTemplates[tIdx];
    const zIdx = (hash * i + 3) % zips.length;
    const zipCode = zips[zIdx];
    const minsAgo = 3 + (i * 14);

    list.push({
      text: template.text,
      category: template.category,
      source: template.source,
      zip: zipCode,
      time: minsAgo > 60 ? `${Math.floor(minsAgo / 60)}h ago` : `${minsAgo}m ago`
    });
  }

  return list;
}
