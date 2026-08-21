import express from "express";
import authRoutes from "./src/routes/auth.route.js";
import serviceRoutes from "./src/routes/service.route.js";
import categoryRoutes from "./src/routes/category.route.js";
import bookingRoutes from "./src/routes/booking.route.js";
import errorHandler from "./src/middlewares/error.handler.js";
import { authenticate } from "./src/middlewares/auth.middleware.js";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/bookings", authenticate, bookingRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log("Server running!");
});
