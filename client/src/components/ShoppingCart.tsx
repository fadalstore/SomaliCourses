import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Trash2, User } from "lucide-react";
import { Link } from "wouter";

interface ShoppingCartProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShoppingCart({ open, onOpenChange }: ShoppingCartProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ["/api/cart"],
    enabled: open,
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (courseId: string) => {
      await apiRequest("DELETE", `/api/cart/${courseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Removed from Cart",
        description: "Course has been removed from your cart.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove course from cart",
        variant: "destructive",
      });
    },
  });

  const totalAmount = cartItems.reduce((sum: number, item: any) => {
    return sum + parseFloat(item.course.price || "0");
  }, 0);

  const handleRemoveFromCart = (courseId: string) => {
    removeFromCartMutation.mutate(courseId);
  };

  const handleCheckout = () => {
    onOpenChange(false);
  };

  if (isLoading) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:w-96">
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:w-96 flex flex-col" data-testid="sheet-cart">
        <SheetHeader>
          <SheetTitle data-testid="text-cart-title">Shopping Cart</SheetTitle>
        </SheetHeader>
        
        {cartItems.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground mb-4" data-testid="text-empty-cart">
                Your cart is empty
              </p>
              <Button asChild onClick={() => onOpenChange(false)} data-testid="button-browse-courses">
                <Link href="/courses">Browse Courses</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto py-4">
              <div className="space-y-4">
                {cartItems.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-muted/50 rounded-lg"
                    data-testid={`cart-item-${item.course.id}`}
                  >
                    <img
                      src={item.course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=80&h=60&fit=crop"}
                      alt={item.course.title}
                      className="w-16 h-12 object-cover rounded"
                      data-testid={`img-cart-item-${item.course.id}`}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground text-sm line-clamp-2 mb-1" data-testid={`text-cart-item-title-${item.course.id}`}>
                        {item.course.title}
                      </h3>
                      {item.course.instructor && (
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="w-5 h-5">
                            <AvatarImage src={item.course.instructor.profileImageUrl} alt={item.course.instructor.name} />
                            <AvatarFallback>
                              <User className="h-3 w-3" />
                            </AvatarFallback>
                          </Avatar>
                          <p className="text-xs text-muted-foreground" data-testid={`text-cart-item-instructor-${item.course.id}`}>
                            {item.course.instructor.name}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-foreground" data-testid={`text-cart-item-price-${item.course.id}`}>
                          ${parseFloat(item.course.price).toFixed(2)}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveFromCart(item.course.id)}
                          disabled={removeFromCartMutation.isPending}
                          className="text-destructive hover:text-destructive/80 p-1"
                          data-testid={`button-remove-${item.course.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Cart Footer */}
            <div className="border-t border-border pt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span className="text-foreground">Total:</span>
                  <span className="text-foreground" data-testid="text-cart-total">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>
                
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  asChild
                  onClick={handleCheckout}
                  data-testid="button-checkout"
                >
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
                
                <div className="text-xs text-muted-foreground text-center">
                  Secure checkout with Stripe
                </div>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
