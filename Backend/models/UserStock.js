const mongoose = require('mongoose')

const Schema = mongoose.Schema

const UserStockSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true 
    },
    stocks: {
        type: [String]
    }

});

const UserStockModel = mongoose.model('userStocks', UserStockSchema);

module.exports = UserStockModel;
