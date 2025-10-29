import '@/styles/globals.css'
import { Toaster } from "@/components/ui/sonner"
import HomeNavbar from '@/components/HomeNavbar';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <>
    <HomeNavbar />
   
        {children}
        <Toaster />
   </>
  )
}
