const mongoose = require('mongoose')

const MONGO_URI = process.env.MONGO_URI

mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
.then(
    ()=>{
        console.log('Mongo Connected...')
    }
).catch((err)=>{
    console.log("Error: Failed to Connect MongoDB")
    process.exit(1)
})