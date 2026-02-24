const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
console.log("JWT_SECRET cargado:", process.env.JWT_SECRET);


const express = require("express");
const mongoose = require("mongoose");
const app = express();
const PORT = 5000;
const Task = require("./models/Task");
const cors = require("cors"); 
const authRoutes = require("./auth");
const { verifyToken, checkRole } = require("./authMiddleware");
console.log("verifyToken:", verifyToken);
console.log("checkRole:", checkRole);

const pool = require("./db");

app.use(cors());
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Conectado a MongoDB Atlas"))
  .catch(err => console.error("Error de conexión a MongoDB:", err));


app.use(express.json());
app.use("/auth", authRoutes);

// Rutas PostgreSQL (sin verifyToken, para pruebas)
app.get("/pg/tasks", verifyToken, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tasks");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener tareas desde PostgreSQL" });
  }
});

app.post("/pg/tasks", verifyToken,async (req, res) => {
  try {
    const { text } = req.body;
    console.log("➡️ Texto recibido:", text);
    const result = await pool.query(
      "INSERT INTO tasks (text, done) VALUES ($1, $2) RETURNING *",
      [text, false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error en POST /pg/tasks:", err);
    res.status(400).json({ error: err.message });
  }
});


app.put("/pg/tasks/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { text, done } = req.body;
    const result = await pool.query(
      "UPDATE tasks SET text = $1, done = $2 WHERE id = $3 RETURNING *",
      [text, done, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Error al actualizar tarea en PostgreSQL" });
  }
});

app.delete("/pg/tasks/:id", verifyToken, checkRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING *",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tarea no encontrada" });
    }
    res.json({ message: "Tarea eliminada", id });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Error al eliminar tarea en PostgreSQL" });
  }
});

app.get("/api/tasks", verifyToken, async (req, res) => {
  try {
    const tasks = await Task.find();
    // Convertimos _id a id para que coincida con PostgreSQL
    const formattedTasks = tasks.map(t => ({
      id: t._id.toString(),
      text: t.text,
      done: t.done
    }));
    res.json(formattedTasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al obtener tareas" });
  }
});


app.post("/api/tasks", verifyToken, async (req, res) => {
  try {
    const task = new Task({ text: req.body.text, done: false });
    const saved = await task.save();
    res.status(201).json({
      id: saved._id.toString(),
      text: saved.text,
      done: saved.done
    });
  } catch (err) {
    res.status(400).json({ error: "Error al crear tarea" });
  }
});


app.put("/api/tasks/:id", verifyToken, async (req, res) => {
  if (!req.params.id || req.params.id === "undefined") {
    return res.status(400).json({ error: "ID inválido" });
  }

  const updateData = {};
  if (req.body.text !== undefined && req.body.text.trim() !== "") {
    updateData.text = req.body.text;
  }
  if (req.body.done !== undefined) updateData.done = req.body.done;

  const updatedTask = await Task.findByIdAndUpdate(
    req.params.id,
    updateData,
    { new: true }
  );

  if (!updatedTask) return res.status(404).json({ error: "Tarea no encontrada" });

  res.json({
    id: updatedTask._id.toString(),
    text: updatedTask.text,
    done: updatedTask.done
  });
});


app.delete("/api/tasks/:id", verifyToken, async (req, res) => {
  if (!req.params.id || req.params.id === "undefined") {
    return res.status(400).json({ error: "ID inválido" });
  }
  const deleted = await Task.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Tarea no encontrada" });

  res.json({ message: "Tarea eliminada", id: req.params.id });
});


app.listen(PORT, async () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);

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