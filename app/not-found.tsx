'use client'

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export default function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-screen bg-white p-6 text-center"
    >
      {/* Image */}
      <div className="w-full h-[60vh] relative mb-8">
        <Image
          src="/sun.jpg" // 🖼️ Replace with your actual image
          alt="404 Not Found"
          fill
          className="object-fit"
          priority
        />
      </div>

      {/* Message */}
      <h1 className="text-4xl font-bold text-gray-900 mb-2">Page Not Found</h1>
      <p className="text-gray-600 max-w-md mb-6">
        Oops! The page you are looking for does not exist or has been moved.
      </p>

      {/* Links to Important Pages */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        <Link href="/home/registration/summary">
          <Button variant="default">🏠 Registrations</Button>
        </Link>
        <Link href="/home/accomodation/summary">
          <Button variant="outline">📅 Accommodations</Button>
        </Link>
        <Link href="/home/travel/summary">
          <Button variant="outline">📞 Travel</Button>
        </Link>
        <Link href="/home/reports/summary">
          <Button variant="outline">ℹ️ Reports</Button>
        </Link>
      </div>

      {/* Back Button */}
      <Link href="/home/dashboard">
        <Button variant="secondary">← Go back to Dashboard</Button>
      </Link>
    </motion.div>
  )
}
