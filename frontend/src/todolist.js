// Reuirements
import { useEffect, useRef, useState } from "react";

function TodoList() {
  const token = localStorage.getItem("auth_token");
  // user for sing-up & login
  const user = JSON.parse(localStorage.getItem("user"));

  //adding sorthing and searching
  const [task, setTask] = useState("");
  const [todos, setTodos] = useState([]);
  const [search, setSearch] = useState("");
  const [sortType, setSortType] = useState("newest");
  
  // Scroll to last task
  const lastTaskRef = useRef(null);

  // update and save
  const [menuOpen, setMenuOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editValue, setEditValue] = useState("");

  // delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTodo, setDeleteTodo] = useState(null);
  const [confirmChecked, setConfirmChecked] = useState(false);

  // status and history
  const [completedTodos, setCompletedTodos] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // block to show task stats
  const totalTasks = todos.length;
  const workingTasks = todos.filter(t => t.status === "working").length;
  const completedTasks = todos.filter(t => t.status === "completed").length;

  // mail confirmation
  const [mailConfirmOpen, setMailConfirmOpen] = useState(false);
  const [pendingStatusId, setPendingStatusId] = useState(null);




  // 🔐 Redirect if not logged in
  useEffect(() => {
    if (!token || !user) {
      window.location.href = "/dashboard";
    }
  }, [token, user]);
  
  
  // FETCH Completed Todo 
  const fetchCompletedTodos = async () => {
    if (!user?.id) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/todos/completed/${user.id}`
      );
      if (!res.ok) throw new Error("Fetch completed failed");

      const data = await res.json();
      setCompletedTodos(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Working Todo
  const fetchTodos = async () => {
    if (!user?.id) return;

    try {
      const res = await fetch(`http://localhost:5000/api/todos/${user.id}`);
      if (!res.ok) throw new Error("Fetch todos failed");

      const data = await res.json();
      setTodos(data);
    } catch (err) {
      console.error(err);
    }
  };



  useEffect(() => {
  if (!user?.id) return;
    fetchTodos();
    fetchCompletedTodos();
  }, [user?.id]);


  useEffect(() => {
  if (lastTaskRef.current) {
    lastTaskRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
  }, [todos]);





  
  // ➕ ADD TASK
  const addTask = async () => {
  console.log("Add clicked");

  // Task is empty
  if (!task.trim()) {
    alert("Please enter a task");
    return;
  }

  // User not logged in
  if (!user || !user.id) {
    alert("User not logged in");
    return;
  }

  try {
    console.log("Sending data:", {
      user_id: user.id,
      title: task,
    });

    const res = await fetch("http://localhost:5000/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: user.id,
        title: task,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Server error:", err);
      alert("Task not added");
      return;
    }

    setTask("");
    fetchTodos();
    console.log("Task added successfully");
  } catch (error) {
    console.error("Fetch failed:", error);
    alert("Server not reachable");
  }
};


  // UPDATE TASK
const updateTask = async (id) => {
  if (!editValue.trim()) {
    alert("Task cannot be empty");
    return;
  }
  try {
    const res = await fetch(`http://localhost:5000/api/todos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: editValue,
        user_id: user.id, 
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error("Update failed:", data);
      alert(data.message || "Update failed");
      return;
    }
    setEditId(null);
    setEditValue("");
    fetchTodos();
  } catch (err) {
    console.error("Server error:", err);
    alert("Server not reachable");
  }
};



  // DELETE TASK
  const openDeleteModal = (todo) => {
    setDeleteTodo(todo);
    setConfirmChecked(false);
    setDeleteModalOpen(true);
  };
  const confirmDelete = async () => {
    if (!confirmChecked || !deleteTodo) return;
    await fetch(`http://localhost:5000/api/todos/${deleteTodo.id}`, {
      method: "DELETE",
    });
    setDeleteModalOpen(false);
    setDeleteTodo(null);
    fetchTodos();
  };


  // FILTER & SORT
    const filteredTodos = todos.filter((t) =>
      t.title.toLowerCase().includes(search.toLowerCase())
    );


    // Sorting logic
    const sortedTodos = [...filteredTodos].sort((a, b) => {
      if (sortType === "az") {
        return a.title.localeCompare(b.title);
      }

      if (sortType === "za") {
        return b.title.localeCompare(a.title);
      }

      if (sortType === "oldest") {
        return new Date(b.created_at) - new Date(a.created_at);
      }

      // newest (default)
      return new Date(a.created_at) - new Date(b.created_at);
    });
    
    
    // STATUS UPDATE WITH EMAIL CONFIRMATION
    const updateStatus = async (id, status, sendMail) => {
      console.log("➡️ Updating status:", { id, status, sendMail });

      const res = await fetch(
        `http://localhost:5000/api/todos/status/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, sendMail }),
        }
      );

      const data = await res.json();
      console.log("⬅️ Status response:", data);

      if (data.mailSent) {
        alert("📧 Email sent successfully!");
      } else if (sendMail) {
        alert("⚠️ Email was NOT sent. Check server logs.");
      }

      fetchTodos();
      fetchCompletedTodos();
    };


    // ANIMATED COUNTERS for block stats
  const useCounter = (value, duration = 500) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      let start = 0;
      const increment = value / (duration / 16);

      const counter = setInterval(() => {
        start += increment;
        if (start >= value) {
          setCount(value);
          clearInterval(counter);
        } else {
          setCount(Math.ceil(start));
        }
      }, 16);

      return () => clearInterval(counter);
    }, [value, duration]);

    return count;
  };



const animatedTotal = useCounter(totalTasks);
const animatedWorking = useCounter(workingTasks);
const animatedCompleted = useCounter(completedTasks);

    const handleStatusChange = (id, value) => {
      if (value === "completed") {
        setPendingStatusId(id);
        setMailConfirmOpen(true);
      } else {
        updateStatus(id, value, false);
      }
    };



  // 📊 UPDATE PROGRESS
const updateProgress = async (id, progress) => {
  try {
    await fetch(`http://localhost:5000/api/todos/progress/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progress }),
    });

    fetchTodos();
  } catch (err) {
    console.error("Progress update failed", err);
  }
};


// 🚪 LOGOUT
  const logout = () => {
    localStorage.clear();
    window.location.href = "/dashboard";
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f6efe6] to-[#ede3d1]">

      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur shadow md:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">


          {/* HOME ICON BUTTON */}
          <button
            onClick={() => (window.location.href = "/")}
            title="Go to Dashboard" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 hover:scale-110 transition">🏠
          </button>

          {/* APP TITLE */}
          <h1 className="font-bold text-blue-600 text-xl">
            TodoFlow
          </h1>
        </div>


        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">          
          <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="border px-3 py-1 rounded"/>
          {/* Sort */}
          <select value={sortType} onChange={(e) => setSortType(e.target.value)} className="border px-3 py-2 rounded w-full sm:w-40">
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="az">A → Z</option>
            <option value="za">Z → A</option>
          </select>


          {/* ✅ SHOW ONLY IF LOGGED IN */}
          {token && user && (
            <>
              <div className="relative self-center sm:self-auto">
                <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-gray-100 transition">
                  <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline font-semibold">{user.name}</span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-32 bg-white rounded shadow-md">
                    <button onClick={logout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition"> Logout </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        </div>
      </nav>

      {/* STATS BLOCKS */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* TOTAL TASKS */}
            <div className="bg-white rounded-xl shadow p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Tasks</p>
                <p className="text-2xl font-bold text-gray-800">{animatedTotal}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl font-bold">📋</div>
            </div>

            {/* WORKING TASKS */}
            <div className="bg-white rounded-xl shadow p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Working</p>
                <p className="text-2xl font-bold text-yellow-600">{animatedWorking}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center text-xl font-bold">⏳</div>
            </div>

            {/* COMPLETED TASKS */}
            <div className="bg-white rounded-xl shadow p-5 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-2xl font-bold text-green-600">{animatedCompleted}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xl font-bold">✅</div>
            </div>
          </div>
        </div>


      {/* MAIN */}
      <div className="max-w-6xl mx-auto p-8">

        {/* ADD TASK (ONLY IF LOGGED IN) */}
        {token && user && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <input value={task} onChange={(e) => setTask(e.target.value)} placeholder="Add new task..." className="flex-1 px-4 py-3 border rounded w-full"/>
            <button type="button" onClick={addTask} className="bg-blue-500 text-white px-6 py-3 rounded transition-all duration-300 ease-out 
              hover:bg-blue-600 hover:scale-105 active:scale-95">Add</button>
          </div>
        )}
        


        {/* TABLE */}
        <div className="hidden lg:block">
        <table className="w-full bg-white rounded-xl shadow-lg overflow-hidden">

          <thead className="bg-gray-100">
            
            <tr className="grid grid-cols-[80px_1fr_160px_200px_220px_180px]">
              <th className="p-3 text-left">NO.</th>
              <th className="p-3 text-left">Task</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Created</th>
              <th className="p-3 text-left">Action</th>
              <th className="p-3 text-left">Progress</th>
            </tr>
          </thead>


          <tbody>
            {filteredTodos.length === 0 ? (
              <tr>
                <td colSpan="4" className="text-center p-6 text-gray-500">
                  No tasks found
                </td>
              </tr>
              ) : (
                sortedTodos.map((t, i) => {
                  const isLast = i === sortedTodos.length - 1;
                  return (
                    <tr key={t.id} ref={isLast ? lastTaskRef : null} className="grid grid-cols-[80px_1fr_160px_200px_220px_180px] bg-white rounded-x1 shadow p-2 space-y-3  border-t hover:bg-blue-50">
                    
                    
                    {/* NO */}
                      <td className="p-3 text-left">{i + 1}</td>
                    
                    
                    {/* TASK */}
                      <td className="p-3">
                        {editId === t.id ? (<input value={editValue} onChange={(e) => setEditValue(e.target.value)} className="border px-2 py-1 rounded w-full"/>) : (t.title)}
                      </td>

                      
                    {/* STATUS */}
                    <td className="p-3">
                      <select value={t.status} onChange={(e) => handleStatusChange(t.id, e.target.value)} className="border px-2 py-1 w-full rounded">
                        <option value="working">Working</option>
                        <option value="completed" disabled={t.progress < 100}>Completed</option>
                      </select>
                      {t.progress < 100 && (<p className="text-xs text-red-500 mt-1"></p>)}
                    </td>


                    {/* CREATED AT */}
                    <td className="p-3 text-sm text-gray-500">
                      {new Date(t.created_at).toLocaleString()}
                    </td>
                    


                    {/* ACTIONS */}
                    <td className="p-3 flex items-center justify-center gap-3">
                      {editId === t.id ? (<button onClick={() => {
                        updateTask(t.id) }} className="text-green-600 font-medium hover:scale-110">Save</button>) :
                        (<button onClick={() => { setEditId(t.id); setEditValue(t.title); }} className="text-blue-600 font-medium hover:scale-110"> Edit </button>)
                        }


                      <button onClick={() => {
                          if (t.status === "completed") {
                            openDeleteModal(t);
                          }
                        }}
                        disabled={t.status !== "completed"}
                        className={`font-medium transition
                          ${t.status === "completed"
                            ? "text-red-600 hover:scale-110 cursor-pointer"
                            : "text-gray-400 cursor-not-allowed"
                          }`}> Delete </button>
                    </td>

                    {/* Progress */}
                          <td className="p-3">
                            <input type="range" min="0" max="100" value={t.progress} disabled={t.status === "completed"} 
                              onChange={(e) => updateProgress(t.id, Number(e.target.value))}className="w-full"/>
                            <div className="text-xs text-gray-600 mt-1">
                              {t.progress}%
                            </div>
                          </td>
                  </tr>
                  );
                }
              ))
            }
          </tbody>
        </table>
        </div>
        <br></br>
        
        {/* COMPLETED TASKS HISTORY */}
        {showHistory && (
          <div className="mt-8">
            <h2 className="text-lg font-bold mb-3">✅ Completed Tasks</h2>

            {completedTodos.length === 0 ? (
              <p className="text-gray-500">No completed tasks</p>
            ) : (
              <ul className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedTodos.map((t) => (
                  <li
                    key={t.id}
                    className="bg-white p-4 rounded shadow flex justify-between"
                  >
                    <span className="line-through font-medium">{t.title}</span>
                    <span className="text-xs text-gray-500 mt-1">
                      {new Date(t.completed_at).toLocaleString()}
                    </span>
                    <br></br>
                  </li>
                ))}
                </div>
              </ul>
            )}
          </div>
        )}

        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="bg-green-600 text-white px-5 py-2 m-auto m-md-2 rounded flex items-center justify-center"
          >
            {showHistory ? "Hide Completed History" : "View Completed History"}
          </button>
        </div>
      </div>


        {/* Delete model pop up box */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Confirm Delete
            </h2>

            <p className="text-sm text-gray-600 mb-4">
              You are about to delete the task:
            </p>

            <div className="bg-gray-100 rounded p-3 mb-4 font-medium">
              {deleteTodo?.title}
            </div>

            <label className="flex items-center gap-2 mb-6 cursor-pointer">
              <input
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700">
                I have completed this task
              </span>
            </label>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded border hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                disabled={!confirmChecked}
                onClick={confirmDelete}
                className={`px-4 py-2 rounded text-white transition
                  ${confirmChecked
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-red-300 cursor-not-allowed"}`}
              >
                Delete
              </button>
            </div>
          </div>
      </div>
      )}

      {/* mail confimation logic */}
        {mailConfirmOpen && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full">
              <h2 className="text-lg font-bold mb-2">Send Completion Email?</h2>

              <p className="text-sm text-gray-600 mb-4">
                Do you want to notify the user that this task is completed?
              </p>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setMailConfirmOpen(false);
                    updateStatus(pendingStatusId, "completed", false);
                  }}
                  className="px-4 py-2 border rounded"
                >
                  Skip
                </button>

                <button
                  onClick={() => {
                    setMailConfirmOpen(false);
                    updateStatus(pendingStatusId, "completed", true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  Send Email
                </button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}

export default TodoList;