import { expect } from "chai";
import sinon from "sinon";
import logger from "../../src/config/logger.js";
import errorHandler from "../../src/Middleware/errorHandler.js";

describe("Global Error Handler", function () {
  let sandbox;
  let req;
  let res;
  let next;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    req = {
      method: "POST",
      originalUrl: "/api/notes",
    };

    res = {
      headersSent: false,
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };

    next = sandbox.stub();
    sandbox.stub(logger, "error");
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should handle malformed JSON errors", function () {
    const error = {
      type: "entity.parse.failed",
    };

    errorHandler(error, req, res, next);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0]).to.deep.equal({
      success: false,
      message: "Invalid JSON payload",
    });
  });

  it("should not log sensitive data from parser errors", function () {
    const sensitivePassword = "SyntheticPassword123!";

    const error = {
      type: "entity.parse.failed",
      message: `Unexpected token ${sensitivePassword}`,
      stack: `SyntaxError: ${sensitivePassword}`,
      body: `{"password":${sensitivePassword}}`,
    };

    errorHandler(error, req, res, next);

    const loggedData = JSON.stringify(logger.error.firstCall.args);

    expect(loggedData).not.to.include(sensitivePassword);
    expect(loggedData).to.include("entity.parse.failed");
    expect(loggedData).to.include("Request parsing error");

    expect(res.status.calledWith(400)).to.be.true;
  });

  it("should handle oversized request body errors", function () {
    const error = {
      type: "entity.too.large",
    };

    errorHandler(error, req, res, next);

    expect(res.status.calledWith(413)).to.be.true;
    expect(res.json.firstCall.args[0]).to.deep.equal({
      success: false,
      message: "Request body too large",
    });
  });

  it("should handle unsupported charset errors", function () {
    const error = {
      type: "charset.unsupported",
    };

    errorHandler(error, req, res, next);

    expect(res.status.calledWith(415)).to.be.true;
    expect(res.json.firstCall.args[0]).to.deep.equal({
      success: false,
      message: "Unsupported request encoding or charset",
    });
  });

  it("should handle unsupported content encoding errors", function () {
    const error = {
      type: "encoding.unsupported",
    };

    errorHandler(error, req, res, next);

    expect(res.status.calledWith(415)).to.be.true;
    expect(res.json.firstCall.args[0]).to.deep.equal({
      success: false,
      message: "Unsupported request encoding or charset",
    });
  });

  it("should handle unexpected server errors", function () {
    const error = new Error("Something went wrong");

    errorHandler(error, req, res, next);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.json.firstCall.args[0]).to.deep.equal({
      success: false,
      message: "Internal Server Error",
    });
  });

  it("should log errors with request information", function () {
    const error = new Error("Database failure");

    errorHandler(error, req, res, next);

    expect(logger.error.calledOnce).to.be.true;
    expect(logger.error.firstCall.args[0]).to.include({
      method: "POST",
      url: "/api/notes",
    });
  });

  it("should pass errors to the next handler when headers have already been sent", function () {
    const error = new Error("Headers already sent");
    res.headersSent = true;

    errorHandler(error, req, res, next);

    expect(next.calledOnceWith(error)).to.be.true;
    expect(res.status.called).to.be.false;
    expect(res.json.called).to.be.false;
    expect(logger.error.called).to.be.false;
  });
});
