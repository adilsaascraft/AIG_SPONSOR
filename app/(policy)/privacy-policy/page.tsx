// app/privacy-policy/page.tsx
import React from 'react'

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-sky-800 mb-6">Privacy Policy</h1>
      <p className="text-gray-700 mb-4">
        This Privacy Policy explains how AIG Event Software collects, uses, and
        protects your data when you use our platform.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">1. Data Collection</h2>
      <p className="text-gray-700">
        We collect information such as your name, email address, and event
        details when you register or interact with our services.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">2. Data Usage</h2>
      <p className="text-gray-700">
        Your data is used to provide and improve our services, communicate with
        you, and personalize your experience.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">3. Data Sharing</h2>
      <p className="text-gray-700">
        We do not sell your data. We may share it with trusted service providers
        who assist in operating our services under strict confidentiality
        agreements.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">4. Security</h2>
      <p className="text-gray-700">
        We use industry-standard measures to protect your data. However, no
        method of transmission over the Internet is 100% secure.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">5. Your Rights</h2>
      <p className="text-gray-700">
        You have the right to access, correct, or delete your personal data.
        Contact us at{' '}
        <a
          href="mailto:support@aigevents.com"
          className="text-sky-600 underline"
        >
          support@aigevents.com
        </a>{' '}
        to request changes.
      </p>

      <h2 className="text-2xl font-semibold mt-8 mb-2">6. Changes</h2>
      <p className="text-gray-700">
        We may update this policy from time to time. The latest version will
        always be available on this page.
      </p>
    </div>
  )
}
