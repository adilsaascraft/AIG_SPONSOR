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
      <div className="w-full max-w-xl text-center space-y-8">
        
        {/* Heading */}
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            Welcome to{" "}
            <span className="text-sky-600">Trade.AIGAcademics.com</span>
          </h1>
          <p className="text-gray-600 mt-2">
            Please choose how you would like to continue
          </p>
        </div>

        {/* Selection Cards */}
        <div className="grid gap-6 md:grid-cols-2">
          
          {/* Sponsor Login */}
          <Link href="/sponsor/login">
            <Card
              className="
                cursor-pointer transition-all 
                hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02]
                border border-gray-200 hover:border-sky-400
              "
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Login as Sponsor
                  <ArrowRight className="h-4 w-4" />
                </CardTitle>
                <CardDescription>
                  Access your sponsor dashboard and manage quotas.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          {/* Exhibitor Login */}
          <Link href="/exhibitor/login">
            <Card
              className="
                cursor-pointer transition-all 
                hover:shadow-xl hover:-translate-y-1 hover:scale-[1.02]
                border border-gray-200 hover:border-sky-400
              "
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Login as Exhibitor
                  <ArrowRight className="h-4 w-4" />
                </CardTitle>
                <CardDescription>
                  Access your exhibitor panel and manage bookings.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

        </div>
      </div>
    </main>
  );
}
