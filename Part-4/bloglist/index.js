const app = require("./app");
const mongoose = require("mongoose");
const config = require("./utils/config");
const logger = require("./utils/logger");

mongoose
  .connect(config.MONGODB_URI, { family: 4 })
  .then(() => {
    logger.info("Connected to MongoDB");

    app.listen(config.PORT, () => {
      logger.info(`Server running on port ${config.PORT}`);
    });
  })
  .catch((error) => {
    logger.error("Error connecting to MongoDB:", error.message);
    process.exit(1);
  });
