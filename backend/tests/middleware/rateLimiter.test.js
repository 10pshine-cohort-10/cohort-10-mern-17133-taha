import express from "express";
import request from "supertest";
import { expect } from "chai";

import {
  loginIpLimiter,
  loginIpAccountLimiter,
  signupIpLimiter,
  noteWriteLimiter,
} from "../../src/Middleware/rateLimiter.js";

describe("Rate Limiter Middleware", function () {
  function createApp(limiter) {
    const app = express();

    app.use(express.json());
    app.post("/", limiter, (req, res) => {
      res.status(200).json({ success: true });
    });

    return app;
  }

  describe("Login IP Limiter", function () {
    it("should allow requests within the limit", async function () {
      const app = createApp(loginIpLimiter);

      for (let i = 0; i < 20; i++) {
        const response = await request(app).post("/");
        expect(response.status).to.equal(200);
      }
    });

    it("should block requests exceeding the limit", async function () {
      const app = createApp(loginIpLimiter);

      // The previous test has already used 20 requests.
      const response = await request(app).post("/");

      expect(response.status).to.equal(429);
      expect(response.body.message).to.equal(
        "Too many login attempts. Please try again later.",
      );
    });
  });

  describe("Login IP + Account Limiter", function () {
    it("should block requests exceeding the account limit", async function () {
      const app = createApp(loginIpAccountLimiter);

      for (let i = 0; i < 5; i++) {
        const response = await request(app)
          .post("/")
          .send({ email: "test-account@example.com" });

        expect(response.status).to.equal(200);
      }

      const response = await request(app)
        .post("/")
        .send({ email: "test-account@example.com" });

      expect(response.status).to.equal(429);
    });

    it("should treat email addresses case-insensitively", async function () {
      const app = createApp(loginIpAccountLimiter);

      for (let i = 0; i < 5; i++) {
        await request(app).post("/").send({ email: "case-test@example.com" });
      }

      const response = await request(app)
        .post("/")
        .send({ email: "CASE-TEST@example.com" });

      expect(response.status).to.equal(429);
    });

    it("should maintain separate limits for different accounts", async function () {
      const app = createApp(loginIpAccountLimiter);

      for (let i = 0; i < 5; i++) {
        await request(app).post("/").send({ email: "account-a@example.com" });
      }

      const response = await request(app)
        .post("/")
        .send({ email: "account-b@example.com" });

      expect(response.status).to.equal(200);
    });

    it("should fall back to IP-based limiting when email is missing", async function () {
      const app = createApp(loginIpAccountLimiter);

      for (let i = 0; i < 5; i++) {
        const response = await request(app).post("/").send({});

        expect(response.status).to.equal(200);
      }

      const response = await request(app).post("/").send({});

      expect(response.status).to.equal(429);
    });
  });

  describe("Signup IP Limiter", function () {
    it("should block requests exceeding the limit", async function () {
      const app = createApp(signupIpLimiter);

      for (let i = 0; i < 10; i++) {
        const response = await request(app).post("/");
        expect(response.status).to.equal(200);
      }

      const response = await request(app).post("/");

      expect(response.status).to.equal(429);
      expect(response.body.message).to.equal(
        "Too many signup attempts. Please try again later.",
      );
    });
  });

  describe("Note Write Limiter", function () {
    it("should block requests exceeding the limit", async function () {
      const app = createApp(noteWriteLimiter);

      for (let i = 0; i < 30; i++) {
        const response = await request(app).post("/");
        expect(response.status).to.equal(200);
      }

      const response = await request(app).post("/");

      expect(response.status).to.equal(429);
      expect(response.body.message).to.equal(
        "Too many note requests. Please try again later.",
      );
    });
  });
});