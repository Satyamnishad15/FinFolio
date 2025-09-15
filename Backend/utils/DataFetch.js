const yahooFinance = require('yahoo-finance2').default;

const getLast30DaysQueryOptions = () => {
    const today = new Date();
    const priorDate = new Date();
    priorDate.setDate(today.getDate() - 65);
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

const getHistoricalData = async (symbol) => {
    try {

        const result = await yahooFinance.historical(symbol, getLast30DaysQueryOptions());
        const data = {
            companySymbol: symbol,
            historicalData: result
        }

        return data


    } catch (error) {
        console.error('Error fetching historical data:', error);
    }
};

module.exports = getHistoricalData