import ConfirmProvider from "./components/ui/ConfirmProvider";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./components/layout/DashboardLayout";

// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Dashboards
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

// Courses
import AdminCourses from "./components/courses/AdminCourses";
import CreateCourse from "./components/courses/CreateCourse";
import EditCourse from "./components/courses/EditCourse";
import CourseCatalog from "./pages/student/CourseCatalog";
import CourseDetails from "./components/courses/CourseDetails";

// Enrollment and learning
import MyCourses from "./pages/student/MyCourses";
import CourseLearning from "./pages/student/CourseLearning";

// Lesson management
import AdminLessons from "./pages/admin/AdminLessons";
import CreateLesson from "./pages/admin/CreateLesson";
import EditLesson from "./pages/admin/EditLesson";

// Quiz management
import AdminQuizzes from "./pages/admin/quizzes/AdminQuizzes";
import ManageQuiz from "./pages/admin/quizzes/ManageQuiz";

// Student assessments
import TakeQuiz from "./pages/student/quizzes/TakeQuiz";
import QuizResult from "./pages/student/quizzes/QuizResult";
import QuizAttempts from "./pages/student/quizzes/QuizAttempts";

// Profile
import MyProfile from "./pages/profile/MyProfile";
import LearnerProfile from "./pages/profile/LearnerProfile";
import EditProfile from "./pages/profile/EditProfile";

// Community
import CommunityFeed from "./pages/community/CommunityFeed";
import CreatePost from "./pages/community/CreatePost";
import EditPost from "./pages/community/EditPost";
import PostDetails from "./pages/community/PostDetails";

// Learner discovery and follow relationships
import DiscoverLearners from "./pages/community/DiscoverLearners";
import FollowersPage from "./pages/community/FollowersPage";
import FollowingPage from "./pages/community/FollowingPage";

// Hooks
import { useAuth } from "./hooks/useAuth";

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-dvh items-center
                   justify-center bg-background"
      >
        <div
          aria-label="Loading"
          className="h-8 w-8 animate-spin rounded-full
                     border-2 border-border border-t-primary"
        />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={user.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard"}
      replace
    />
  );
}

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        gutter={12}
        toastOptions={{
          duration: 3000,
          style: {
            background: "var(--lms-surface-elevated)",
            color: "var(--lms-foreground)",
            border: "1px solid var(--lms-border)",
            borderRadius: "14px",
            padding: "14px 16px",
            fontSize: "14px",
            boxShadow: "var(--lms-shadow-elevated)",
          },
          success: {
            iconTheme: {
              primary: "var(--lms-success)",
              secondary: "var(--lms-surface)",
            },
          },
          error: {
            iconTheme: {
              primary: "var(--lms-destructive)",
              secondary: "var(--lms-surface)",
            },
          },
        }}
      />

      <ConfirmProvider>
        <Routes>
          {/* Home */}

          <Route path="/" element={<HomeRedirect />} />

          {/* Authentication */}

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />
          </Route>

          {/* Authenticated workspace */}

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Admin routes */}

              <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />

                <Route path="/admin/courses" element={<AdminCourses />} />

                <Route
                  path="/admin/courses/create"
                  element={<CreateCourse />}
                />

                <Route
                  path="/admin/courses/:id/edit"
                  element={<EditCourse />}
                />

                <Route
                  path="/admin/courses/:id"
                  element={<CourseDetails isAdmin />}
                />

                <Route
                  path="/admin/courses/:courseId/lessons"
                  element={<AdminLessons />}
                />

                <Route
                  path="/admin/courses/:courseId/lessons/create"
                  element={<CreateLesson />}
                />

                <Route
                  path="/admin/courses/:courseId/lessons/:lessonId/edit"
                  element={<EditLesson />}
                />

                <Route
                  path="/admin/courses/:courseId/quizzes"
                  element={<AdminQuizzes />}
                />

                <Route path="/admin/quizzes/:quizId" element={<ManageQuiz />} />
              </Route>

              {/* Student routes */}

              <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
                <Route
                  path="/student/dashboard"
                  element={<StudentDashboard />}
                />

                <Route path="/student/my-courses" element={<MyCourses />} />

                <Route
                  path="/student/courses/:courseId/learn"
                  element={<CourseLearning />}
                />

                <Route path="/student/quizzes/:quizId" element={<TakeQuiz />} />

                <Route
                  path="/student/quizzes/:quizId/attempts"
                  element={<QuizAttempts />}
                />

                <Route
                  path="/student/quiz-results/:attemptId"
                  element={<QuizResult />}
                />

                {/* Learner profile routes */}

                <Route path="/profile" element={<MyProfile />} />

                <Route path="/profile/edit" element={<EditProfile />} />
              </Route>

              {/* Shared routes */}

              <Route
                element={<ProtectedRoute allowedRoles={["ADMIN", "STUDENT"]} />}
              >
                <Route path="/courses" element={<CourseCatalog />} />

                <Route path="/courses/:id" element={<CourseDetails />} />

                {/* View another learner's profile */}

                <Route path="/learners/:userId" element={<LearnerProfile />} />
              </Route>

              {/* Community routes */}

              <Route path="/community" element={<CommunityFeed />} />

              <Route path="/community/posts/create" element={<CreatePost />} />

              <Route
                path="/community/posts/:postId"
                element={<PostDetails />}
              />

              <Route
                path="/community/posts/:postId/edit"
                element={<EditPost />}
              />

              {/* Learner discovery route */}

              <Route
                path="/community/discover"
                element={<DiscoverLearners />}
              />

              {/* Followers route */}

              <Route
                path="/learners/:learnerId/followers"
                element={<FollowersPage />}
              />

              {/* Following route */}

              <Route
                path="/learners/:learnerId/following"
                element={<FollowingPage />}
              />

              {/* Unauthorized */}

              <Route path="/unauthorized" element={<Unauthorized />} />
            </Route>
          </Route>

          {/* Fallback */}

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ConfirmProvider>
    </>
  );
}
