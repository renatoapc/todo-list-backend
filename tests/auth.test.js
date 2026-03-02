const request = require("supertest");
const app = require("../server"); // importa tu app Express
const mongoose = require("mongoose");

describe("Auth endpoints", () => {
  it("debería hacer login y devolver un token", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({
        email: "admin@test.com",
        password: "123456"
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });
});

afterAll(async () => {
  await mongoose.connection.close(); // cierra la conexión a MongoDB
});

