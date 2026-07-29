require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");

const app = express();

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const PORT = process.env.PORT || 3000;

//
// USERS
//

// Get all users
app.get("/users", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users ORDER BY id"
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get one user
app.get("/users/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE id=$1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Create user
app.post("/users", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const result = await pool.query(
      `INSERT INTO users
      (username,email,password_hash)
      VALUES($1,$2,$3)
      RETURNING *`,
      [username, email, password]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

//
// POSTS
//

// Get all posts
app.get("/posts", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        posts.id,
        posts.content,
        posts.created_at,
        users.username
      FROM posts
      JOIN users
        ON posts.user_id = users.id
      ORDER BY posts.id
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get one post
app.get("/posts/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        posts.id,
        posts.content,
        posts.created_at,
        users.username
      FROM posts
      JOIN users
        ON posts.user_id = users.id
      WHERE posts.id=$1
      `,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Post not found",
      });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Create post
app.post("/posts", async (req, res) => {
  try {
    const { user_id, content } = req.body;

    const result = await pool.query(
      `
      INSERT INTO posts
      (user_id,content)
      VALUES($1,$2)
      RETURNING *
      `,
      [user_id, content]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});