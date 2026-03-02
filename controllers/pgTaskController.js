const pool = require("../db");

// Obtener todas las tareas desde PostgreSQL
exports.getTasks = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tasks");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener tareas desde PostgreSQL" });
  }
};

// Crear nueva tarea en PostgreSQL
exports.createTask = async (req, res) => {
  try {
    const { text } = req.body;
    const result = await pool.query(
      "INSERT INTO tasks (text, done) VALUES ($1, $2) RETURNING *",
      [text, false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: "Error al crear tarea en PostgreSQL" });
  }
};

// Actualizar tarea en PostgreSQL
exports.updateTask = async (req, res) => {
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
    res.status(400).json({ error: "Error al actualizar tarea en PostgreSQL" });
  }
};

// Eliminar tarea en PostgreSQL (solo admin)
exports.deleteTask = async (req, res) => {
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
    res.status(400).json({ error: "Error al eliminar tarea en PostgreSQL" });
  }
};
