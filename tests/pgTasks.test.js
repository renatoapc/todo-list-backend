const request = require("supertest");
const app = require("../server");
const mongoose = require("mongoose");

let token;

beforeAll(async () => {
  // Login para obtener token
  const res = await request(app)
    .post("/auth/login")
    .send({ email: "admin@test.com", password: "123456" });

  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("PostgreSQL Tasks API", () => {
  it("rechaza acceso sin token", async () => {
    const res = await request(app).get("/pg/tasks");
    expect(res.statusCode).toBe(401);
  });

  it("permite acceso con token válido", async () => {
    const res = await request(app)
      .get("/pg/tasks")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("crea una nueva tarea en PostgreSQL", async () => {
    const res = await request(app)
      .post("/pg/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Tarea de prueba en PostgreSQL" });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body.text).toBe("Tarea de prueba en PostgreSQL");
    expect(res.body.done).toBe(false);
  });

  it("actualiza una tarea existente en PostgreSQL", async () => {
    // Crear tarea primero
    const createRes = await request(app)
      .post("/pg/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Tarea a actualizar en PG" });

    const taskId = createRes.body.id;

    // Actualizar tarea
    const updateRes = await request(app)
      .put(`/pg/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Tarea actualizada en PG", done: true });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.text).toBe("Tarea actualizada en PG");
    expect(updateRes.body.done).toBe(true);
  });

  it("borra una tarea en PostgreSQL como admin", async () => {
    // Crear tarea primero
    const createRes = await request(app)
      .post("/pg/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ text: "Tarea a borrar en PG" });

    const taskId = createRes.body.id;

    // Borrar tarea
    const deleteRes = await request(app)
      .delete(`/pg/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body).toHaveProperty("message", "Tarea eliminada");
  });
});
