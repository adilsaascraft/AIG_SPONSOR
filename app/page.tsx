"use client";

import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-200 via-white to-sky-50 px-4">
      <div className="w-full max-w-md sm:max-w-lg text-center space-y-8">
        
        {/* Heading */}
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Welcome to{" "}
            <span className="text-sky-600">Trade.AIGAcademics.com</span>
          </h1>
          <p className="text-gray-600 mt-2">
            Continue to access your sponsor dashboard
          </p>
        </div>

        {/* Centered Card */}
        <div className="flex justify-center">
          <Link href="/login" className="w-full">
            <Card
              className="
                w-full
                max-w-xs sm:max-w-sm md:max-w-md
                mx-auto
                cursor-pointer transition-all 
                hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02]
                border border-gray-200 hover:border-sky-400
              "
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base sm:text-lg">
                  Login as Sponsor
                  <ArrowRight className="h-4 w-4" />
                </CardTitle>
                <CardDescription className="text-sm sm:text-base">
                  Access your sponsor dashboard and manage quotas.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

      </div>
    </main>
  );
}