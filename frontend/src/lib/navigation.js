import {
  LayoutDashboard,
  BookOpen,
  LibraryBig,
  PlusCircle,
  Compass,
  User,
  MessageSquare,
  Users,
} from "lucide-react";

export const adminNavigation = [
  {
    label: "Overview",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Manage Courses",
    path: "/admin/courses",
    icon: BookOpen,
  },
  {
    label: "Create Course",
    path: "/admin/courses/create",
    icon: PlusCircle,
  },
  {
    label: "Course Catalog",
    path: "/courses",
    icon: Compass,
  },
];

export const studentNavigation = [
  {
    label: "Overview",
    path: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Explore Courses",
    path: "/courses",
    icon: Compass,
  },
  {
    label: "My Courses",
    path: "/student/my-courses",
    icon: LibraryBig,
  },
  {
    label: "My Profile",
    path: "/profile",
    icon: User,
  },
  {
    label: "Community",
    path: "/community",
    icon: MessageSquare,
  },
  {
    label: "Discover Learners",
    path: "/community/discover",
    icon: Users,
  },
];
