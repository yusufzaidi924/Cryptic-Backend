import express from "express";

const webRoutes = express.Router();

// Define routes for web/
webRoutes.get("/test/", (req, res) => {
  // Handle GET request for /web/
  res.send("SSSSSSSSSSSSSSS");
});

// Export the webRoutes
module.exports = webRoutes;
