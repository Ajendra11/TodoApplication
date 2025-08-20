const Todo = require("../models/todoModel");

// Create
exports.createTodo = async (req, res) => {
  try {
    const { title, mode, deadline, description, priority, status } = req.body;

    if (!title) {
      return res
        .status(400)
        .json({ success: false, message: "Title is required." });
    }
    console.log("Request body:", req.body);
    const todo = new Todo({
      title,
      mode,
      deadline,
      description,
      priority,
      status,
    });
    await todo.save();

    res.status(201).json({ success: true, data: todo });
  } catch (err) {
    console.error("Error creating todo:", err);
    res
      .status(500)
      .json({ success: false, message: err.message || "Server error" });
    console.log("Received todo:", req.body);
  }
};

// Read All
exports.getAllTodos = async (req, res) => {
  try {
    const todos = await Todo.find();
    res.json({ success: true, data: todos });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching todos" });
  }
};

// Read One
exports.getTodoById = async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo)
      return res
        .status(404)
        .json({ success: false, message: "Todo Not found" });
    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching todo" });
  }
};

// Update
exports.updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!todo)
      return res
        .status(404)
        .json({ success: false, message: "Todo Not found" });
    res.json({ success: true, data: todo });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error updating todo" });
  }
};

// Delete
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo)
      return res
        .status(404)
        .json({ success: false, message: "Todo Not found" });
    res.json({ success: true, message: "Todo Deleted", data: todo });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error deleting todo" });
  }
};
