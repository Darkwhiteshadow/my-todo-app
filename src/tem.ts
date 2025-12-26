import { useState } from "react"
import type { Todo } from "./types";
import { IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

function Task()
{   
    const [todos,setTodos] = useState<Todo[]>([]);
    const [task,setTask] = useState("");
    return (
        <div>   
            <h1>Task</h1>
            <input type= "text" value={task} onChange={entry=>setTask(entry.target.value)}/>
            
            <button onClick={()=>{if(task) {setTodos([...todos,{id:todos.length+1 ,text:task ,completed:false}]); setTask("")}} }>Add</button>

            <ul>    
                {todos.map(todo=>(
                    <li key={todo.id}> 
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() =>
                            setTodos(todos.map(t => t.id === todo.id ? { ...t, completed: !t.completed } : t))
                            }
                    />
                    <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
                     Task {todo.text}
                     <IconButton color="error" aria-label="delete" onClick={()=>

                        setTodos(todos.filter(t=>t.id !== todo.id))

                     }    > <DeleteIcon/> </IconButton>
                    </span>
                    </li>


                ))}
            </ul>
        </div>
    )
}

export default Task ;