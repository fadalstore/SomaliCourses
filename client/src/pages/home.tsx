import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { CourseCard } from "@/components/CourseCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Code, Palette, TrendingUp, Camera, Music, Dumbbell, ArrowRight, Play, Star, User } from "lucide-react";

export default function Home() {
  const { data: featuredCourses = [] } = useQuery({
    queryKey: ["/api/courses", { featured: true, limit: 3 }],
    queryFn: () => fetch("/api/courses?featured=true&limit=3").then(res => res.json()),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: instructors = [] } = useQuery({
    queryKey: ["/api/instructors"],
    queryFn: () => fetch("/api/instructors").then(res => res.json()),
  });

  const topInstructors = instructors.slice(0, 4);

  const defaultCategories = [
    { id: '1', name: 'Programming', icon: Code, color: 'text-primary', count: 180 },
    { id: '2', name: 'Design', icon: Palette, color: 'text-secondary', count: 95 },
    { id: '3', name: 'Business', icon: TrendingUp, color: 'text-accent', count: 120 },
    { id: '4', name: 'Photography', icon: Camera, color: 'text-green-600', count: 75 },
    { id: '5', name: 'Music', icon: Music, color: 'text-purple-600', count: 60 },
    { id: '6', name: 'Fitness', icon: Dumbbell, color: 'text-red-600', count: 45 },
  ];

  const displayCategories = categories.length > 0 ? categories : defaultCategories;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-secondary/5"></div>
        <div className="relative container mx-auto px-4 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold tracking-tight text-foreground" data-testid="text-hero-title">
                  Learn Without{" "}
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    Limits
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed max-w-xl" data-testid="text-hero-description">
                  Master new skills with expert-led courses. From programming to design, advance your career with hands-on learning experiences.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="inline-flex items-center" asChild data-testid="button-start-learning">
                  <Link href="/courses">
                    <Play className="mr-2 h-4 w-4" />
                    Start Learning
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-browse-courses">
                  <Link href="/courses">Browse Courses</Link>
                </Button>
              </div>
              
              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground" data-testid="text-stat-courses">1,200+</div>
                  <div className="text-sm text-muted-foreground">Courses</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground" data-testid="text-stat-students">50K+</div>
                  <div className="text-sm text-muted-foreground">Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground" data-testid="text-stat-instructors">300+</div>
                  <div className="text-sm text-muted-foreground">Instructors</div>
                </div>
              </div>
            </div>
            
            <div className="relative lg:pl-8">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Students collaborating in modern learning environment"
                className="rounded-2xl shadow-2xl w-full h-auto"
                data-testid="img-hero"
              />
              <div className="absolute -bottom-6 -left-6 bg-card rounded-xl p-4 shadow-lg border border-border">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-foreground" data-testid="text-live-students">12,450 students learning now</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 bg-muted/30" id="categories">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4" data-testid="text-categories-title">Popular Categories</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-categories-description">
              Explore our most sought-after course categories and find your next learning adventure
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {displayCategories.map((category: any, index: number) => {
              const IconComponent = defaultCategories[index]?.icon || Code;
              const iconColor = defaultCategories[index]?.color || 'text-primary';
              const courseCount = category.courseCount || defaultCategories[index]?.count || 0;
              
              return (
                <Card
                  key={category.id}
                  className="text-center hover:shadow-lg transition-all duration-300 cursor-pointer border border-border hover:border-primary/50 group"
                  data-testid={`card-category-${category.id}`}
                >
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors`}>
                      <IconComponent className={`${iconColor} h-6 w-6`} />
                    </div>
                    <h3 className="font-semibold text-foreground mb-2" data-testid={`text-category-name-${category.id}`}>
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted-foreground" data-testid={`text-category-count-${category.id}`}>
                      {courseCount} courses
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4" data-testid="text-featured-courses-title">Featured Courses</h2>
              <p className="text-lg text-muted-foreground" data-testid="text-featured-courses-description">Hand-picked courses by our expert instructors</p>
            </div>
            <Button variant="ghost" className="hidden md:inline-flex items-center" asChild data-testid="button-view-all-courses">
              <Link href="/courses">
                View All Courses
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredCourses.length > 0 ? (
              featuredCourses.map((course: any) => (
                <CourseCard key={course.id} course={course} />
              ))
            ) : (
              // Placeholder for when no featured courses are available
              <div className="lg:col-span-3 text-center py-12">
                <p className="text-muted-foreground mb-4" data-testid="text-no-featured-courses">No featured courses available at the moment.</p>
                <Button asChild data-testid="button-browse-all-courses">
                  <Link href="/courses">Browse All Courses</Link>
                </Button>
              </div>
            )}
          </div>
          
          <div className="text-center mt-12">
            <Button variant="ghost" className="md:hidden inline-flex items-center" asChild data-testid="button-view-all-courses-mobile">
              <Link href="/courses">
                View All Courses
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Instructor Spotlight */}
      <section className="py-16 bg-muted/30" id="instructors">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4" data-testid="text-instructors-title">Learn from the Best</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-instructors-description">
              Our expert instructors bring real-world experience and proven teaching methods to help you succeed
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {topInstructors.length > 0 ? (
              topInstructors.map((instructor: any) => (
                <Card key={instructor.id} className="text-center border border-border hover:shadow-lg transition-all duration-300" data-testid={`card-instructor-${instructor.id}`}>
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarImage src={instructor.profileImageUrl} alt={instructor.name} />
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-foreground mb-1" data-testid={`text-instructor-name-${instructor.id}`}>
                      {instructor.name}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-3" data-testid={`text-instructor-title-${instructor.id}`}>
                      {instructor.title || 'Expert Instructor'}
                    </p>
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                      {instructor.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                          <span data-testid={`text-instructor-rating-${instructor.id}`}>
                            {parseFloat(instructor.rating).toFixed(1)}
                          </span>
                        </div>
                      )}
                      <div data-testid={`text-instructor-courses-${instructor.id}`}>
                        {instructor.totalCourses || 0} courses
                      </div>
                      <div data-testid={`text-instructor-students-${instructor.id}`}>
                        {instructor.totalStudents ? `${instructor.totalStudents.toLocaleString()}+ students` : '0 students'}
                      </div>
                    </div>
                    <Button variant="ghost" className="text-primary hover:text-primary/80 font-medium text-sm" data-testid={`button-instructor-profile-${instructor.id}`}>
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              // Placeholder instructors when none are available
              <>
                <Card className="text-center border border-border hover:shadow-lg transition-all duration-300" data-testid="card-instructor-placeholder-1">
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-foreground mb-1">Expert Instructor</h3>
                    <p className="text-muted-foreground text-sm mb-3">Technology Specialist</p>
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span>4.9</span>
                      </div>
                      <div>25 courses</div>
                      <div>50K+ students</div>
                    </div>
                    <Button variant="ghost" className="text-primary hover:text-primary/80 font-medium text-sm">
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="text-center border border-border hover:shadow-lg transition-all duration-300" data-testid="card-instructor-placeholder-2">
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-foreground mb-1">Design Expert</h3>
                    <p className="text-muted-foreground text-sm mb-3">Creative Director</p>
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span>4.8</span>
                      </div>
                      <div>18 courses</div>
                      <div>35K+ students</div>
                    </div>
                    <Button variant="ghost" className="text-primary hover:text-primary/80 font-medium text-sm">
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="text-center border border-border hover:shadow-lg transition-all duration-300" data-testid="card-instructor-placeholder-3">
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-foreground mb-1">Business Consultant</h3>
                    <p className="text-muted-foreground text-sm mb-3">Strategy Expert</p>
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span>4.9</span>
                      </div>
                      <div>12 courses</div>
                      <div>28K+ students</div>
                    </div>
                    <Button variant="ghost" className="text-primary hover:text-primary/80 font-medium text-sm">
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
                
                <Card className="text-center border border-border hover:shadow-lg transition-all duration-300" data-testid="card-instructor-placeholder-4">
                  <CardContent className="p-6">
                    <Avatar className="w-20 h-20 mx-auto mb-4">
                      <AvatarFallback>
                        <User className="h-8 w-8" />
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-foreground mb-1">Data Scientist</h3>
                    <p className="text-muted-foreground text-sm mb-3">AI Specialist</p>
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                        <span>4.7</span>
                      </div>
                      <div>8 courses</div>
                      <div>22K+ students</div>
                    </div>
                    <Button variant="ghost" className="text-primary hover:text-primary/80 font-medium text-sm">
                      View Profile
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-16" id="about">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
            {/* Company Info */}
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center space-x-2 mb-4" data-testid="link-footer-home">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <div className="text-primary-foreground text-sm">🎓</div>
                </div>
                <span className="font-bold text-xl text-foreground">LearnHub</span>
              </Link>
              <p className="text-muted-foreground mb-6 max-w-md" data-testid="text-footer-description">
                Empowering learners worldwide with high-quality online courses from industry experts. 
                Start your journey to success today.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary/20 transition-colors" data-testid="link-social-facebook">
                  <span className="text-primary">f</span>
                </a>
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary/20 transition-colors" data-testid="link-social-twitter">
                  <span className="text-primary">t</span>
                </a>
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary/20 transition-colors" data-testid="link-social-instagram">
                  <span className="text-primary">i</span>
                </a>
                <a href="#" className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center hover:bg-primary/20 transition-colors" data-testid="link-social-linkedin">
                  <span className="text-primary">in</span>
                </a>
              </div>
            </div>
            
            {/* Quick Links */}
            <div>
              <h3 className="font-bold text-foreground mb-4" data-testid="text-footer-courses-title">Courses</h3>
              <ul className="space-y-2">
                <li><Link href="/courses?category=web-development" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-web-dev">Web Development</Link></li>
                <li><Link href="/courses?category=data-science" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-data-science">Data Science</Link></li>
                <li><Link href="/courses?category=design" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-design">UI/UX Design</Link></li>
                <li><Link href="/courses?category=business" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-business">Business</Link></li>
                <li><Link href="/courses?category=photography" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-photography">Photography</Link></li>
              </ul>
            </div>
            
            {/* Support */}
            <div>
              <h3 className="font-bold text-foreground mb-4" data-testid="text-footer-support-title">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-help">Help Center</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-contact">Contact Us</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-refund">Refund Policy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-terms">Terms of Service</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-privacy">Privacy Policy</a></li>
              </ul>
            </div>
            
            {/* Company */}
            <div>
              <h3 className="font-bold text-foreground mb-4" data-testid="text-footer-company-title">Company</h3>
              <ul className="space-y-2">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-about">About Us</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-careers">Careers</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-blog">Blog</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-instructor">Become Instructor</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-partner">Partner With Us</a></li>
              </ul>
            </div>
          </div>
          
          {/* Copyright */}
          <div className="border-t border-border pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-muted-foreground text-sm" data-testid="text-footer-copyright">
                © 2024 LearnHub. All rights reserved.
              </div>
              <div className="flex items-center space-x-6 mt-4 md:mt-0 text-sm">
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-terms-bottom">Terms</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-privacy-bottom">Privacy</a>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-footer-cookies">Cookies</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
