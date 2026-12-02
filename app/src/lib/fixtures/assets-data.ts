/**
 * A get_assets_data response in the real shape (probed 2026-12-02) with
 * INVENTED values, so the public repo redistributes no TipRanks data.
 */
export const ASSETS_DATA_RESPONSE = {
  assetsData: [
    {
      ticker: "AAA",
      companyName: "Alpha Example",
      sector: "Technology",
      stockType: "Stock",
      url: "https://www.tipranks.com/stocks/aaa",
      price: 100,
      marketCap: 1000000000,
      smartScore: 8,
      analystConsensus: "StrongBuy",
      bestAnalystConsensus: "StrongBuy",
      priceTarget: 125.5,
      priceTargetUpside: 0.255,
      peRatio: 20.5,
      dividendYield: 0.01,
      newsSentiment: 0.6,
      hedgeFundsScore: 0.8012,
      insiderScore: 0.1049,
      ytdGainPct: 12.5,
      yearlyGainPct: 15.5,
      nextEarningsDate: "2027-02-10",
      daysUntilEarnings: 70,
    },
    {
      ticker: "BBB",
      companyName: "Beta Example",
      price: 50,
      smartScore: 5,
      analystConsensus: "Buy",
      priceTarget: 49,
      priceTargetUpside: -0.02,
    },
  ],
};

/** get_technical_analysis: real shape (only the part the app reads), invented values. */
export const TECHNICAL_RESPONSE = [
  {
    ticker: "AAA",
    date: "2026-12-01T00:00:00",
    timeFrame: "Day",
    scores: {
      summaryScore: { buy: 3, neutral: 5, sell: 14, scoreScale: "StongSell" },
      oscillatorsScore: { buy: 3, neutral: 5, sell: 2, scoreScale: "Buy" },
    },
  },
];

/** get_assets_warnings: real shape, invented values. The second type is hypothetical. */
export const WARNINGS_RESPONSE = {
  assetWarnings: [
    {
      date: "2026-11-19T00:00:00",
      ticker: "AAA",
      warningTypeID: 1,
      fieldsDict: {
        stars: "4.5",
        expertName: "Pat Example",
        expertFirm: "Example Bank",
        rating: "sell",
      },
    },
    { date: "2026-11-20T00:00:00", ticker: "AAA", warningTypeID: 99, fieldsDict: {} },
  ],
};
