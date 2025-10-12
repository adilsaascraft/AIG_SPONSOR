'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useRef } from 'react'
import { loginSchema, LoginFormData } from '@/schemas/loginSchema'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
// import ReCAPTCHA from 'react-google-recaptcha'

// const SITE_KEY = '6LcE4ZQrAAAAAIsULPxiody5LixezEJQxepFdfGb' // <-- Replace with your reCAPTCHA site key

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  // const recaptchaRef = useRef<ReCAPTCHA>(null)

  const onSubmit = async (data: LoginFormData) => {
    setError('')
    setIsLoading(true)

    // if (!captchaToken) {
    //   setError('Please complete the reCAPTCHA')
    //   setIsLoading(false)
    //   return
    // }

    // Mock delay
    await new Promise((res) => setTimeout(res, 5000))

    // Mock credentials
    const hardcodedEmail = 'sponsor@aig.com'
    const hardcodedPassword = 'sponsor@123'

    if (data.email === hardcodedEmail && data.password === hardcodedPassword) {
      localStorage.setItem('token', 'mock-token')
      localStorage.setItem('showWelcomeToast', 'true')
      setTimeout(() => router.replace('/home'), 1000)
    } else {
      setError('Invalid email or password')
    }

    setIsLoading(false)
  }

  return (
    <div className={cn('flex flex-col gap-6')}>
      <Card className="overflow-hidden p-0 bg-linear-to-r from-[#D8E8FB] to-white">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Exhibitor/Sponsor Login</h1>
                <p className="text-muted-foreground text-balance">
                 Welcome back! Login to Continue.
                </p>
              </div>
              <div className="grid gap-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  type="email"
                  className="w-full bg-white"
                  placeholder="enter your email id"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email.message}</p>
                )}
              </div>
              <div className="grid gap-3">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="/forgot-password"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input
                  type="password"
                  className="w-full bg-white"
                  placeholder="Enter Password"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Google reCAPTCHA */}
              {/* <div>
                <ReCAPTCHA
                  sitekey={SITE_KEY}
                  ref={recaptchaRef}
                  onChange={(token) => setCaptchaToken(token)}
                  onExpired={() => setCaptchaToken(null)}
                />
              </div> */}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button
                type="submit"
                disabled={isLoading}
                className={`
                  w-full px-4 py-2 rounded-lg
                  bg-sky-800 text-white font-semibold
                  transition duration-200 ease-in-out
                  hover:bg-sky-900 active:scale-95
                  flex items-center justify-center gap-2
                  disabled:opacity-60 disabled:cursor-not-allowed
                  shadow-md hover:shadow-lg
                `}
              >
                {isLoading ? (
                  <div className="relative flex items-center">
                    <div className="h-4 w-4 rounded-full bg-white animate-pulse" />
                    <span className="ml-2">Authenticating...</span>
                  </div>
                ) : (
                  'Login'
                )}
              </Button>
            </div>
          </form>
          <div className="bg-muted relative hidden md:block">
            <Image
              src="https://res.cloudinary.com/dr5kn8993/image/upload/v1750330038/AIG_Event_Software/login-signup/login_bdhrsz.png"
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
      <div className="text-gray-800 *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        By clicking continue, you agree to our{' '}
        <a href="/terms">Terms of Service</a> and{' '}
        <a href="/privacy-policy">Privacy Policy</a>.
      </div>
    </div>
  )
}
