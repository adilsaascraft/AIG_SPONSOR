// app/terms/page.tsx
import React from 'react'

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-sky-800 mb-6">
        Terms & Conditions
      </h1>
      <p className="text-gray-700 mb-4">
        Welcome to AIG Event Software. By accessing our platform, you agree to
        comply with and be bound by the following terms and conditions.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">
        1. Acceptance of Terms
      </h2>
      <p className="text-gray-700">
        By using our services, you accept all the terms in this agreement. If
        you do not agree with any part, you must discontinue use of the
        platform.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">2. Service Usage</h2>
      <p className="text-gray-700">
        AIG Event Software is designed to help you manage, promote, and track
        events. Misuse of the platform, such as unauthorized data extraction or
        disruption, is prohibited.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">
        3. Account Responsibility
      </h2>
      <p className="text-gray-700">
        You are responsible for maintaining the confidentiality of your login
        credentials and for all activities that occur under your account.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">
        4. Modification of Terms
      </h2>
      <p className="text-gray-700">
        We reserve the right to update these terms at any time. Continued use of
        the platform implies your acceptance of the revised terms.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">5. Contact</h2>
      <p className="text-gray-700">
        If you have any questions, feel free to reach out to us at{' '}
        <a
          href="mailto:support@aigevents.com"
          className="text-sky-600 underline"
        >
          support@aigevents.com
        </a>
        .
      </p>
    </div>
  )
}
