import "dotenv/config";
import http from "node:http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { expressMiddleware } from "@as-integrations/express5";
import prisma from "./config/database.js";
// REST routes
import authRoutes from "./routes/auth.routes.js";
import courseRoutes from "./routes/course.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";
import lessonRoutes from "./routes/lesson.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
// Middleware
import { errorHandler } from "./middleware/error.middleware.js";
// GraphQL
import { createApolloServer } from "./graphql/index.js";
import { createGraphQLContext } from "./graphql/context.js";

const app = express();

const PORT = process.env.PORT || 5001;

// Global middleware
app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  }),
);

app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL,
      ...(process.env.NODE_ENV !== "production"
        ? ["https://studio.apollographql.com"]
        : []),
    ].filter(Boolean),

    credentials: true,

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Apollo-Require-Preflight",
      "X-Apollo-Operation-Name",
      "apollographql-client-name",
      "apollographql-client-version",
    ],
  })
);

app.use(express.json());

app.use(cookieParser());

// REST API routes
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/courses/:courseId/lessons", lessonRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "LMS API is running",
  });
});

// Database health check
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "LMS API and database are connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Server initialization
async function startServer() {
  // Create HTTP server using Express
  const httpServer = http.createServer(app);

  // Initialize Apollo Server
  const apolloServer = createApolloServer(httpServer);

  // Start Apollo Server
  await apolloServer.start();

  // Register GraphQL endpoint
  app.use(
    "/graphql",
    expressMiddleware(apolloServer, {
      context: async ({ req }) => {
        return createGraphQLContext({
          req,
          prisma,
        });
      },
    }),
  );

  // Global 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "Route not found",
    });
  });

  // Global error handler
  app.use(errorHandler);

  // Start HTTP server
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`REST API: http://localhost:${PORT}/api`);
    console.log(`GraphQL API: http://localhost:${PORT}/graphql`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
  });
}

// Start application
startServer().catch((error) => {
  console.error("Failed to start server:", error);

  process.exit(1);
});
