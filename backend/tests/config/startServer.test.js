import { expect } from "chai";
import sinon from "sinon";
import logger from "../../src/config/logger.js";
import { startServer } from "../../src/config/startServer.js";

describe("HTTP Server Startup - startServer", function () {
  let sandbox;
  let app;
  let listenCallback;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    app = {
      listen: sandbox.stub().callsFake((port, callback) => {
        listenCallback = callback;
      }),
    };

    sandbox.stub(logger, "info");
    sandbox.stub(logger, "fatal");
    sandbox.stub(process, "exit");
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should start the server successfully", function () {
    startServer(app, 5001, logger);

    expect(app.listen.calledOnce).to.be.true;
    expect(app.listen.calledWith(5001)).to.be.true;

    listenCallback();

    expect(logger.info.calledOnceWith("Server started on port 5001")).to.be
      .true;
    expect(logger.fatal.called).to.be.false;
    expect(process.exit.called).to.be.false;
  });

  it("should handle server startup failures", function () {
    const error = new Error("Port already in use");
    error.code = "EADDRINUSE";

    startServer(app, 5001, logger);

    listenCallback(error);

    expect(logger.fatal.calledOnce).to.be.true;
    expect(logger.fatal.firstCall.args[0].err).to.equal(error);
    expect(logger.fatal.firstCall.args[1]).to.equal("Server startup failed");
    expect(process.exit.calledOnceWith(1)).to.be.true;
    expect(logger.info.called).to.be.false;
  });
});
