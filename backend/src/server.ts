import "express";
import app from "./app.js";

const PORT = Number(process.env.PORT || 3001);

// Start the backend server locally (Vercel handles requests via the default export)
if (!process.env.VERCEL) {
  app.listen(PORT, "127.0.0.1", () => {
    console.log("The OS - Identity Backend");
    console.log(`Server running at http://127.0.0.1:${PORT}`);
  });
}

export default app;
