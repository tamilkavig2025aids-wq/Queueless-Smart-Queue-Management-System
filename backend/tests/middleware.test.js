const request = require("supertest");
const express = require("express");

const { validateRequest } = require("../middleware/validateRequest");
const sanitizeInput = require("../middleware/sanitizeInput");

const app = express();

app.use(express.json());
app.use(sanitizeInput);

app.post(
  "/register",
  validateRequest("register"),
  (req, res) => {
    res.status(200).json({
      success: true,
      data: req.body
    });
  }
);

describe("QUEueless Backend - Registration Validation", () => {
  test("accepts valid registration details", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        name: "  Tamil Kavi  ",
        email: "  tamil@example.com  ",
        password: "StrongPass123"
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.name).toBe("Tamil Kavi");
    expect(response.body.data.email).toBe("tamil@example.com");
  });

  test("rejects an invalid email address", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        name: "Tamil Kavi",
        email: "invalid-email",
        password: "StrongPass123"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("rejects a password shorter than 8 characters", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        name: "Tamil Kavi",
        email: "tamil@example.com",
        password: "123"
      });

    expect(response.status).toBe(400);
  });

  test("rejects unexpected registration fields", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        name: "Tamil Kavi",
        email: "tamil@example.com",
        password: "StrongPass123",
        role: "admin"
      });

    expect(response.status).toBe(400);
  });

  test("sanitizes MongoDB operator keys from request data", async () => {
    const response = await request(app)
      .post("/register")
      .send({
        name: "Tamil Kavi",
        email: "tamil@example.com",
        password: "StrongPass123",
        "$admin": true
      });

    expect(response.status).toBe(200);
    expect(response.body.data).not.toHaveProperty("$admin");
  });
});
