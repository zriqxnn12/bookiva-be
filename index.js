import express from "express";
import authRoutes from "./src/routes/auth.route.js";
import serviceRoutes from "./src/routes/service.route.js";
import categoryRoutes from "./src/routes/category.route.js";
import bookingRoutes from "./src/routes/booking.route.js";
import paymentRoutes from "./src/routes/payment.route.js";
import adminRoutes from "./src/routes/admin.route.js";
import errorHandler from "./src/middlewares/error.handler.js";
import dotenv from "dotenv";
import cors from "cors";
import "./src/config/passport.js";
import passport from "passport";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(passport.initialize());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log("Server running!");
});
