from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
from bson import ObjectId
import json
import uvicorn 
app = FastAPI()
clients: list[WebSocket] = []

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = MongoClient('mongodb://localhost:27017/')
db = client['todo_db']
todos_collection = db['todos']

class TodoItem(BaseModel):
    text: str
    completed: bool = False

class DeleteTodo(BaseModel):
    todo_id: str

class ToggleTodo(BaseModel):
    todo_id: str
    completed: bool

async def broadcast(message: dict):
    to_remove = []
    for ws in clients:
        try:
            await ws.send_text(json.dumps(message))
        except:
            to_remove.append(ws)
    for ws in to_remove:
        clients.remove(ws)

@app.get("/")
def root():
    return {"message": "Hello world"}

@app.post("/add_todo")
async def add_todo(task: TodoItem):
    todo = todos_collection.insert_one(task.dict())
    todo_dict = task.dict()
    todo_dict["_id"] = str(todo.inserted_id)
    await broadcast({"action": "add", "todo": todo_dict})
    return {"inserted_id": str(todo.inserted_id)}

@app.get("/get_todos")
async def get_todos():
    todos = list(todos_collection.find())
    for todo in todos:
        todo["_id"] = str(todo["_id"])
    return {"todos": todos}

@app.post("/delete_todo")
async def delete_todo(payload: DeleteTodo):
    result = todos_collection.delete_one({"_id": ObjectId(payload.todo_id)})
    if result.deleted_count:
        await broadcast({"action": "delete", "todo_id": payload.todo_id})
    return {"deleted_count": result.deleted_count}

@app.post("/toggle_todo")
async def toggle_todo(payload: ToggleTodo):
    result = todos_collection.update_one(
        {"_id": ObjectId(payload.todo_id)},
        {"$set": {"completed": payload.completed}}
    )
    if result.modified_count:
        await broadcast({"action": "toggle", "todo_id": payload.todo_id, "completed": payload.completed})
    return {"modified_count": result.modified_count}

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    clients.append(ws)
    try:
        while True:
            await ws.receive_text()
    except:
        clients.remove(ws)


if __name__ == "__main__":

    uvicorn.run(app, host="0.0.0.0", port=8000)

