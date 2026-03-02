const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
console.log("JWT_SECRET cargado:", process.env.JWT_SECRET);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors"); 
const app = express();
const PORT = 5000;

// Rutas
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks"); // MongoDB
const pgTaskRoutes = require("./routes/pgTasks"); // PostgreSQL

// Swagger
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Todo List API",
      version: "1.0.0",
      description: "Documentación de la API de tareas con autenticación y CRUD",
    },
    servers: [
      {
        url: "http://localhost:5000", // cambia si despliegas en Render
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch(err => console.error("Error de conexión a MongoDB:", err));

// Montar rutas
app.use("/auth", authRoutes);
app.use("/api/tasks", taskRoutes);   // MongoDB
app.use("/pg/tasks", pgTaskRoutes);  // PostgreSQL

// Seed inicial de MongoDB
if (require.main === module) {
  app.listen(PORT, async () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);

    const Task = require("./models/Task");
    const count = await Task.countDocuments();
    if (count === 0) {
      await Task.insertMany([
        { text: "Aprender React", done: false },
        { text: "Practicar Express", done: false },
        { text: "Explorar MongoDB", done: true }
      ]);
      console.log("🌱 Seed inicial ejecutado");
    }
  });
}

module.exports = app;

//psql -U postgres -d todolist
//SELECT * FROM tasks;