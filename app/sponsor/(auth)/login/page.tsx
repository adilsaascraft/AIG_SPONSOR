import {SponsorLoginForm}  from '@/components/forms/SponsorLoginForm'

export default function LoginPage() {
  return (
    <div className="bg-linear-to-r from-[#75A8F2] to-white flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm md:max-w-3xl">
        <SponsorLoginForm />
      </div>
    </div>
  )
}
