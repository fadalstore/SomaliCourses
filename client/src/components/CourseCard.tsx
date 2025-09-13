import { Link } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Users, Clock, Heart, User } from "lucide-react";

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    shortDescription: string;
    price: string;
    originalPrice?: string;
    imageUrl?: string;
    level: string;
    duration?: number;
    rating?: string;
    totalRatings?: number;
    totalStudents?: number;
    isBestseller?: boolean;
    isNew?: boolean;
    category?: { name: string } | null;
    instructor?: { 
      name: string; 
      title?: string; 
      profileImageUrl?: string; 
    } | null;
  };
}

export function CourseCard({ course }: CourseCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart", { courseId: course.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Added to Cart",
        description: `${course.title} has been added to your cart.`,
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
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

  const formatDuration = (minutes?: number) => {
    if (!minutes) return "Duration not specified";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}m` : ''}`;
    }
    return `${mins}m`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer border border-border" data-testid={`card-course-${course.id}`}>
      <Link href={`/courses/${course.id}`}>
        <div className="relative">
          <img
            src={course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=250&fit=crop"}
            alt={course.title}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            data-testid={`img-course-${course.id}`}
          />
          
          <div className="absolute top-4 left-4 flex gap-2">
            {course.isBestseller && (
              <Badge className="bg-primary text-primary-foreground" data-testid={`badge-bestseller-${course.id}`}>
                Bestseller
              </Badge>
            )}
            {course.isNew && (
              <Badge className="bg-accent text-accent-foreground" data-testid={`badge-new-${course.id}`}>
                New
              </Badge>
            )}
          </div>
          
          <div className="absolute top-4 right-4">
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 bg-white/90 rounded-full hover:bg-white transition-colors"
              onClick={(e) => e.preventDefault()}
              data-testid={`button-favorite-${course.id}`}
            >
              <Heart className="h-4 w-4 text-gray-600" />
            </Button>
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-3">
            {course.category && (
              <Badge variant="secondary" className="text-xs" data-testid={`badge-category-${course.id}`}>
                {course.category.name}
              </Badge>
            )}
            <Badge variant="outline" className="text-xs" data-testid={`badge-level-${course.id}`}>
              {course.level}
            </Badge>
          </div>
          
          <h3 className="font-bold text-lg text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors" data-testid={`text-title-${course.id}`}>
            {course.title}
          </h3>
          
          <p className="text-muted-foreground text-sm mb-4 line-clamp-2" data-testid={`text-description-${course.id}`}>
            {course.shortDescription}
          </p>
          
          {/* Instructor Info */}
          {course.instructor && (
            <div className="flex items-center mb-4">
              <Avatar className="w-8 h-8 mr-3">
                <AvatarImage src={course.instructor.profileImageUrl} alt={course.instructor.name} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <div className="font-medium text-foreground" data-testid={`text-instructor-name-${course.id}`}>
                  {course.instructor.name}
                </div>
                {course.instructor.title && (
                  <div className="text-muted-foreground" data-testid={`text-instructor-title-${course.id}`}>
                    {course.instructor.title}
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Course Stats */}
          <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
            {course.rating && (
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                <span className="font-medium text-foreground" data-testid={`text-rating-${course.id}`}>
                  {parseFloat(course.rating).toFixed(1)}
                </span>
                {course.totalRatings && (
                  <span data-testid={`text-total-ratings-${course.id}`}>
                    ({course.totalRatings.toLocaleString()})
                  </span>
                )}
              </div>
            )}
            {course.totalStudents && (
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span data-testid={`text-total-students-${course.id}`}>
                  {course.totalStudents.toLocaleString()} students
                </span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span data-testid={`text-duration-${course.id}`}>
                {formatDuration(course.duration)}
              </span>
            </div>
          </div>
          
          {/* Price and Action */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-foreground" data-testid={`text-price-${course.id}`}>
                ${parseFloat(course.price).toFixed(2)}
              </span>
              {course.originalPrice && parseFloat(course.originalPrice) > parseFloat(course.price) && (
                <span className="text-lg text-muted-foreground line-through" data-testid={`text-original-price-${course.id}`}>
                  ${parseFloat(course.originalPrice).toFixed(2)}
                </span>
              )}
            </div>
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              data-testid={`button-add-cart-${course.id}`}
            >
              {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
            </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
