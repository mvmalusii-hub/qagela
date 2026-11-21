import type { PrismaClient, Category } from "@prisma/client";

type SeedMarket = {
  id: string;
  question: string;
  description: string;
  category: Category;
  yesPriceCents: number;
  closesInDays: number;
  resolutionSource: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

// 40 realistic South African markets (8 per category).
// `yesPriceCents` is the YES-share price (0-100) = implied probability %.
const markets: SeedMarket[] = [
  // --- Politics (8) ---
  {
    id: "anc-outright-majority",
    question: "Will the ANC win an outright majority in the next general election?",
    description: "Resolves YES if the ANC wins 50% or more of National Assembly seats outright at the next election.",
    category: "POLITICS",
    yesPriceCents: 42,
    closesInDays: 200,
    resolutionSource: "Independent Electoral Commission (IEC) official results",
  },
  {
    id: "gnu-intact-2026",
    question: "Will the Government of National Unity still be intact on 31 December 2026?",
    description: "Resolves YES if the GNU signatories remain in the coalition through 31 December 2026.",
    category: "POLITICS",
    yesPriceCents: 55,
    closesInDays: 41,
    resolutionSource: "Presidency of South Africa official announcements",
  },
  {
    id: "basic-income-grant-2027",
    question: "Will South Africa legislate a basic income grant by the end of 2027?",
    description: "Resolves YES if a bill establishing a basic income grant is signed into law by 31 December 2027.",
    category: "POLITICS",
    yesPriceCents: 30,
    closesInDays: 406,
    resolutionSource: "Parliament of South Africa / Government Gazette",
  },
  {
    id: "nhi-implemented-2028",
    question: "Will the National Health Insurance be fully implemented by the end of 2028?",
    description: "Resolves YES if the NHI is operational as the sole purchaser of health services by 31 December 2028.",
    category: "POLITICS",
    yesPriceCents: 25,
    closesInDays: 770,
    resolutionSource: "Department of Health / NHI Fund",
  },
  {
    id: "eff-above-5-pct",
    question: "Will the EFF remain above 5% of the national vote in the next election?",
    description: "Resolves YES if the EFF wins more than 5% of the national vote at the next election.",
    category: "POLITICS",
    yesPriceCents: 58,
    closesInDays: 200,
    resolutionSource: "Independent Electoral Commission (IEC) official results",
  },
  {
    id: "ramaphosa-president-2026",
    question: "Will Cyril Ramaphosa still be President on 31 December 2026?",
    description: "Resolves YES if Cyril Ramaphosa is still the President of South Africa on 31 December 2026.",
    category: "POLITICS",
    yesPriceCents: 65,
    closesInDays: 41,
    resolutionSource: "Presidency of South Africa",
  },
  {
    id: "vote-no-confidence-2026",
    question: "Will a vote of no confidence in the President succeed in 2026?",
    description: "Resolves YES if a motion of no confidence in the President is passed by the National Assembly in 2026.",
    category: "POLITICS",
    yesPriceCents: 18,
    closesInDays: 150,
    resolutionSource: "Parliament of South Africa",
  },
  {
    id: "election-2029-on-time",
    question: "Will the next national election be held on schedule in 2029?",
    description: "Resolves YES if the next national election is held in 2029 as scheduled.",
    category: "POLITICS",
    yesPriceCents: 80,
    closesInDays: 1000,
    resolutionSource: "Independent Electoral Commission (IEC)",
  },

  // --- Economy (8) ---
  {
    id: "sarb-rate-cut-q1-2026",
    question: "Will the SARB cut the repo rate again in Q1 2026?",
    description: "Resolves YES if the SARB reduces the repo rate at least once between 1 January and 31 March 2026.",
    category: "ECONOMY",
    yesPriceCents: 60,
    closesInDays: 100,
    resolutionSource: "SARB Monetary Policy Committee statement",
  },
  {
    id: "cpi-below-4p5-2026",
    question: "Will headline CPI fall below 4.5% during 2026?",
    description: "Resolves YES if any Stats SA headline CPI print in 2026 comes in below 4.5% year-on-year.",
    category: "ECONOMY",
    yesPriceCents: 45,
    closesInDays: 210,
    resolutionSource: "Statistics South Africa (Stats SA) CPI release",
  },
  {
    id: "zar-below-r18-2026",
    question: "Will the rand strengthen below R18.00/USD at any point in 2026?",
    description: "Resolves YES if USD/ZAR trades below 18.00 at any point during 2026.",
    category: "ECONOMY",
    yesPriceCents: 48,
    closesInDays: 210,
    resolutionSource: "SARB / market data (LSEG)",
  },
  {
    id: "no-loadshedding-2026",
    question: "Will Eskom complete 2026 without any load-shedding?",
    description: "Resolves YES if no load-shedding is implemented for the full 2026 calendar year.",
    category: "ECONOMY",
    yesPriceCents: 70,
    closesInDays: 41,
    resolutionSource: "Eskom / CSIR energy data",
  },
  {
    id: "gdp-growth-1p5-2026",
    question: "Will South Africa's GDP growth exceed 1.5% in 2026?",
    description: "Resolves YES if annual real GDP growth for 2026 exceeds 1.5%.",
    category: "ECONOMY",
    yesPriceCents: 40,
    closesInDays: 250,
    resolutionSource: "Stats SA GDP release",
  },
  {
    id: "unemployment-below-30-2026",
    question: "Will the official unemployment rate fall below 30% in 2026?",
    description: "Resolves YES if any QLFS print in 2026 shows unemployment below 30%.",
    category: "ECONOMY",
    yesPriceCents: 35,
    closesInDays: 300,
    resolutionSource: "Stats SA Quarterly Labour Force Survey",
  },
  {
    id: "repo-rate-hold-h1-2026",
    question: "Will the SARB hold the repo rate unchanged through H1 2026?",
    description: "Resolves YES if the repo rate is unchanged over the first half of 2026.",
    category: "ECONOMY",
    yesPriceCents: 30,
    closesInDays: 150,
    resolutionSource: "SARB Monetary Policy Committee statements",
  },
  {
    id: "petrol-below-r20-2026",
    question: "Will 95-octane petrol retail for under R20/litre in 2026?",
    description: "Resolves YES if the inland retail price of 95-octane petrol falls below R20/litre in 2026.",
    category: "ECONOMY",
    yesPriceCents: 55,
    closesInDays: 200,
    resolutionSource: "Department of Mineral Resources & Energy (DMRE)",
  },
  // --- Sport (8) ---
  {
    id: "springboks-rwc-2027",
    question: "Will the Springboks win the 2027 Rugby World Cup?",
    description: "Resolves YES if South Africa wins the 2027 Rugby World Cup final.",
    category: "SPORT",
    yesPriceCents: 55,
    closesInDays: 330,
    resolutionSource: "World Rugby official results",
  },
  {
    id: "sa-team-urc-2026",
    question: "Will a South African team win the United Rugby Championship in 2026?",
    description: "Resolves YES if any SA franchise wins the 2025/26 United Rugby Championship title.",
    category: "SPORT",
    yesPriceCents: 40,
    closesInDays: 200,
    resolutionSource: "United Rugby Championship official standings",
  },
  {
    id: "proteas-cwc-2027",
    question: "Will the Proteas win the 2027 Cricket World Cup?",
    description: "Resolves YES if South Africa wins the 2027 ICC Cricket World Cup.",
    category: "SPORT",
    yesPriceCents: 25,
    closesInDays: 360,
    resolutionSource: "ICC official results",
  },
  {
    id: "chiefs-pirates-psl-2026",
    question: "Will Kaizer Chiefs or Orlando Pirates win the Betway Premiership?",
    description: "Resolves YES if Kaizer Chiefs or Orlando Pirates finish top of the 2025/26 Premiership.",
    category: "SPORT",
    yesPriceCents: 50,
    closesInDays: 150,
    resolutionSource: "Premier Soccer League official table",
  },
  {
    id: "bafana-afcon-2027",
    question: "Will Bafana Bafana qualify for the 2027 Africa Cup of Nations?",
    description: "Resolves YES if South Africa qualifies for the 2027 AFCON tournament.",
    category: "SPORT",
    yesPriceCents: 62,
    closesInDays: 250,
    resolutionSource: "CAF qualification standings",
  },
  {
    id: "springboks-rugby-championship-2026",
    question: "Will the Springboks win the 2026 Rugby Championship?",
    description: "Resolves YES if South Africa wins the 2026 Rugby Championship.",
    category: "SPORT",
    yesPriceCents: 45,
    closesInDays: 120,
    resolutionSource: "SANZAAR official results",
  },
  {
    id: "comrades-sa-winner-2027",
    question: "Will a South African win the Comrades Marathon in 2027?",
    description: "Resolves YES if a South African wins the men's or women's 2027 Comrades Marathon.",
    category: "SPORT",
    yesPriceCents: 70,
    closesInDays: 200,
    resolutionSource: "Comrades Marathon Association",
  },
  {
    id: "simbine-medal-2026-worlds",
    question: "Will Akani Simbine win a medal at the 2026 World Athletics Championships?",
    description: "Resolves YES if Akani Simbine wins any medal (100m/relay) at the 2026 World Championships.",
    category: "SPORT",
    yesPriceCents: 35,
    closesInDays: 250,
    resolutionSource: "World Athletics official results",
  },

  // --- Culture (8) ---
  {
    id: "tyla-grammy-2026",
    question: "Will Tyla win a Grammy Award in 2026?",
    description: "Resolves YES if Tyla wins a Grammy at the 2026 ceremony.",
    category: "CULTURE",
    yesPriceCents: 45,
    closesInDays: 70,
    resolutionSource: "Recording Academy official winners",
  },
  {
    id: "amapiano-uk-no1-2026",
    question: "Will an Amapiano track reach No. 1 on the UK Singles Chart in 2026?",
    description: "Resolves YES if an Amapiano track tops the UK Official Singles Chart at any point in 2026.",
    category: "CULTURE",
    yesPriceCents: 35,
    closesInDays: 210,
    resolutionSource: "Official Charts Company",
  },
  {
    id: "unesco-heritage-2027",
    question: "Will a new South African site be added to the UNESCO World Heritage list by 2027?",
    description: "Resolves YES if UNESCO inscribes a new South African site by the end of 2027.",
    category: "CULTURE",
    yesPriceCents: 40,
    closesInDays: 400,
    resolutionSource: "UNESCO World Heritage Committee",
  },
  {
    id: "sa-netflix-top10-2026",
    question: "Will a South African series reach the Netflix Global Top 10 in 2026?",
    description: "Resolves YES if a SA-produced series appears in Netflix's weekly Global Top 10 during 2026.",
    category: "CULTURE",
    yesPriceCents: 55,
    closesInDays: 210,
    resolutionSource: "Netflix Top 10 website",
  },
  {
    id: "sa-film-oscar-2027",
    question: "Will a South African film win an Oscar in 2027?",
    description: "Resolves YES if a South African feature wins any Academy Award at the 2027 ceremony.",
    category: "CULTURE",
    yesPriceCents: 30,
    closesInDays: 300,
    resolutionSource: "Academy Awards official results",
  },
  {
    id: "sa-artist-coachella-2027",
    question: "Will a South African artist headline Coachella in 2027?",
    description: "Resolves YES if a South African artist appears as a headliner on the 2027 Coachella lineup.",
    category: "CULTURE",
    yesPriceCents: 25,
    closesInDays: 400,
    resolutionSource: "Coachella official lineup announcement",
  },
  {
    id: "sa-comedy-netflix-2026",
    question: "Will a South African comedy special premiere on Netflix in 2026?",
    description: "Resolves YES if a new South African stand-up comedy special premieres on Netflix in 2026.",
    category: "CULTURE",
    yesPriceCents: 50,
    closesInDays: 210,
    resolutionSource: "Netflix announcements",
  },
  {
    id: "ct-jazz-fest-2027",
    question: "Will the Cape Town International Jazz Festival return in 2027?",
    description: "Resolves YES if the Cape Town International Jazz Festival is staged in 2027.",
    category: "CULTURE",
    yesPriceCents: 55,
    closesInDays: 300,
    resolutionSource: "Festival organisers' official announcement",
  },
  // --- Weather (8) ---
  {
    id: "cape-winter-rain-2026",
    question: "Will Cape Town record above-average rainfall for the 2026 winter?",
    description: "Resolves YES if the 2026 winter (Jun-Aug) rainfall in Cape Town exceeds the long-term average per SAWS.",
    category: "WEATHER",
    yesPriceCents: 45,
    closesInDays: 250,
    resolutionSource: "SAWS seasonal rainfall summary",
  },
  {
    id: "joburg-hottest-dec-2026",
    question: "Will Johannesburg record its hottest December on record in 2026?",
    description: "Resolves YES if December 2026 is Johannesburg's warmest December on record.",
    category: "WEATHER",
    yesPriceCents: 30,
    closesInDays: 41,
    resolutionSource: "SAWS climate records",
  },
  {
    id: "kzn-major-flood-2026",
    question: "Will KwaZulu-Natal experience a major flood event in the 2026 rainy season?",
    description: "Resolves YES if a disaster-level flood is declared in KZN during the 2026 rainy season.",
    category: "WEATHER",
    yesPriceCents: 50,
    closesInDays: 300,
    resolutionSource: "SAWS / Co-operative Governance & Traditional Affairs",
  },
  {
    id: "wc-water-restrictions-2026",
    question: "Will the Western Cape impose Level 4+ water restrictions in 2026?",
    description: "Resolves YES if the Western Cape imposes Level 4 or higher water restrictions at any point in 2026.",
    category: "WEATHER",
    yesPriceCents: 40,
    closesInDays: 210,
    resolutionSource: "City of Cape Town / Department of Water & Sanitation",
  },
  {
    id: "durban-wettest-month-2026",
    question: "Will Durban record its wettest month on record in 2026?",
    description: "Resolves YES if Durban records its wettest calendar month on record during 2026.",
    category: "WEATHER",
    yesPriceCents: 35,
    closesInDays: 250,
    resolutionSource: "SAWS climate records",
  },
  {
    id: "ec-severe-drought-2026",
    question: "Will the Eastern Cape experience a severe drought in 2026?",
    description: "Resolves YES if a severe drought is officially declared in the Eastern Cape during 2026.",
    category: "WEATHER",
    yesPriceCents: 45,
    closesInDays: 250,
    resolutionSource: "SAWS / Department of Water & Sanitation",
  },
  {
    id: "gauteng-snowfall-2026",
    question: "Will Gauteng record measurable snowfall in 2026?",
    description: "Resolves YES if measurable snowfall is recorded in Gauteng at any point in 2026.",
    category: "WEATHER",
    yesPriceCents: 20,
    closesInDays: 210,
    resolutionSource: "SAWS observations",
  },
  {
    id: "national-hottest-summer-2026-27",
    question: "Will the 2026/27 summer be the hottest on record nationally?",
    description: "Resolves YES if SAWS confirms the 2026/27 summer season as the hottest on record nationwide.",
    category: "WEATHER",
    yesPriceCents: 40,
    closesInDays: 350,
    resolutionSource: "SAWS seasonal climate summary",
  },
];

export async function seedMarkets(client: PrismaClient): Promise<void> {
  const now = Date.now();

  for (const m of markets) {
    const closesAt = new Date(now + m.closesInDays * DAY_MS);
    const data = {
      question: m.question,
      description: m.description,
      category: m.category,
      status: "OPEN" as const,
      yesPriceCents: m.yesPriceCents,
      noPriceCents: 100 - m.yesPriceCents,
      closesAt,
      resolutionSource: m.resolutionSource,
    };

    await client.market.upsert({
      where: { slug: m.id },
      update: data,
      create: { id: m.id, slug: m.id, ...data },
    });
  }

  const count = await client.market.count();
  const byCategory = await client.market.groupBy({
    by: ["category"],
    _count: { _all: true },
  });

  console.log(`Seeded ${count} markets.`);
  for (const row of byCategory) {
    console.log(`  - ${row.category}: ${row._count._all}`);
  }
}