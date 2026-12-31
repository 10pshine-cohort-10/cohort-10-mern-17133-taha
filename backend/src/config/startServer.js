export const startServer = (app, port, logger) => {
  app.listen(port, (error) => {
    if (error) {
      logger.fatal({ err: error }, "Server startup failed");
      process.exit(1);
      return;
    }

    logger.info(`Server started on port ${port}`);
  });
};