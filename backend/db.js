const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const client = new MongoClient(uri);

let db;

async function connectDB() {
  if (!db) {
    await client.connect();
    db = client.db("events_app");
    console.log("Connected to MongoDB (events_app)");
  }
  return db;
}

module.exports = connectDB;
