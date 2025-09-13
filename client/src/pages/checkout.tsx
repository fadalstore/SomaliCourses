import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, ShoppingCart, User, Lock, CheckCircle } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ cartItems, totalAmount }: { cartItems: any[]; totalAmount: number }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/my-courses?payment=success`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred during payment processing.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Payment Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-muted/50 p-4 rounded-lg">
        <PaymentElement 
          options={{
            layout: 'tabs'
          }}
        />
      </div>
      
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" />
        <span>Your payment information is secure and encrypted</span>
      </div>
      
      <Button
        type="submit"
        disabled={!stripe || !elements || isProcessing}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        size="lg"
        data-testid="button-complete-payment"
      >
        {isProcessing ? (
          <div className="flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
            Processing Payment...
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Complete Payment - ${totalAmount.toFixed(2)}
          </div>
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [clientSecret, setClientSecret] = useState("");
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);

  const { data: cartItems = [], isLoading: cartLoading } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Sign in Required",
        description: "Please sign in to complete your purchase.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const totalAmount = cartItems.reduce((sum: number, item: any) => {
    return sum + parseFloat(item.course.price || "0");
  }, 0);

  // Create PaymentIntent when component mounts and cart is loaded
  useEffect(() => {
    if (isAuthenticated && cartItems.length > 0 && !clientSecret && !isCreatingPayment) {
      setIsCreatingPayment(true);
      
      apiRequest("POST", "/api/create-payment-intent")
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
        })
        .catch((error) => {
          if (isUnauthorizedError(error)) {
            toast({
              title: "Session Expired",
              description: "Please sign in again to complete your purchase.",
              variant: "destructive",
            });
            setTimeout(() => {
              window.location.href = "/api/login";
            }, 1000);
            return;
          }
          
          toast({
            title: "Error",
            description: "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
        })
        .finally(() => {
          setIsCreatingPayment(false);
        });
    }
  }, [isAuthenticated, cartItems, clientSecret, isCreatingPayment, toast]);

  if (authLoading || cartLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-4xl py-8">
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

  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-4xl py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-foreground mb-4" data-testid="text-empty-cart-title">
                Your Cart is Empty
              </h2>
              <p className="text-muted-foreground mb-6" data-testid="text-empty-cart-description">
                Add some courses to your cart before proceeding to checkout.
              </p>
              <Button asChild size="lg" data-testid="button-browse-courses">
                <Link href="/courses">
                  Browse Courses
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Loading payment intent
  if (!clientSecret && isCreatingPayment) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-4xl py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-muted-foreground">Preparing checkout...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error creating payment intent
  if (!clientSecret && !isCreatingPayment) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 max-w-4xl py-8">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 text-center">
              <h2 className="text-2xl font-bold text-foreground mb-4">Payment Error</h2>
              <p className="text-muted-foreground mb-6">
                We couldn't initialize the payment process. Please try again.
              </p>
              <Button onClick={() => window.location.reload()} size="lg">
                Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 max-w-4xl py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="sm" asChild data-testid="button-back">
            <Link href="/courses">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Courses
            </Link>
          </Button>
          <Separator orientation="vertical" className="h-6" />
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-checkout-title">
            Checkout
          </h1>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2" data-testid="text-order-summary-title">
                  <ShoppingCart className="h-5 w-5" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cartItems.map((item: any) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-muted/30 rounded-lg"
                    data-testid={`order-item-${item.course.id}`}
                  >
                    <img
                      src={item.course.imageUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=80&h=60&fit=crop"}
                      alt={item.course.title}
                      className="w-16 h-12 object-cover rounded"
                      data-testid={`img-order-item-${item.course.id}`}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground text-sm line-clamp-2 mb-2" data-testid={`text-order-item-title-${item.course.id}`}>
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
                          <span className="text-xs text-muted-foreground" data-testid={`text-order-item-instructor-${item.course.id}`}>
                            {item.course.instructor.name}
                          </span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs" data-testid={`badge-level-${item.course.id}`}>
                          {item.course.level}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-bold text-foreground" data-testid={`text-order-item-price-${item.course.id}`}>
                        ${parseFloat(item.course.price).toFixed(2)}
                      </div>
                      {item.course.originalPrice && parseFloat(item.course.originalPrice) > parseFloat(item.course.price) && (
                        <div className="text-sm text-muted-foreground line-through" data-testid={`text-order-item-original-price-${item.course.id}`}>
                          ${parseFloat(item.course.originalPrice).toFixed(2)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="text-foreground" data-testid="text-subtotal">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax:</span>
                    <span className="text-foreground">$0.00</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-foreground">Total:</span>
                    <span className="text-foreground" data-testid="text-total">
                      ${totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-400 text-sm">
                    <CheckCircle className="h-4 w-4" />
                    <span>30-day money-back guarantee</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2" data-testid="text-payment-title">
                  <CreditCard className="h-5 w-5" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {clientSecret && (
                  <Elements 
                    stripe={stripePromise} 
                    options={{ 
                      clientSecret,
                      appearance: {
                        theme: 'stripe',
                        variables: {
                          colorPrimary: 'hsl(221.2, 83.2%, 53.3%)',
                          colorBackground: 'hsl(0, 0%, 100%)',
                          colorText: 'hsl(222.2, 84%, 4.9%)',
                          colorDanger: 'hsl(0, 84.2%, 60.2%)',
                          fontFamily: 'Inter, ui-sans-serif, system-ui',
                          spacingUnit: '4px',
                          borderRadius: '8px',
                        }
                      }
                    }}
                  >
                    <CheckoutForm cartItems={cartItems} totalAmount={totalAmount} />
                  </Elements>
                )}
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card className="mt-6">
              <CardContent className="p-4">
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Lock className="h-4 w-4" />
                    <span>Secured by Stripe</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Your payment information is encrypted and secure. We never store your credit card details.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
