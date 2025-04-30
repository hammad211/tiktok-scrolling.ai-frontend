import { useGoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

interface AuthError {
  message: string;
}

export const useGoogleAuth = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const router = useRouter();

  const handleGoogleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      if (!tokenResponse.access_token) {
        setError({ message: "No access token received" });
        return;
      }

      try {
        setIsLoading(true);
        const res = await fetch(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
            },
          }
        );

        if (!res.ok) {
          const errorBody = await res.text();
          throw new Error(`HTTP error! status: ${res.status}, body: ${errorBody}`);
        }

        const user = await res.json();
        const baseUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

        const registerUser = await fetch(`${baseUrl}/register/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: tokenResponse.access_token,
            first_name: user.given_name,
            last_name: user.family_name,
            email: user.email,
          }),
        });
        
        const userData = await registerUser.json();
        localStorage.setItem("jwtToken", userData.refresh);
        localStorage.setItem("user", JSON.stringify(userData));
        router.push("/dashboard");
        toast({
          title: "Success",
          description: "Successfully logged in",
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An error occurred during login";
        setError({ message: errorMessage });
        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    onError: (errorResponse) => {
      const errorMessage = errorResponse?.error || "An error occurred during Google authentication";
      setError({ message: errorMessage });
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  return {
    handleGoogleLogin,
    isLoading,
    error,
  };
};
