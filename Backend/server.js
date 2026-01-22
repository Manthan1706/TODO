const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const port = 5000;
const bcrypt = require('bcrypt');
const app = express();

require("dotenv").config();
const { sendTaskCompletedMail } = require("./mailer");

console.log("📨 EMAIL_USER:", process.env.EMAIL_USER);
console.log("🔐 EMAIL_PASS loaded:", !!process.env.EMAIL_PASS);



app.use(cors());
app.use(express.json());



const db = mysql.createConnection({
    host : "localhost",
    user : "root",
    password : "",
    database : "todolist"
});


app.get('/', (req, res) => {
    res.send('Hello from the backend server!');
});

// ================= SING-UP =================
app.post("/api/signup", async (req, res) => {
  const { name, email, number, password } = req.body;
  // check empy field or not
  if (!name || !email || !number || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  try {
    // hash first
    const hashedPassword = await bcrypt.hash(password, 10);
    // check existing email
    db.query(
      "SELECT id FROM user WHERE email = ?",
      [email],
      (err, results) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        if (results.length > 0) {
          return res.status(409).json({ message: "Email already exists" });
        }
        // insert user
        db.query(
          "INSERT INTO user (name, email, number, password) VALUES (?, ?, ?, ?)",
          [name, email, number, hashedPassword],
          (err) => {
            if (err) {
              console.error(err);
              return res.status(500).json({ message: "Insert failed" });
            }
            res.status(201).json({ message: "Signup successful" });
          }
        );
      }
    );
  } catch (err) {
    console.error("Hashing error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// ================= LOGIN =================
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  // check cardinality
  if (!email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  const sql = "SELECT * FROM user WHERE email = ?";
  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    if (results.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    delete user.password;
    res.json({
      message: "Login successful",
      user,
    });
  });
});


/* ================= TODOS ================= */
// ADD TASK
app.post("/api/todos", (req, res) => {
  const { user_id, title } = req.body;
  if (!user_id || !title) {
    return res.status(400).json({ message: "Invalid data" });
  }
  db.query(
    "INSERT INTO todos (user_id, title, status, progress) VALUES (?, ?, 'working', 0)",
    [user_id, title],
    (err, result) => {
      if (err) {
        console.error("MySQL ERROR:", err); 
        return res.status(500).json({ message: "DB Error" });
      }
      res.json({
        message: "Task added",
        id: result.insertId,
      });
    }
  );
});




// GET TODOS Fetching
app.get("/api/todos/:userId", (req, res) => {
  const sql = `
    SELECT * FROM todos
    WHERE user_id = ?
      AND deleted_at IS NULL
    ORDER BY created_at DESC
  `;
  db.query(sql, [req.params.userId], (err, rows) => res.json(rows));
});

// Check status after complete to fetch
app.get("/api/todos/completed/:userId", (req, res) => {
  const sql = `
    SELECT * FROM todos
    WHERE user_id = ?
      AND status = 'completed'
    ORDER BY completed_at ASC
  `;
  db.query(sql, [req.params.userId], (err, rows) => res.json(rows));
});

// Update Status with Email Notification
app.put("/api/todos/status/:id", (req, res) => {
  const { status, sendMail } = req.body;
  const { id } = req.params;

  console.log("🔄 Status update request:", { id, status, sendMail });

  if (!["working", "completed"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const fetchSql = `
    SELECT t.title, t.status, t.progress, u.email, u.name
    FROM todos t
    JOIN user u ON u.id = t.user_id
    WHERE t.id = ?
  `;

  db.query(fetchSql, [id], async (err, rows) => {
    if (err || rows.length === 0) {
      console.error("❌ Task fetch failed:", err);
      return res.status(404).json({ message: "Task not found" });
    }

    const task = rows[0]; // ✅ DEFINED HERE
    console.log("📄 Task fetched:", task);

    // 🚫 BLOCK COMPLETION IF PROGRESS < 100
    if (status === "completed" && task.progress < 100) {
      return res.status(400).json({
        message: "Please complete progress to 100% before marking task as completed",
        mailSent: false,
      });
    }

    const updateSql =
      status === "completed"
        ? "UPDATE todos SET status=?, completed_at=NOW() WHERE id=?"
        : "UPDATE todos SET status=?, completed_at=NULL WHERE id=?";

    db.query(updateSql, [status, id], async (err) => {
      if (err) {
        console.error("❌ Status update failed:", err);
        return res.status(500).json({ message: "Update failed" });
      }

      let mailSent = false;

      // 📧 SEND MAIL (SAFE)
      if (sendMail === true && status === "completed") {
        console.log("📧 Sending completion email...");

        try {
          mailSent = await sendTaskCompletedMail({
            to: task.email,
            userName: task.name,
            taskTitle: task.title,
          });
        } catch (e) {
          console.error("❌ Mail send failed:", e.message);
        }
      }

      return res.json({
        message: "Status updated successfully",
        mailSent,
      });
    });
  });
});


// ✏️ UPDATE TODO (FIXED)
app.put("/api/todos/:id", (req, res) => {
  const { title, user_id } = req.body;
  const { id } = req.params;
  if (!title || !title.trim() || !user_id) {
    return res.status(400).json({ message: "Title and user_id required" });
  }

  const sql = `
    UPDATE todos
    SET title = ?
    WHERE id = ? AND user_id = ?
  `;

  db.query(sql, [title, id, user_id], (err, result) => {
    if (err) {
      console.error("UPDATE ERROR:", err);
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json({ message: "Task updated successfully" });
  });
});


// ✅ UPDATE TODO PROGRESS
app.put("/api/todos/progress/:id", (req, res) => {
  const { progress } = req.body;
  const { id } = req.params;

  if (progress < 0 || progress > 100) {
    return res.status(400).json({ message: "Progress must be 0-100" });
  }

  const sql = `
    UPDATE todos
    SET progress = ?, updated_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;

  db.query(sql, [progress, id], (err, result) => {
    if (err) {
      console.error("❌ Progress update error:", err);
      return res.status(500).json({ message: "Progress update failed" });
    }
    res.json({ message: "Progress updated successfully" });
  });
});



// ✅ SOFT DELETE (archive task)
app.delete("/api/todos/:id", (req, res) => {
  const sql = "UPDATE todos SET deleted_at = NOW() WHERE id = ?";

  db.query(sql, [req.params.id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Delete failed" });
    }
    res.json({ message: "Task archived" });
  });
});


// ================= RUN =================
app.listen(port,()=>{
    console.log(`Server is running on http://localhost:${port}`);
});