import { expect } from "chai";
import sinon from "sinon";
import jwt from "jsonwebtoken";
import User from "../../src/models/User.js";
import middleware from "../../src/Middleware/UserMiddleware.js";

describe("User Middleware", function () {
  let sandbox;
  let req;
  let res;
  let next;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    req = {
      cookies: {
        token: "valid-token",
      },
    };

    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };

    next = sandbox.stub();
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should authenticate a user successfully", async function () {
    const user = {
      _id: "507f1f77bcf86cd799439011",
      email: "taha@example.com",
    };

    sandbox.stub(jwt, "verify").returns({
      id: user._id,
    });

    sandbox.stub(User, "findById").resolves(user);

    await middleware(req, res, next);

    expect(req.user).to.deep.equal({
      id: user._id,
      email: user.email,
    });

    expect(next.calledOnce).to.be.true;
    expect(res.status.called).to.be.false;
  });

  it("should reject requests without a token", async function () {
    req.cookies = {};

    await middleware(req, res, next);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Unauthorized");
    expect(next.called).to.be.false;
  });

  it("should reject invalid JWT tokens", async function () {
    sandbox
      .stub(jwt, "verify")
      .throws(new jwt.JsonWebTokenError("Invalid token"));

    await middleware(req, res, next);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Invalid or expired token",
    );
    expect(next.called).to.be.false;
  });

  it("should reject expired JWT tokens", async function () {
    sandbox
      .stub(jwt, "verify")
      .throws(new jwt.TokenExpiredError("jwt expired", new Date()));

    await middleware(req, res, next);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Invalid or expired token",
    );
    expect(next.called).to.be.false;
  });

  it("should reject when decoded token is missing", async function () {
    sandbox.stub(jwt, "verify").returns(null);

    await middleware(req, res, next);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Unauthorized");
    expect(next.called).to.be.false;
  });

  it("should reject when the user no longer exists", async function () {
    sandbox.stub(jwt, "verify").returns({
      id: "507f1f77bcf86cd799439011",
    });

    sandbox.stub(User, "findById").resolves(null);

    await middleware(req, res, next);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("User not found");
    expect(next.called).to.be.false;
  });

  it("should handle unexpected database errors", async function () {
    sandbox.stub(jwt, "verify").returns({
      id: "507f1f77bcf86cd799439011",
    });

    sandbox
      .stub(User, "findById")
      .rejects(new Error("Database connection failed"));

    await middleware(req, res, next);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Internal server error",
    );
    expect(next.called).to.be.false;
  });
});
