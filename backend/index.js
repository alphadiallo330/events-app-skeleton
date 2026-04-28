const express = require("express");
const cors = require("cors");
const authMiddleware = require("./middleware/authMiddleware");
const eventRoutes = require("./routes/events");
const recommendationRoutes = require("./routes/recommendations");
const connectionRoutes = require("./routes/connections");
const userRoutes = require("./routes/users");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/events", authMiddleware, eventRoutes);
app.use("/recommendations", authMiddleware, recommendationRoutes);
app.use("/connections", authMiddleware, connectionRoutes);
app.use("/users", authMiddleware, userRoutes);

async function startServer() {
  try {
    app.listen(5002, () => {
      console.log("Events App API running on http://localhost:5002");
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
