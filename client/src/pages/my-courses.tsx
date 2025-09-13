import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Play, Clock, User } from "lucide-react";

export default function MyCourses() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: purchases = [], isLoading } = useQuery({
    queryKey: ["/api/purchases"],
    enabled: isAuthenticated,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to view your courses.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const formatDuration = (minutes?: number) => {
    if (!minutes) return "Duration not specified";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-7xl py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 max-w-7xl py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-4" data-testid="text-my-courses-title">
            My Courses
          </h1>
          <p className="text-lg text-muted-foreground" data-testid="text-my-courses-description">
            Continue your learning journey with your purchased courses
          </p>
        </div>

        {/* Stats */}
        {purchases.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-foreground mb-2" data-testid="text-total-courses">
                  {purchases.length}
                </div>
                <div className="text-sm text-muted-foreground">Total Courses</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-foreground mb-2" data-testid="text-total-hours">
                  {Math.round(purchases.reduce((total: number, purchase: any) => {
                    return total + (purchase.course.duration || 0);
                  }, 0) / 60)}h
                </div>
                <div className="text-sm text-muted-foreground">Total Content</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-foreground mb-2" data-testid="text-completed-courses">
                  0
                </div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Course Grid */}
        {purchases.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {purchases.map((purchase: any) => (
              <Card
                key={purchase.id}
                className="overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer border border-border"
                data-testid={`card-my-course-${purchase.course.id}`}
              >
                <Link href={`/learn/${purchase.course.id}`}>
                  <div className="relative">
                    <img
                      src={purchase.course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop"}
                      alt={purchase.course.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      data-testid={`img-my-course-${purchase.course.id}`}
                    />
                    
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <Button
                        size="lg"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full"
                        data-testid={`button-continue-${purchase.course.id}`}
                      >
                        <Play className="h-5 w-5 mr-2" />
                        Continue Learning
                      </Button>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-2">
                      <Progress value={0} className="h-1" />
                      <div className="text-white text-xs mt-1">0% Complete</div>
                    </div>
                  </div>
                  
                  <CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs" data-testid={`badge-level-${purchase.course.id}`}>
                        {purchase.course.level}
                      </Badge>
                      <Badge variant="outline" className="text-xs" data-testid={`badge-purchased-${purchase.course.id}`}>
                        Purchased
                      </Badge>
                    </div>
                    
                    <h3 className="font-bold text-lg text-foreground mb-2 line-clamp-2" data-testid={`text-course-title-${purchase.course.id}`}>
                      {purchase.course.title}
                    </h3>
                    
                    {/* Instructor Info */}
                    {purchase.course.instructor && (
                      <div className="flex items-center mb-4">
                        <Avatar className="w-8 h-8 mr-3">
                          <AvatarImage src={purchase.course.instructor.profileImageUrl} alt={purchase.course.instructor.name} />
                          <AvatarFallback>
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm">
                          <div className="font-medium text-foreground" data-testid={`text-instructor-${purchase.course.id}`}>
                            {purchase.course.instructor.name}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Course Stats */}
                    <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span data-testid={`text-duration-${purchase.course.id}`}>
                          {formatDuration(purchase.course.duration)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        <span data-testid={`text-lectures-${purchase.course.id}`}>
                          {purchase.course.totalLectures || 0} lectures
                        </span>
                      </div>
                    </div>
                    
                    {/* Purchase Date */}
                    <div className="text-xs text-muted-foreground mb-4" data-testid={`text-purchase-date-${purchase.course.id}`}>
                      Purchased on {new Date(purchase.createdAt).toLocaleDateString()}
                    </div>
                    
                    <Button className="w-full" asChild data-testid={`button-start-course-${purchase.course.id}`}>
                      <Link href={`/learn/${purchase.course.id}`}>
                        <Play className="h-4 w-4 mr-2" />
                        Start Course
                      </Link>
                    </Button>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-foreground mb-4" data-testid="text-no-courses-title">
              No Courses Yet
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto" data-testid="text-no-courses-description">
              You haven't purchased any courses yet. Browse our catalog to find courses that match your interests.
            </p>
            <Button asChild size="lg" data-testid="button-browse-courses">
              <Link href="/courses">
                <BookOpen className="h-4 w-4 mr-2" />
                Browse Courses
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
