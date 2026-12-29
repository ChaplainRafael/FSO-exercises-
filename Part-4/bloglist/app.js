const express = require("express");
const usersRouter = require("./controllers/users");
const middleware = require("./utils/middleware");
const blogsRouter = require("./controllers/blogs");
const loginRouter = require("./controllers/login");

const app = express();

app.use(express.json());
app.use(middleware.requestLogger);
app.use(middleware.tokenExtractor);

app.use("/api/login", loginRouter);
app.use("/api/blogs", blogsRouter);
app.use("/api/users", usersRouter);

app.use(middleware.unknownEndpoint);
app.use(middleware.errorHandler);

module.exports = app;
