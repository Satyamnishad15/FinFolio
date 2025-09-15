//import yahooFinance from 'yahoo-finance2'; // If using ESM
const yahooFinance = require('yahoo-finance2').default; // If using CommonJS

const getHistoricalData = async () => {
  try {
    const symbol = 'AAPL'; // Example: Apple Inc.
    const queryOptions = {
      period1: '2023-01-01',   // Start date (ISO string or Date object)
      period2: '2023-01-30',   // End date
      interval: '1d'           // Options: '1d', '1wk', '1mo'
    };

    const result = await yahooFinance.historical(symbol, queryOptions);
    console.log({
      companySmbol: symbol,
      historicalData: result
    });
  } catch (error) {
    console.error('Error fetching historical data:', error);
  }
};

getHistoricalData();
