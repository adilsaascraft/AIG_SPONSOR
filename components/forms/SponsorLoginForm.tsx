"use client";
import { apiRequest } from "@/lib/apiRequest";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { loginSchema, LoginFormData } from "@/validations/loginSchema";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/stores/authStore";
import { Eye, EyeOff } from "lucide-react";

interface SponsorLoginResponse {
  success: boolean;
  message: string;
  accessToken: string;
  data: {
    id: string;
    sponsorName: string;
    email: string;
  };
}

export function SponsorLoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const setUser = useAuthStore((state) => state.setUser);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
  setError("");
  setIsLoading(true);

  try {
    await apiRequest<
      { email: string; password: string },
      SponsorLoginResponse
    >({
      endpoint: "/api/sponsors/login", // ✅ correct endpoint
      method: "POST",
      body: {
        email: data.email,
        password: data.password,
      },

      onSuccess: (json) => {
        // ✅ store token (if NOT using httpOnly cookies)
        localStorage.setItem("token", json.accessToken);

        // ✅ normalize user (IMPORTANT)
        setUser({
          id: json.data.id,
          name: json.data.sponsorName, // 🔥 normalize
          email: json.data.email,
          role: "sponsor",
        });

        router.replace("/events");
      },
    });
  } catch (err: any) {
    setError(err.message || "Login failed");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className={cn("flex flex-col gap-6")}>
      <Card className="overflow-hidden p-0 bg-linear-to-r from-[#D8E8FB] to-white">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              {/* Header */}
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold text-black">Sponsor Login</h1>
                <p className="text-muted-foreground text-balance">
                  Welcome back! Login to continue.
                </p>
              </div>

              {/* Email Field */}
              <div className="grid gap-3">
                <Label htmlFor="email" className="text-black">
                  Email
                </Label>
                <Input
                  type="email"
                  className="w-full text-black !bg-gray-100"
                  placeholder="Enter your email"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div className="grid gap-3 relative">
                <div className="flex items-center">
                  <Label htmlFor="password" className="text-black">
                    Password
                  </Label>
                  <a
                    href="/sponsor/forgot-password"
                    className="ml-auto text-sm underline-offset-2 hover:underline text-black"
                  >
                    Forgot your password?
                  </a>
                </div>

                <Input
                  type={showPassword ? "text" : "password"}
                  className="w-full pr-10 text-black !bg-gray-100"
                  placeholder="Enter your password"
                  {...register("password")}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[38px] text-gray-500"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Error */}
              {error && <p className="text-red-500 text-sm">{error}</p>}

              {/* Login Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="
                  w-full px-4 py-2 rounded-lg
                  bg-sky-800 text-white font-semibold
                  transition duration-200 ease-in-out
                  hover:bg-sky-900 active:scale-95
                  flex items-center justify-center gap-2
                  disabled:opacity-60 disabled:cursor-not-allowed
                  shadow-md hover:shadow-lg
                "
              >
                {isLoading ? "Authenticating..." : "Login"}
              </Button>
            </div>
          </form>

          {/* Side Image */}
          <div className="bg-muted relative hidden md:block">
            <Image
              src="https://aig-academics.s3.ap-southeast-1.amazonaws.com/login_bdhrsz.png"
              alt="AIG Hospital"
              className="object-cover h-full w-full"
              width={500}
              height={500}
              priority
              loading="eager"
              unoptimized
              quality={100}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
