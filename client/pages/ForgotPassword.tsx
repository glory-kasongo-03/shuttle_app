import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ChevronLeft } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1000);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          {/* CPUT Logo */}
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <img
                src="https://cdn.builder.io/api/v1/image/assets%2Fb9013c519cbb4f3fa582a002275f9875%2F45f7a91bf6044460a86fb8929c7dbb88?format=webp&width=800"
                alt="Cape Peninsula University of Technology"
                className="h-16 w-auto"
              />
            </div>
          </div>

          <Card className="shadow-lg border-0">
            <CardContent className="p-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Check Your Email</h2>
                <p className="text-gray-600 mb-6">
                  We've sent password reset instructions to {email}
                </p>
                <Link to="/login">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    Return to Login
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* CPUT Logo */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <img
              src="https://cdn.builder.io/api/v1/image/assets%2Fb9013c519cbb4f3fa582a002275f9875%2F45f7a91bf6044460a86fb8929c7dbb88?format=webp&width=800"
              alt="Cape Peninsula University of Technology"
              className="h-16 w-auto"
            />
          </div>
        </div>

        {/* Forgot Password Form */}
        <Card className="shadow-lg border-0">
          <CardContent className="p-8">
            {/* Back to Login Link */}
            <Link 
              to="/login" 
              className="flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 mr-2" />
              <span className="text-lg font-medium">Back to login</span>
            </Link>

            {/* Form Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-semibold text-gray-900 mb-4">
                Reset your password?
              </h2>
              <p className="text-lg text-gray-600">
                Enter your email to recover your password
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-lg font-medium text-gray-700">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="Enter you email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-16 text-lg bg-white border-gray-300 focus:border-primary focus:ring-primary"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-16 bg-primary hover:bg-primary/90 text-white text-lg font-semibold"
              >
                {isSubmitting ? "Sending..." : "Submit"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
