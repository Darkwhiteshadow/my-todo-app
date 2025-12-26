// Task.tsx
import { useState, useEffect } from "react";
import type { Todo } from "./types";
import {
  Box,
  Checkbox,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  TextField,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const API_BASE_URL = "http://192.168.1.10:8000"; // replace with your backend LAN IP

function Task() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [task, setTask] = useState("");
  const [ws, setWs] = useState<WebSocket | null>(null);

  // Initialize WebSocket
  useEffect(() => {
    const socket = new WebSocket(`${API_BASE_URL.replace("http", "ws")}/ws`);
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.action === "add") {
        setTodos((prev) => [...prev, message.todo]);
      } else if (message.action === "delete") {
        setTodos((prev) => prev.filter((t) => t._id !== message.todo_id));
      } else if (message.action === "toggle") {
        setTodos((prev) =>
          prev.map((t) =>
            t._id === message.todo_id ? { ...t, completed: message.completed } : t
          )
        );
      }
    };
    setWs(socket);
    return () => socket.close();
  }, []);

  // Fetch todos on mount
  useEffect(() => {
    fetch(`${API_BASE_URL}/get_todos`)
      .then((res) => res.json())
      .then((data) => setTodos(data.todos));
  }, []);

  // Add a new todo
  const addTodo = async () => {
    if (!task.trim()) return;
    const response = await fetch(`${API_BASE_URL}/add_todo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: task.trim(), completed: false }),
    });
    setTask("");
  };

  // Delete a todo
  const deleteTodo = async (id: string) => {
    await fetch(`${API_BASE_URL}/delete_todo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo_id: id }),
    });
  };

  // Toggle todo
  const toggleTodo = async (id: string, completed: boolean) => {
    await fetch(`${API_BASE_URL}/toggle_todo`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ todo_id: id, completed }),
    });
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Todo List</h1>
      <TextField
        label="Enter your task here and press enter"
        variant="filled"
        fullWidth
        style={{ marginBottom: "20px", width: "400px", margin: "0 auto" }}
        value={task}
        onChange={(e) => setTask(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && addTodo()}
      />

      <Box sx={{ width: "auto", margin: "10% auto", textAlign: "center", padding: "10px" }}>
        <List>
          {todos.map((todo) => (
            <ListItem
              key={todo._id}
              secondaryAction={
                <IconButton edge="end" onClick={() => deleteTodo(todo._id)}>
                  <DeleteIcon />
                </IconButton>
              }
              sx={{
                margin: "10px",
                border: "solid 1px white",
                borderRadius: "8px",
                backdropFilter: "blur(50px)",
              }}
            >
              <ListItemIcon>
                <Checkbox
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo._id, !todo.completed)}
                  sx={{ "& .MuiSvgIcon-root": { fontSize: 28 } }}
                />
              </ListItemIcon>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
                  {todo.text}
                </span>
                <span style={{ fontSize: "12px", color: "black", marginTop: "5px" }}>
                  Created at: {todo._id}
                </span>
              </div>
            </ListItem>
          ))}
        </List>
      </Box>
    </div>
  );
}

export default Task;
