// Local development only. Vercel does not use this file.
import app from "./index.js";
import { connectDB } from "./config/db.js";

connectDB()
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection failed:", err.message));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));

