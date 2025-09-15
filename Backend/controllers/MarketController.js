// controllers/MarketController.js
const axios = require('axios');
const yahooFinance = require('yahoo-finance2').default;

const getLast30DaysQueryOptions = () => {
    const today = new Date();
    const priorDate = new Date();
    priorDate.setDate(today.getDate() - 90);
    today.setDate(today.getDate()-1)

    const formatDate = (date) => {
        // Converts to YYYY-MM-DD
        return date.toISOString().split('T')[0];
    };

    return {
        period1: formatDate(priorDate), 
        period2: formatDate(today),     
        interval: '1d'
    };
};


const getStockInfoYahoo = async (req, res) => {
  const yahooFinance = require('yahoo-finance2').default;
  const { symbol } = req.params;

  if (!symbol) {
    return res.status(400).json({ error: 'Symbol is required' });
  }

  try {

    const quote = await yahooFinance.quote(symbol);
    const result = await yahooFinance.quoteSummary(symbol, {
        modules: ['summaryProfile',] // ✅ valid modules
    });

    res.json({
      name: quote.longName || quote.shortName,
      symbol: quote.symbol,
      exchange: quote.fullExchangeName,
      sector: result.summaryProfile.sector || 'N/A',
      industry: result.summaryProfile.industry || 'N/A',
      MarketCapitalization: quote.marketCap,
      peRatio: quote.trailingPE,
      dividendYield: quote.dividendYield,
      description: result.summaryProfile.longBusinessSummary,

      // Additional metrics
      open: quote.regularMarketOpen,
      close: quote.regularMarketPreviousClose,
      dayHigh: quote.regularMarketDayHigh,
      dayLow: quote.regularMarketDayLow,
      weekHigh: quote.fiftyTwoWeekHigh,
      weekLow: quote.fiftyTwoWeekLow,
      volume: quote.regularMarketVolume,
      percentChange: quote.regularMarketChangePercent,
    });
  } catch (err) {
    console.error('Yahoo Finance error:', err.message);
    res.status(500).json({ error: 'Server Error' });
  }
};

const chartPull = async (req, res) => {
  try {
    const {symbol} = req.body
    const chart = await yahooFinance.chart(symbol, getLast30DaysQueryOptions());
    res.json({chart})
  } catch (err) {
    res.status(500).json({ error: 'Server Error' });
  }
}

const financialData = async(req, res) =>{
  try{
    const {symbol} = req.body
    const ratiosAnnualUrl = `https://financialmodelingprep.com/api/v3/ratios/${symbol}?limit=6&apikey=${process.env.FMP_API_KEY}`;
    const incomeUrl = `https://financialmodelingprep.com/api/v3/income-statement/${symbol}?limit=8&apikey=${process.env.FMP_API_KEY}`;

    const ratioRes = await axios.get(ratiosAnnualUrl)
    const incomeRes = await axios.get(incomeUrl)

    res.json({
      ratio: ratioRes.data,
      income: incomeRes.data
    })

  }catch(err){
    res.status(500).json({ error: 'Server Error',err });
  }
}

module.exports = {
  getStockInfoYahoo,
  chartPull,
  financialData
};


