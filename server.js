const express = require("express");

const app = express();

// Render provides this.
// Locally it will fall back to 3000.
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("Hello from backend!");
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});