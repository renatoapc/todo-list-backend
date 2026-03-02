const Task = require("../models/Task");

// Obtener todas las tareas
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find();
    const formattedTasks = tasks.map(t => ({
      id: t._id.toString(),
      text: t.text,
      done: t.done
    }));
    res.json(formattedTasks);
  } catch (err) {
    res.status(500).json({ error: "Error al obtener tareas" });
  }
};

// Crear nueva tarea
exports.createTask = async (req, res) => {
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
};

// Actualizar tarea por ID
exports.updateTask = async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { text: req.body.text, done: req.body.done },
      { new: true }
    );
    if (!updatedTask) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json({
      id: updatedTask._id.toString(),
      text: updatedTask.text,
      done: updatedTask.done
    });
  } catch (err) {
    res.status(400).json({ error: "Error al actualizar tarea" });
  }
};

// Eliminar tarea por ID
exports.deleteTask = async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Tarea no encontrada" });
    res.json({ message: "Tarea eliminada", id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: "Error al eliminar tarea" });
  }
};
