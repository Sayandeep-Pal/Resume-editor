const express = require("express");
const cors = require("cors");
const resumeRoutes = require("./routes/resumeRoutes");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "5mb" })); // Important for handling large text

app.use("/api/resume", resumeRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
