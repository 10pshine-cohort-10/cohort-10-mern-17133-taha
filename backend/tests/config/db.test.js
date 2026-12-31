import { expect } from "chai";
import sinon from "sinon";
import mongoose from "mongoose";
import logger from "../../src/config/logger.js";
import { connectDB } from "../../src/config/db.js";

describe("Database Connection - connectDB", function () {
  let sandbox;
  let originalMongoURI;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    originalMongoURI = process.env.MONGO_URI;
    process.env.MONGO_URI = "mongodb://localhost:27017/test";
  });

  afterEach(function () {
    sandbox.restore();

    if (originalMongoURI === undefined) {
      delete process.env.MONGO_URI;
    } else {
      process.env.MONGO_URI = originalMongoURI;
    }
  });

  it("should connect to MongoDB successfully", async function () {
    try {
      const connectStub = sandbox.stub(mongoose, "connect").resolves();
      const logStub = sandbox.stub(logger, "info");

      await connectDB();

      expect(connectStub.calledOnce).to.be.true;
      expect(connectStub.calledWith(process.env.MONGO_URI)).to.be.true;
      expect(logStub.calledOnce).to.be.true;
    } catch (error) {
      throw error;
    }
  });

  it("should handle database connection failures", async function () {
    try {
      const error = new Error("Database connection failed");

      sandbox.stub(mongoose, "connect").rejects(error);
      const fatalStub = sandbox.stub(logger, "fatal");
      const exitStub = sandbox.stub(process, "exit");

      await connectDB();

      expect(fatalStub.calledOnce).to.be.true;
      expect(fatalStub.firstCall.args[0].err).to.equal(error);
      expect(exitStub.calledOnceWith(1)).to.be.true;
    } catch (error) {
      throw error;
    }
  });
});
