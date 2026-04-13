"use client";

import useSWR from "swr";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetcher } from "@/lib/fetcher";

interface TravelAgent {
  _id: string;
  agentName?: string;
  email?: string;
  mobile?: string;
  company?: string;
  city?: string;
  status?: string;
}


const getInitials = (name?: string) => {
  if (!name) return "NA";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export default function AllTravelClient({ eventId }: { eventId: string }) {
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const { data, isLoading } = useSWR(
    eventId
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/events/${eventId}/travel-agents`
      : null,
    fetcher
  );

  const agents: TravelAgent[] = data?.data ?? [];

  const filtered = agents.filter((item) => {
    const q = search.toLowerCase();
    return (
      item.agentName?.toLowerCase().includes(q) ||
      item.company?.toLowerCase().includes(q) ||
      item.city?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.mobile?.includes(q)
    );
  });

  const handleCopy = (value: string, id: string) => {
    navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className="space-y-6">
      {/* 🔹 Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">
          All Travel Agents ({isLoading ? "..." : filtered.length})
        </h2>

        <Input
          placeholder="Search agents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* 🔹 Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-44" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-52" />
                <Skeleton className="h-4 w-28" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-muted-foreground text-center py-14">
          No travel agents found
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((agent) => (
            <Card
              key={agent._id}
              className="group relative overflow-hidden border bg-white/60 backdrop-blur-xl 
              hover:shadow-2xl hover:-translate-y-2 hover:border-blue-400/40 
              transition-all duration-300 rounded-2xl"
            >
              <CardContent className="p-6 space-y-5">
                {/* 🔹 Top Section */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 
                    flex items-center justify-center text-white font-semibold shadow-md">
                      {getInitials(agent.agentName)}
                    </div>

                    {/* Company + Agent */}
                    <div>
                      <h3 className="text-lg font-semibold leading-tight">
                        {agent.company ?? "N/A"}
                      </h3>
                      <p className="text-md text-muted-foreground">
                        Travel Agent : <span className="text-md font-semibold text-black">{agent.agentName ?? "Unknown Agent"}</span>
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium shadow-sm ${
                      agent.status === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {agent.status ?? "Unknown"}
                  </span>
                </div>

                {/* 🔹 Info Section */}
                <div className="space-y-3 text-sm">
                  {/* Contact */}
                  <div className="flex items-center justify-between">
                    <span>
                      <span className="font-medium text-gray-700">
                        Contact Number : 
                      </span>{" "}
                      {agent.mobile ?? "N/A"}
                    </span>

                    {agent.mobile && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition"
                        onClick={() =>
                          handleCopy(agent.mobile!, agent._id + "mobile")
                        }
                      >
                        {copied === agent._id + "mobile" ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>

                  {/* Email */}
                  <div className="flex items-center justify-between">
                    <span className="truncate">
                      <span className="font-medium text-gray-700">
                        Email Address : 
                      </span>{" "}
                      {agent.email ?? "N/A"}
                    </span>

                    {agent.email && (
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition"
                        onClick={() =>
                          handleCopy(agent.email!, agent._id + "email")
                        }
                      >
                        {copied === agent._id + "email" ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    )}
                  </div>

                  {/* City */}
                  <div>
                    <span className="font-medium text-gray-700">City : </span>{" "}
                    {agent.city ?? "N/A"}
                  </div>
                </div>

                {/* 🔹 Bottom Glow Line */}
                <div className="absolute bottom-0 left-0 h-[3px] w-0 
                bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 
                group-hover:w-full transition-all duration-300" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}