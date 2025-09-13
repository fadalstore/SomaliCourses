import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Circle,
  Book,
  Clock,
  User,
  ArrowLeft
} from "lucide-react";

export default function CourseViewer() {
  const { courseId } = useParams();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [currentLectureId, setCurrentLectureId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["/api/courses", courseId],
    enabled: !!courseId,
  });

  const { data: hasAccess, isLoading: accessLoading } = useQuery({
    queryKey: ["/api/purchases/course", courseId, "access"],
    enabled: !!courseId && isAuthenticated,
  });

  const { data: progress = [] } = useQuery({
    queryKey: ["/api/progress", courseId],
    enabled: !!courseId && isAuthenticated && hasAccess?.hasAccess,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to access course content.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  // Check course access
  useEffect(() => {
    if (!accessLoading && !hasAccess?.hasAccess && isAuthenticated) {
      toast({
        title: "Access Denied",
        description: "You need to purchase this course to access its content.",
        variant: "destructive",
      });
    }
  }, [hasAccess, accessLoading, isAuthenticated, toast]);

  // Set initial lecture
  useEffect(() => {
    if (course?.sections && course.sections.length > 0 && !currentLectureId) {
      const firstSection = course.sections[0];
      if (firstSection.lectures && firstSection.lectures.length > 0) {
        setCurrentLectureId(firstSection.lectures[0].id);
      }
    }
  }, [course, currentLectureId]);

  const allLectures = course?.sections?.flatMap((section: any) => 
    section.lectures.map((lecture: any) => ({
      ...lecture,
      sectionTitle: section.title,
      sectionId: section.id
    }))
  ) || [];

  const currentLecture = allLectures.find((lecture: any) => lecture.id === currentLectureId);
  const currentLectureIndex = allLectures.findIndex((lecture: any) => lecture.id === currentLectureId);
  
  const completedLectures = progress.filter((p: any) => p.completed).length;
  const progressPercentage = allLectures.length > 0 ? (completedLectures / allLectures.length) * 100 : 0;

  const goToNextLecture = () => {
    if (currentLectureIndex < allLectures.length - 1) {
      setCurrentLectureId(allLectures[currentLectureIndex + 1].id);
      setIsPlaying(false);
    }
  };

  const goToPreviousLecture = () => {
    if (currentLectureIndex > 0) {
      setCurrentLectureId(allLectures[currentLectureIndex - 1].id);
      setIsPlaying(false);
    }
  };

  const isLectureCompleted = (lectureId: string) => {
    return progress.some((p: any) => p.lectureId === lectureId && p.completed);
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return "0:00";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:00`;
    }
    return `${mins}:00`;
  };

  if (authLoading || courseLoading || accessLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || !hasAccess?.hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">Access Denied</h2>
            <p className="text-muted-foreground mb-6">
              You need to purchase this course to access its content.
            </p>
            <Button asChild>
              <Link href={`/courses/${courseId}`}>View Course Details</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-2xl font-bold text-foreground mb-4">Course Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The course you're looking for doesn't exist.
            </p>
            <Button asChild>
              <Link href="/my-courses">Back to My Courses</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between px-4 mx-auto max-w-full">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild data-testid="button-back">
              <Link href="/my-courses">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to My Courses
              </Link>
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <h1 className="font-semibold text-foreground truncate max-w-md" data-testid="text-course-title">
              {course.title}
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground" data-testid="text-progress">
              {completedLectures} of {allLectures.length} lectures completed
            </div>
            <Progress value={progressPercentage} className="w-24" />
            <div className="text-sm font-medium text-foreground" data-testid="text-progress-percentage">
              {Math.round(progressPercentage)}%
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-4rem)]">
        {/* Video Player */}
        <div className="flex-1 flex flex-col">
          {/* Video Area */}
          <div className="flex-1 bg-black relative">
            {currentLecture ? (
              <div className="w-full h-full flex items-center justify-center">
                {currentLecture.videoUrl ? (
                  <div className="w-full h-full relative">
                    {/* Placeholder for video player */}
                    <div className="w-full h-full bg-black flex items-center justify-center">
                      <div className="text-center text-white">
                        <div className="mb-4">
                          <Book className="h-16 w-16 mx-auto mb-4 opacity-50" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2" data-testid="text-current-lecture-title">
                          {currentLecture.title}
                        </h3>
                        <p className="text-gray-300 mb-6">
                          Video content would be displayed here
                        </p>
                        <Button
                          onClick={() => setIsPlaying(!isPlaying)}
                          className="bg-primary text-primary-foreground hover:bg-primary/90"
                          data-testid="button-play-pause"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-4 w-4 mr-2" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4 mr-2" />
                              Play
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-white">
                    <Book className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold mb-2" data-testid="text-lecture-content">
                      {currentLecture.title}
                    </h3>
                    <p className="text-gray-300">
                      Lecture content
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white">
                <div className="text-center">
                  <Book className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">No lecture selected</h3>
                  <p className="text-gray-300">
                    Select a lecture from the curriculum to start learning
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="bg-card border-t border-border p-4">
            <div className="flex items-center justify-between">
              <div>
                {currentLecture && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-1" data-testid="text-lecture-title">
                      {currentLecture.title}
                    </h3>
                    <p className="text-sm text-muted-foreground" data-testid="text-section-title">
                      {currentLecture.sectionTitle}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousLecture}
                  disabled={currentLectureIndex <= 0}
                  data-testid="button-previous-lecture"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextLecture}
                  disabled={currentLectureIndex >= allLectures.length - 1}
                  data-testid="button-next-lecture"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar - Curriculum */}
        <div className="w-80 border-l border-border bg-muted/30">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-foreground mb-2" data-testid="text-curriculum-title">
              Course Content
            </h2>
            <div className="text-sm text-muted-foreground">
              {course.sections?.length || 0} sections • {allLectures.length} lectures
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-8rem)]">
            <div className="p-4 space-y-4">
              {course.sections?.map((section: any) => (
                <div key={section.id} data-testid={`section-${section.id}`}>
                  <h3 className="font-medium text-foreground mb-3 text-sm" data-testid={`text-section-${section.id}`}>
                    {section.title}
                  </h3>
                  
                  <div className="space-y-2">
                    {section.lectures.map((lecture: any) => {
                      const isCompleted = isLectureCompleted(lecture.id);
                      const isCurrent = lecture.id === currentLectureId;
                      
                      return (
                        <button
                          key={lecture.id}
                          onClick={() => {
                            setCurrentLectureId(lecture.id);
                            setIsPlaying(false);
                          }}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            isCurrent
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border hover:bg-muted text-foreground'
                          }`}
                          data-testid={`button-lecture-${lecture.id}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                              {isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                              ) : (
                                <Circle className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm mb-1 line-clamp-2" data-testid={`text-lecture-${lecture.id}`}>
                                {lecture.title}
                              </h4>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span data-testid={`text-lecture-duration-${lecture.id}`}>
                                  {formatDuration(lecture.duration)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
