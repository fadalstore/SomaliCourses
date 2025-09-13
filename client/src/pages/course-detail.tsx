import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Star, 
  Users, 
  Clock, 
  Play, 
  FileText, 
  Code, 
  Infinity, 
  Smartphone, 
  Award, 
  ChevronDown,
  ChevronUp,
  User,
  ShoppingCart
} from "lucide-react";

export default function CourseDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const { data: course, isLoading } = useQuery({
    queryKey: ["/api/courses", id],
    queryFn: () => fetch(`/api/courses/${id}`).then(res => res.json()),
    enabled: !!id,
  });

  const { data: hasAccess } = useQuery({
    queryKey: ["/api/purchases/course", id, "access"],
    queryFn: () => fetch(`/api/purchases/course/${id}/access`).then(res => res.json()),
    enabled: !!id && isAuthenticated,
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart", { courseId: id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to Cart",
        description: `${course?.title} has been added to your cart.`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Sign in Required",
          description: "Please sign in to add courses to your cart.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }
      
      toast({
        title: "Error",
        description: error.message || "Failed to add course to cart",
        variant: "destructive",
      });
    },
  });

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to add courses to your cart.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    addToCartMutation.mutate();
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return "Duration not specified";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  const calculateTotalDuration = () => {
    if (!course?.sections) return 0;
    return course.sections.reduce((total: number, section: any) => {
      return total + section.lectures.reduce((sectionTotal: number, lecture: any) => {
        return sectionTotal + (lecture.duration || 0);
      }, 0);
    }, 0);
  };

  const totalLectures = course?.sections?.reduce((total: number, section: any) => {
    return total + section.lectures.length;
  }, 0) || 0;

  const totalDuration = calculateTotalDuration();

  if (isLoading) {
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

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-7xl py-8">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">Course Not Found</h2>
            <p className="text-muted-foreground mb-6">The course you're looking for doesn't exist.</p>
            <Button asChild>
              <Link href="/courses">Browse Courses</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 max-w-7xl py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Course Info */}
          <div className="lg:col-span-2">
            {/* Course Preview */}
            <div className="aspect-video bg-muted rounded-lg mb-6 relative overflow-hidden">
              <img
                src={course.imageUrl || "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=450&fit=crop"}
                alt={course.title}
                className="w-full h-full object-cover"
                data-testid="img-course-preview"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Button
                  size="lg"
                  className="w-16 h-16 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors shadow-lg"
                  data-testid="button-play-preview"
                >
                  <Play className="h-6 w-6 ml-1" />
                </Button>
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-course-title">
              {course.title}
            </h1>
            
            <div className="flex items-center gap-4 mb-6 text-sm">
              {course.rating && (
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                  <span className="font-medium" data-testid="text-course-rating">
                    {parseFloat(course.rating).toFixed(1)}
                  </span>
                  {course.totalRatings && (
                    <span className="text-muted-foreground" data-testid="text-total-ratings">
                      ({course.totalRatings.toLocaleString()} ratings)
                    </span>
                  )}
                </div>
              )}
              {course.totalStudents && (
                <div className="text-muted-foreground" data-testid="text-total-students">
                  {course.totalStudents.toLocaleString()} students
                </div>
              )}
              <div className="text-muted-foreground" data-testid="text-last-updated">
                Last updated {new Date(course.updatedAt).toLocaleDateString()}
              </div>
            </div>

            <div className="flex items-center gap-2 mb-6">
              {course.category && (
                <Badge variant="secondary" data-testid="badge-category">
                  {course.category.name}
                </Badge>
              )}
              <Badge variant="outline" data-testid="badge-level">
                {course.level}
              </Badge>
              {course.isBestseller && (
                <Badge className="bg-primary text-primary-foreground" data-testid="badge-bestseller">
                  Bestseller
                </Badge>
              )}
              {course.isNew && (
                <Badge className="bg-accent text-accent-foreground" data-testid="badge-new">
                  New
                </Badge>
              )}
            </div>
            
            <p className="text-muted-foreground mb-8 leading-relaxed text-lg" data-testid="text-course-description">
              {course.description || course.shortDescription}
            </p>

            {/* Instructor Info */}
            {course.instructor && (
              <Card className="mb-8">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-4">Your Instructor</h3>
                  <div className="flex items-start gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={course.instructor.profileImageUrl} alt={course.instructor.name} />
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg text-foreground mb-1" data-testid="text-instructor-name">
                        {course.instructor.name}
                      </h4>
                      {course.instructor.title && (
                        <p className="text-muted-foreground mb-2" data-testid="text-instructor-title">
                          {course.instructor.title}
                        </p>
                      )}
                      {course.instructor.bio && (
                        <p className="text-sm text-muted-foreground" data-testid="text-instructor-bio">
                          {course.instructor.bio}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Course Content/Curriculum */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-foreground" data-testid="text-curriculum-title">
                Course Content
              </h3>
              {course.sections && course.sections.length > 0 && (
                <div className="text-sm text-muted-foreground mb-4" data-testid="text-course-stats">
                  {course.sections.length} sections • {totalLectures} lectures • {formatDuration(totalDuration)} total length
                </div>
              )}
              
              <div className="space-y-3">
                {course.sections && course.sections.length > 0 ? (
                  course.sections.map((section: any) => {
                    const isExpanded = expandedSections.includes(section.id);
                    const sectionDuration = section.lectures.reduce((total: number, lecture: any) => {
                      return total + (lecture.duration || 0);
                    }, 0);
                    
                    return (
                      <Collapsible key={section.id}>
                        <Card className="overflow-hidden">
                          <CollapsibleTrigger
                            className="w-full"
                            onClick={() => toggleSection(section.id)}
                            data-testid={`button-section-${section.id}`}
                          >
                            <CardContent className="p-4 hover:bg-muted transition-colors">
                              <div className="flex items-center justify-between">
                                <span className="font-medium text-foreground text-left" data-testid={`text-section-title-${section.id}`}>
                                  {section.title}
                                </span>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <span data-testid={`text-section-stats-${section.id}`}>
                                    {section.lectures.length} lectures • {formatDuration(sectionDuration)}
                                  </span>
                                  {isExpanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="border-t border-border">
                              <div className="p-4 space-y-2">
                                {section.lectures.map((lecture: any) => (
                                  <div
                                    key={lecture.id}
                                    className="flex items-center justify-between text-sm py-2"
                                    data-testid={`lecture-${lecture.id}`}
                                  >
                                    <div className="flex items-center gap-2">
                                      <Play className="h-3 w-3 text-muted-foreground" />
                                      <span data-testid={`text-lecture-title-${lecture.id}`}>
                                        {lecture.title}
                                      </span>
                                      {lecture.isFree && (
                                        <Badge variant="outline" className="text-xs">
                                          Preview
                                        </Badge>
                                      )}
                                    </div>
                                    <span className="text-muted-foreground" data-testid={`text-lecture-duration-${lecture.id}`}>
                                      {formatDuration(lecture.duration)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </CollapsibleContent>
                        </Card>
                      </Collapsible>
                    );
                  })
                ) : (
                  <Card>
                    <CardContent className="p-6 text-center">
                      <p className="text-muted-foreground" data-testid="text-no-curriculum">
                        Course curriculum is being prepared. Check back soon!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
          
          {/* Purchase Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-3xl font-bold text-foreground" data-testid="text-course-price">
                      ${parseFloat(course.price).toFixed(2)}
                    </span>
                    {course.originalPrice && parseFloat(course.originalPrice) > parseFloat(course.price) && (
                      <span className="text-lg text-muted-foreground line-through" data-testid="text-original-price">
                        ${parseFloat(course.originalPrice).toFixed(2)}
                      </span>
                    )}
                  </div>
                  {course.originalPrice && parseFloat(course.originalPrice) > parseFloat(course.price) && (
                    <div className="text-sm text-destructive font-medium" data-testid="text-discount">
                      {Math.round((1 - parseFloat(course.price) / parseFloat(course.originalPrice)) * 100)}% off
                    </div>
                  )}
                </div>
                
                <div className="space-y-3 mb-6">
                  {hasAccess?.hasAccess ? (
                    <Button className="w-full" size="lg" asChild data-testid="button-continue-learning">
                      <Link href={`/learn/${course.id}`}>Continue Learning</Link>
                    </Button>
                  ) : (
                    <>
                      <Button
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                        size="lg"
                        onClick={handleAddToCart}
                        disabled={addToCartMutation.isPending}
                        data-testid="button-add-to-cart"
                      >
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
                      </Button>
                      <Button
                        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-colors"
                        size="lg"
                        asChild
                        data-testid="button-buy-now"
                      >
                        <Link href="/checkout">Buy Now</Link>
                      </Button>
                    </>
                  )}
                </div>
                
                <div className="text-center text-xs text-muted-foreground mb-6">
                  30-Day Money-Back Guarantee
                </div>
                
                <Separator className="mb-6" />
                
                <div className="space-y-4">
                  <h4 className="font-medium text-foreground">This course includes:</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      <Play className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-video">
                        {formatDuration(totalDuration)} on-demand video
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-resources">
                        Downloadable resources
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Code className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-exercises">
                        Coding exercises
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Infinity className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-access">
                        Full lifetime access
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-mobile">
                        Access on mobile and TV
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Award className="h-4 w-4 text-primary flex-shrink-0" />
                      <span data-testid="text-feature-certificate">
                        Certificate of completion
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
