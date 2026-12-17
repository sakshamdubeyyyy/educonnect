import { Link, useLocation } from "react-router-dom";
import { Menu, ChevronRight, LayoutDashboard } from "lucide-react";
import ThemeToggle from "../ui/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../lib/utils";

const routeLabels = {
  "/admin/dashboard": "Overview",
  "/admin/courses": "Manage Courses",
  "/admin/courses/create": "Create Course",
  "/student/dashboard": "Overview",
  "/student/my-courses": "My Courses",
  "/courses": "Explore Courses",
  "/unauthorized": "Access Restricted",
};

function getPageTitle(pathname) {
  if (routeLabels[pathname]) {
    return routeLabels[pathname];
  }

  if (pathname.endsWith("/learn")) return "Course Learning";
  if (pathname.endsWith("/attempts")) return "Quiz Attempts";
  if (pathname.includes("/quiz-results/")) return "Quiz Results";
  if (pathname.includes("/lessons/") && pathname.endsWith("/edit"))
    return "Edit Lesson";
  if (pathname.includes("/lessons/") && pathname.endsWith("/create"))
    return "Create Lesson";
  if (pathname.startsWith("/admin/quizzes/")) return "Quiz Builder";
  if (pathname.endsWith("/edit")) return "Edit Content";
  if (pathname.endsWith("/create")) return "Create Content";
  if (pathname.endsWith("/lessons")) return "Manage Lessons";
  if (pathname.endsWith("/quizzes")) return "Manage Quizzes";
  if (pathname.includes("/quizzes/")) return "Assessment";
  if (pathname.includes("/courses/")) return "Course Details";

  return "Workspace";
}

export default function Navbar({ onMenuClick, mobileOpen = false }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const dashboardPath =
    user?.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard";

  return (
    <header
      className="glass-surface sticky top-0 z-30
                 flex h-16 shrink-0 items-center justify-between
                 gap-3 border-b border-border px-4 sm:px-6"
    >
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-muted-foreground
                     hover:bg-surface-hover lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <Link
            to={dashboardPath}
            aria-label="Dashboard"
            className="hidden text-muted-foreground
                       hover:text-primary sm:block"
          >
            <LayoutDashboard size={17} />
          </Link>

          <ChevronRight
            size={14}
            className="hidden text-muted-foreground sm:block"
          />

          <span className="truncate font-medium text-foreground">
            {getPageTitle(pathname)}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <ThemeToggle />

        <div className="hidden h-7 w-px bg-border sm:block" />

        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center
                       rounded-full bg-primary-soft
                       text-xs font-bold text-primary"
          >
            {getInitials(user?.name)}
          </div>

          <div className="hidden md:block">
            <p className="max-w-32 truncate text-sm font-semibold">
              {user?.name}
            </p>

            <p className="text-xs text-muted-foreground">
              {user?.role === "ADMIN" ? "Administrator" : "Student"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
