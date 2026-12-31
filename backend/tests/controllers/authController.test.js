import { expect } from "chai";
import sinon from "sinon";
import bcrypt from "bcrypt";
import User from "../../src/models/User.js";
import {
  registerUser,
  loginUser,
} from "../../src/controllers/authController.js";
import jwt from "jsonwebtoken";

describe("Auth Controller - registerUser", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    req = {
      body: {
        name: "Taha",
        email: "TAHA@example.com",
        password: "Password123",
      },
    };

    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should register a user successfully", async function () {
    sandbox.stub(User, "findOne").resolves(null);
    sandbox.stub(bcrypt, "hash").resolves("hashed-password");

    const saveStub = sandbox.stub(User.prototype, "save").resolves();

    await registerUser(req, res);

    expect(res.status.calledWith(201)).to.be.true;

    expect(res.json.firstCall.args[0].success).to.be.true;

    expect(bcrypt.hash.calledWith("Password123", 10)).to.be.true;

    expect(saveStub.calledOnce).to.be.true;
    expect(saveStub.thisValues[0].email).to.equal("taha@example.com");
    expect(saveStub.thisValues[0].password).to.equal("hashed-password");
  });

  it("should reject missing or invalid input", async function () {
    req.body = {
      name: "",
      email: "taha@example.com",
      password: "Password123",
    };

    await registerUser(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].success).to.be.false;
  });

  it("should reject passwords shorter than 8 characters", async function () {
    req.body.password = "1234567";

    await registerUser(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Password must be at least 8 characters long",
    );
  });

  it("should reject an already registered email", async function () {
    sandbox.stub(User, "findOne").resolves({
      _id: "existing-user-id",
    });

    const hashStub = sandbox.stub(bcrypt, "hash");

    await registerUser(req, res);

    expect(res.status.calledWith(409)).to.be.true;
    expect(hashStub.called).to.be.false;
  });

  it("should handle duplicate email race conditions", async function () {
    sandbox.stub(User, "findOne").resolves(null);
    sandbox.stub(bcrypt, "hash").resolves("hashed-password");

    sandbox.stub(User.prototype, "save").rejects({
      code: 11000,
    });

    await registerUser(req, res);

    expect(res.status.calledWith(409)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("User already exists");
  });

  it("should return 500 when registration fails unexpectedly", async function () {
    sandbox
      .stub(User, "findOne")
      .rejects(new Error("Database connection failed"));

    await registerUser(req, res);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Error adding user");
  });

  it("should reject an undefined request body", async function () {
    const req = { body: undefined };
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub().returnsThis(),
    };

    await registerUser(req, res);

    expect(res.status.calledWith(400)).to.be.true;
  });
});

describe("Auth Controller - loginUser", function () {
  let sandbox;
  let req;
  let res;

  beforeEach(function () {
    sandbox = sinon.createSandbox();

    req = {
      body: {
        email: "TAHA@example.com",
        password: "Password123",
      },
    };

    res = {
      status: sandbox.stub().returnsThis(),
      json: sandbox.stub().returnsThis(),
      cookie: sandbox.stub().returnsThis(),
    };
  });

  afterEach(function () {
    sandbox.restore();
  });

  it("should login successfully and set JWT cookie", async function () {
    const user = {
      _id: "user123",
      name: "Taha",
      email: "taha@example.com",
      password: "hashed-password",
    };

    sandbox.stub(User, "findOne").resolves(user);
    sandbox.stub(bcrypt, "compare").resolves(true);

    const jwtStub = sandbox.stub(jwt, "sign").returns("fake-token");

    await loginUser(req, res);

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.firstCall.args[0].success).to.be.true;

    expect(bcrypt.compare.calledWith("Password123", "hashed-password")).to.be
      .true;

    expect(jwtStub.calledOnce).to.be.true;
    expect(res.cookie.calledOnce).to.be.true;
    expect(res.cookie.firstCall.args[0]).to.equal("token");
    expect(res.cookie.firstCall.args[1]).to.equal("fake-token");

    expect(res.cookie.firstCall.args[2]).to.include({
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
  });

  it("should reject missing or invalid input", async function () {
    req.body = {
      email: "",
      password: "Password123",
    };

    await loginUser(req, res);

    expect(res.status.calledWith(400)).to.be.true;
    expect(res.json.firstCall.args[0].success).to.be.false;
  });

  it("should reject when user does not exist", async function () {
    sandbox.stub(User, "findOne").resolves(null);

    await loginUser(req, res);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Invalid email or password",
    );
  });

  it("should reject an incorrect password", async function () {
    sandbox.stub(User, "findOne").resolves({
      _id: "user123",
      password: "hashed-password",
    });

    sandbox.stub(bcrypt, "compare").resolves(false);

    await loginUser(req, res);

    expect(res.status.calledWith(401)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal(
      "Invalid email or password",
    );
  });

  it("should normalize email before searching for user", async function () {
    const findOneStub = sandbox.stub(User, "findOne").resolves(null);

    await loginUser(req, res);

    expect(
      findOneStub.calledWith({
        email: "taha@example.com",
      }),
    ).to.be.true;
  });

  it("should return 500 when login fails unexpectedly", async function () {
    sandbox
      .stub(User, "findOne")
      .rejects(new Error("Database connection failed"));

    await loginUser(req, res);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.json.firstCall.args[0].message).to.equal("Error in login");
  });

  it("should reject an undefined request body", async function () {
    const req = { body: undefined };
    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub().returnsThis(),
    };

    await loginUser(req, res);

    expect(res.status.calledWith(400)).to.be.true;
  });
});
