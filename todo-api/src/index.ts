import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";

import type { Request, Response } from "express";

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

let todos: Todo[] = [
  { id: 1, text: "Lära mig React", completed: false },
  { id: 2, text: "Skriva kodtest", completed: true },
];

// Swagger setup
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ToDo API",
      version: "1.0.0",
      description: "Ett enkelt API för en ToDo-app",
    },
  },
  apis: ["./src/index.ts"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * components:
 *   schemas:
 *     Todo:
 *       type: object
 *       required:
 *         - text
 *       properties:
 *         id:
 *           type: integer
 *         text:
 *           type: string
 *         completed:
 *           type: boolean
 */

/**
 * @swagger
 * /todos:
 *   get:
 *     summary: Hämta alla todos
 *     responses:
 *       200:
 *         description: Lyckad hämtning
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Todo'
 */
app.get("/todos", (req: Request, res: Response) => {
  res.json(todos);
});

/**
 * @swagger
 * /todos:
 *   post:
 *     summary: Skapa en ny todo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       201:
 *         description: Todo skapad
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 */
app.post("/todos", (req: any, res: any) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: "Text krävs" });

  const newTodo: Todo = {
    id: Date.now(),
    text,
    completed: false,
  };
  todos.push(newTodo);
  res.status(201).json(newTodo);
});

/**
 * @swagger
 * /todos/{id}:
 *   patch:
 *     summary: Uppdatera en todo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID på todo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               completed:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Todo uppdaterad
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Todo'
 */
app.patch("/todos/:id", (req: any, res: any) => {
  const id = Number(req.params.id);
  const { completed } = req.body;
  const todo = todos.find((t) => t.id === id);
  if (!todo) return res.status(404).json({ error: "Todo hittades inte" });

  todo.completed = completed;
  res.json(todo);
});

/**
 * @swagger
 * /todos/{id}:
 *   delete:
 *     summary: Ta bort en todo
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID på todo
 *     responses:
 *       204:
 *         description: Todo borttagen
 */
app.delete("/todos/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  todos = todos.filter((t) => t.id !== id);
  res.status(204).send();
});

app.listen(port, () => {
  console.log(`✅ Todo API körs på http://localhost:${port}`);
  console.log(`📚 Swagger Docs: http://localhost:${port}/api-docs`);
});
