const yahooFinance = require('yahoo-finance2').default;
const UserStock = require("../models/UserStock");
const quoteCache = require("../utils/Cache");

const getUserStocks = async (req, res) => {
  try {
    const { email } = req.user;
    const stocksRes = await UserStock.findOne({ email });

    if (!stocksRes) {
      return res.status(404).json({ error: 'No Stock Found!!' });
    }

    const { stocks } = stocksRes;
    const fetchedStocks = [];
    const unfetchedStocks = [];


    for (const symbol of stocks) {
      const cached = quoteCache.get(symbol);
      if (cached) {
        fetchedStocks.push({
          name: cached.shortName,
          open: cached.regularMarketOpen,
          low: cached.regularMarketDayLow,
          high: cached.regularMarketDayHigh,
          symbol: cached.symbol,
          price: cached.regularMarketPrice
        });
      } else {
        unfetchedStocks.push(symbol);
      }
    }


    if (unfetchedStocks.length > 0) {
      const result = await yahooFinance.quote(unfetchedStocks);

      const fetchedArray = Array.isArray(result) ? result : [result];

      for (const item of fetchedArray) {
        fetchedStocks.push({
          name: item.shortName,
          open: item.regularMarketOpen,
          low: item.regularMarketDayLow,
          high: item.regularMarketDayHigh,
          symbol: item.symbol,
          price: item.regularMarketPrice
        });
        quoteCache.set(item.symbol, item); 
      }
    }

    res.json({ stocks: fetchedStocks });

  } catch (err) {
    console.error('Error fetching stocks:', err);
    return res.status(501).json({
      error: 'Server Error!!',
      details: err.message
    });
  }
};


const addUserStocks = async (req, res) => {
    try {
        const { email } = req.user
        const { stock } = req.body
        const stocksRes = await UserStock.findOne({ email })
        if (!stocksRes) {
            await UserStock.create({ email, stocks: [stock] })
            return res.status(200).json({ message: 'Stock Added SuccessFully' });
        } else {
            await UserStock.updateOne(
                { $addToSet: { stocks: stock } }
            );

            return res.status(200).json({ message: 'Stock Added SuccessFully' });
        }
    } catch (err) {
        return res.status(501).json({ error: 'Server Error!!' });
    }
}

module.exports = {
    getUserStocks,
    addUserStocks
}