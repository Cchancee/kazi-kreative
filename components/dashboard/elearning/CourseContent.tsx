import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { learnerService } from '@/lib/learnerService';
import { useParams } from 'next/navigation';

export default function CourseContent() {
  const router = useRouter();
  const params = useParams()
  const id = params.id
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentModule, setCurrentModule] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);

  useEffect(() => {
    if (id) {
      fetchCourseContent();
    }
  }, [id]);

  const fetchCourseContent = async () => {
    try {
      setLoading(true);
      const response = await learnerService.getCourse(id);
      
      if (!response.ok) {
        throw new Error('Failed to fetch course content');
      }
      
      const data = await response.json();
      setCourse(data);
      
      // Set first module and lesson as default
      if (data.modules && data.modules.length > 0) {
        setCurrentModule(data.modules[0]);
        if (data.modules[0].lessons && data.modules[0].lessons.length > 0) {
          setCurrentLesson(data.modules[0].lessons[0]);
        }
      }
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const markLessonComplete = (moduleId, lessonId) => {
    setCompletedLessons([...completedLessons, { moduleId, lessonId }]);
    
    // Here you would typically send this to your backend
    // saveProgress(moduleId, lessonId);
  };

  const isLessonCompleted = (moduleId, lessonId) => {
    return completedLessons.some(
      item => item.moduleId === moduleId && item.lessonId === lessonId
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course content...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600">{error || 'Course not found'}</p>
          <Link href="/courses" className="mt-4 inline-block text-blue-600 hover:underline">
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/courses" className="text-blue-600 hover:underline flex items-center">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Courses
              </Link>
              <h1 className="text-2xl font-bold text-gray-900 mt-2">{course.title}</h1>
            </div>
            <div className="text-sm text-gray-500">
              Progress: {Math.round((completedLessons.length / course.totalLessons) * 100)}%
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Course Navigation */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-lg shadow-sm border p-4 sticky top-4">
              <h2 className="font-semibold text-lg mb-4">Course Content</h2>
              
              <div className="space-y-4">
                {course.modules?.map((module, moduleIndex) => (
                  <div key={module.id} className="border rounded-lg">
                    <button
                      onClick={() => setCurrentModule(module)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-t-lg"
                    >
                      <div className="flex items-center">
                        <span className="font-medium">Module {moduleIndex + 1}:</span>
                        <span className="ml-2 text-gray-700">{module.title}</span>
                      </div>
                      <svg 
                        className={`w-5 h-5 transform transition-transform ${
                          currentModule?.id === module.id ? 'rotate-180' : ''
                        }`} 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {currentModule?.id === module.id && (
                      <div className="p-2">
                        {module.lessons?.map((lesson, lessonIndex) => (
                          <button
                            key={lesson.id}
                            onClick={() => setCurrentLesson(lesson)}
                            className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${
                              currentLesson?.id === lesson.id
                                ? 'bg-blue-50 text-blue-700'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center flex-1">
                              <span className="text-sm text-gray-500 w-8">
                                {String(lessonIndex + 1).padStart(2, '0')}
                              </span>
                              <span className="text-sm flex-1">{lesson.title}</span>
                              {isLessonCompleted(module.id, lesson.id) && (
                                <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:w-2/3">
            {currentLesson ? (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {currentLesson.title}
                  </h2>
                  {currentLesson.duration && (
                    <p className="text-sm text-gray-500">
                      Duration: {currentLesson.duration}
                    </p>
                  )}
                </div>

                {/* Video Player (if lesson has video) */}
                {currentLesson.videoUrl && (
                  <div className="aspect-w-16 aspect-h-9 mb-6">
                    <iframe
                      src={currentLesson.videoUrl}
                      className="w-full h-full rounded-lg"
                      allowFullScreen
                    ></iframe>
                  </div>
                )}

                {/* Lesson Content */}
                <div className="prose max-w-none mb-8">
                  <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                </div>

                {/* Resources */}
                {currentLesson.resources && currentLesson.resources.length > 0 && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-lg mb-3">Resources</h3>
                    <div className="space-y-2">
                      {currentLesson.resources.map((resource, index) => (
                        <a
                          key={index}
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center p-3 border rounded-lg hover:bg-gray-50"
                        >
                          <svg className="w-5 h-5 text-gray-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span>{resource.name}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between border-t pt-6">
                  <button
                    onClick={() => markLessonComplete(currentModule.id, currentLesson.id)}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      isLessonCompleted(currentModule.id, currentLesson.id)
                        ? 'bg-green-100 text-green-700 cursor-default'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                    disabled={isLessonCompleted(currentModule.id, currentLesson.id)}
                  >
                    {isLessonCompleted(currentModule.id, currentLesson.id)
                      ? 'Completed'
                      : 'Mark as Complete'}
                  </button>

                  <div className="flex space-x-2">
                    <button className="px-4 py-2 border rounded-lg hover:bg-gray-50">
                      Previous Lesson
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Next Lesson
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <h3 className="text-xl font-medium text-gray-900 mb-2">
                  No Content Available
                </h3>
                <p className="text-gray-500">
                  This course doesn't have any lessons yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}