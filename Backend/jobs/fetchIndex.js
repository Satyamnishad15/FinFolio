const cron = require('node-cron');
const yahooFinance = require('yahoo-finance2').default;

let cache = [];
let indices = ["^NSEI", "^BSESN", "^GSPC", "^N225", "^GDAXI", "^HSI"]

const fetchIndices = async () => {
  try {
    // const nd = await yahooFinance.quote("^NSEI");
    // const sd = await yahooFinance.quote("^BSESN");
    let inData = []
    for (const indexD of indices) {
      const data = await yahooFinance.quote(indexD);
      inData.push({
        name: data.longName,
        price: data.regularMarketPrice,
        change: data.regularMarketChange,
        changePercent: data.regularMarketChangePercent
      })

    }
    cache = inData;
    console.log(`[${new Date().toLocaleTimeString()}] Cache updated`);
  } catch (err) {
    console.error('Error fetching indices:', err.message);
  }
};
if (process.env.KILL_SWITCH == 0) {

  fetchIndices()

  // every 10 minutes
  cron.schedule('*/10 * * * *', fetchIndices);
} else {
  cache.push(
    {
      name: "Nifty",
      price: 5455,
      change: 50,
      changePercent: 25
    }
  )
}

module.exports = {
  getCachedIndices: () => cache
};
