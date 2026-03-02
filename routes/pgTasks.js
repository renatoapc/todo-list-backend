const express = require("express");
const { verifyToken, checkRole } = require("../middleware/authMiddleware");
const pgTaskController = require("../controllers/pgTaskController");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: PostgreSQL Tasks
 *   description: Endpoints para gestionar tareas en PostgreSQL
 */

/**
 * @swagger
 * /pg/tasks:
 *   get:
 *     summary: Obtener todas las tareas (PostgreSQL)
 *     description: Devuelve la lista de tareas desde PostgreSQL.
 *     tags: [PostgreSQL Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.get("/", verifyToken, pgTaskController.getTasks);

/**
 * @swagger
 * /pg/tasks:
 *   post:
 *     summary: Crear nueva tarea (PostgreSQL)
 *     description: Crea una tarea en PostgreSQL.
 *     tags: [PostgreSQL Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.post("/", verifyToken, pgTaskController.createTask);

/**
 * @swagger
 * /pg/tasks/{id}:
 *   put:
 *     summary: Actualizar tarea (PostgreSQL)
 *     description: Actualiza una tarea existente por ID en PostgreSQL.
 *     tags: [PostgreSQL Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.put("/:id", verifyToken, pgTaskController.updateTask);

/**
 * @swagger
 * /pg/tasks/{id}:
 *   delete:
 *     summary: Eliminar tarea (PostgreSQL)
 *     description: Elimina una tarea existente por ID en PostgreSQL (solo admin).
 *     tags: [PostgreSQL Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.delete("/:id", verifyToken, checkRole("admin"), pgTaskController.deleteTask);

module.exports = router;
