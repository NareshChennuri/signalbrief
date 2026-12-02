# Data and licensing

- **Public demo = sample data.** The numbers in `app/src/lib/fixtures/sample.ts` are invented and illustrative. They are labeled as such in the UI.
- **Live mode is for the owner's private use** with their own TipRanks API key. The key stays server-side (`TIPRANKS_API_KEY`, never sent to the browser) and `.env*` files are git-ignored.
- **Before publishing live TipRanks data anywhere public,** read TipRanks' terms of service. Displaying your own private dashboard is different from redistributing their data.
- **Not financial advice.** The app summarizes signals; it makes no buy/sell recommendations.
- **No personal portfolio data** is stored or published. Demo tickers are popular large caps chosen for illustration.
