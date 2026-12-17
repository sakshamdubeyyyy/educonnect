import LoadingSpinner from "../../components/common/LoadingSpinner";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { getLessons, getLessonById } from "../../api/lesson.api";
import { getCourseProgress, completeLesson } from "../../api/progress.api";

import LessonSidebar from "../../components/lessons/LessonSidebar";
import LessonContent from "../../components/lessons/LessonContent";
import CourseQuizzes from "../../components/quizzes/CourseQuizzes";
import CourseDiscussion from "../../components/community/CourseDiscussion";

export default function CourseLearning() {
  const { courseId } = useParams();

  return <LearningWorkspace key={courseId} courseId={courseId} />;
}

function LearningWorkspace({ courseId }) {
  const reduced = useReducedMotion();
  const [retry, setRetry] = useState(0);

  // URL-based tab navigation
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab =
    searchParams.get("tab") === "discussion" ? "discussion" : "lessons";

  function changeTab(tab) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      next.set("tab", tab);

      return next;
    });
  }

  // Lesson and progress state
  const [lessons, setLessons] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [progress, setProgress] = useState(null);

  const [loading, setLoading] = useState(true);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [completing, setCompleting] = useState(false);

  const [error, setError] = useState("");
  const [lessonError, setLessonError] = useState("");

  // Load lessons and course progress.
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setActiveLessonId(null);
    setActiveLesson(null);

    const loadCourse = async () => {
      try {
        const [lessonData, progressData] = await Promise.all([
          getLessons(courseId),
          getCourseProgress(courseId),
        ]);

        if (!active) return;

        setLessons(lessonData);
        setProgress(progressData);

        const firstIncomplete = lessonData.find((lesson) => !lesson.completed);

        setActiveLessonId(firstIncomplete?.id || lessonData[0]?.id || null);
      } catch (error) {
        if (active) {
          setError(error.response?.data?.message || "Unable to load course");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCourse();

    return () => {
      active = false;
    };
  }, [courseId]);

  // Load the selected lesson.
  useEffect(() => {
    if (!activeLessonId) return;

    let active = true;

    setLessonLoading(true);
    setActiveLesson(null);
    setLessonError("");

    getLessonById(courseId, activeLessonId)
      .then((data) => {
        if (active) setActiveLesson(data);
      })
      .catch((error) => {
        if (active) {
          setLessonError(
            error.response?.data?.message || "Unable to load lesson",
          );
        }
      })
      .finally(() => {
        if (active) setLessonLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId, activeLessonId, retry]);

  // Mark the selected lesson completed.
  const handleComplete = async () => {
    if (!activeLesson || completing) return;

    const lessonId = activeLesson.id;

    try {
      setCompleting(true);
      setLessonError("");

      const updatedProgress = await completeLesson(courseId, lessonId);

      setProgress(updatedProgress);

      setLessons((previous) =>
        previous.map((lesson) =>
          lesson.id === lessonId ? { ...lesson, completed: true } : lesson,
        ),
      );

      setActiveLesson((previous) =>
        previous?.id === lessonId ? { ...previous, completed: true } : previous,
      );
    } catch (error) {
      setLessonError(
        error.response?.data?.message || "Unable to complete lesson",
      );
    } finally {
      setCompleting(false);
    }
  };

  // Lesson navigation
  const activeIndex = lessons.findIndex(
    (lesson) => lesson.id === activeLessonId,
  );

  const handlePrevious = () => {
    if (activeIndex > 0 && !completing) {
      setActiveLessonId(lessons[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex >= 0 && activeIndex < lessons.length - 1 && !completing) {
      setActiveLessonId(lessons[activeIndex + 1].id);
    }
  };

  // Course loading state
  if (loading) {
    return <LoadingSpinner message="Loading course..." />;
  }

  // Course error state
  if (error) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-destructive">{error}</p>

        <Link to="/student/my-courses" className="text-primary">
          Back to My Courses
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6"
    >
      <Link to="/student/my-courses" className="text-sm text-primary">
        Back to My Courses
      </Link>

      {/* Course completion banner */}

      {progress?.isCompleted && (
        <div
          className="rounded-2xl border border-border
                     border-success/30 bg-success/10
                     p-5 text-success"
        >
          Congratulations! You have completed all lessons in this course.
        </div>
      )}

      {/* Course tab navigation */}

      <nav
        aria-label="Course sections"
        className="flex gap-5 border-b border-border"
      >
        {[
          { id: "lessons", label: "Lessons" },
          { id: "discussion", label: "Discussions" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => changeTab(tab.id)}
            className={`border-b-2 px-4 py-3 text-sm
                        transition-colors duration-200 ${
                          activeTab === tab.id
                            ? "border-primary font-semibold text-primary"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Lessons tab */}

      {activeTab === "lessons" && (
        <>
          {/* Course lessons section */}

          {lessons.length === 0 ? (
            <div
              className="rounded-2xl border border-border
                         p-8 text-center"
            >
              No lessons are available in this course yet.
            </div>
          ) : (
            <div
              className="grid items-start gap-6
                         xl:grid-cols-[300px_minmax(0,1fr)]"
            >
              <LessonSidebar
                lessons={lessons}
                activeLessonId={activeLessonId}
                progress={progress}
                disabled={completing}
                onSelectLesson={(lessonId) => {
                  if (!completing) {
                    setActiveLessonId(lessonId);
                  }
                }}
              />

              <div className="space-y-4">
                {lessonError && (
                  <div
                    role="alert"
                    className="rounded-xl border
                               border-destructive/30
                               bg-destructive/10 p-4
                               text-destructive"
                  >
                    {lessonError}

                    {!activeLesson && (
                      <button
                        type="button"
                        className="ml-3 underline"
                        onClick={() => setRetry((n) => n + 1)}
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}

                {lessonLoading ? (
                  <LoadingSpinner message="Loading lesson..." />
                ) : (
                  <LessonContent
                    key={activeLessonId}
                    lesson={
                      activeLesson
                        ? {
                            ...activeLesson,
                            completed:
                              lessons.find((l) => l.id === activeLessonId)
                                ?.completed || activeLesson.completed,
                          }
                        : null
                    }
                    completing={completing}
                    onComplete={handleComplete}
                    onPrevious={handlePrevious}
                    onNext={handleNext}
                    hasPrevious={activeIndex > 0}
                    hasNext={
                      activeIndex >= 0 && activeIndex < lessons.length - 1
                    }
                  />
                )}
              </div>
            </div>
          )}

          {/* Course quizzes and assessments section */}

          <CourseQuizzes courseId={courseId} />
        </>
      )}

      {/* Discussions tab */}

      {activeTab === "discussion" && <CourseDiscussion courseId={courseId} />}
    </motion.div>
  );
}
