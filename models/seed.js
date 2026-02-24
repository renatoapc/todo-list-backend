const mongoose = require ("mongoose");
const Task = require ("./models/Task");

mongoose.connect("mongodb://localhost:27017/todo-list")
  .then(async () => {
    console.log("✅ Conectado a MongoDB");

    await Task.deleteMany({});

    await Task.insertMany([
        { text: "Aprender React", done: false },
        { text: "Practicar Express", done: false },
        { text: "Explorar MongoDB", done: true }
    ]);

    console.log("🌱 Seed completado: tareas insertadas");
    mongoose.connection.close();
  })
  .catch (err => console.error("Error de conexión a MongoDB:", err));