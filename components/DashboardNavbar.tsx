'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type EventType = {
  title: string;
  status: string;
  dates: string;
};

const getStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case 'draft':
      return 'bg-gray-100 text-gray-400';
    case 'running':
      return 'bg-green-100 text-green-700';
    case 'past':
      return 'bg-blue-100 text-blue-700';
    case 'cancelled':
      return 'bg-yellow-100 text-yellow-700';
    case 'trash':
      return 'bg-red-100 text-red-700';
    default:
      return 'bg-gray-100 text-gray-500';
  }
};

export default function DashboardNavbar() {
  const [event, setEvent] = useState<EventType | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('selectedEvent');
    if (stored) {
      try {
        setEvent(JSON.parse(stored));
      } catch (e) {
        console.error('Error parsing event data', e);
      }
    }

    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('selectedEvent');
    setIsLoggedIn(false);
    router.push('/login');
  };

  return (
    <header className="text-white bg-gradient-to-r from-[#0A0E80] via-[#0E3C96] to-[#0a3b85] shadow-md sticky top-0 z-50">
      <div className="flex items-center justify-between h-[70px] px-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center pr-6">
            <Link href="/home">
              <Image
                src="https://res.cloudinary.com/dr5kn8993/image/upload/v1751885240/AIG_Event_Software/logo/aig-logo_lfgjea.png"
                alt="AIG Hospitals Logo"
                width={100}
                height={50}
                className="cursor-pointer"
              />
            </Link>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-medium">{event?.title || 'AIG IBD Summit 2025'}</h2>
              <span className={`text-xs px-2 py-1 rounded-full font-semibold ${getStatusClass(event?.status || '')}`}>
                {event?.status?.toUpperCase() || 'Live'}
              </span>
            </div>
            <p className="text-sm text-white">{event?.dates || 'Sat Aug 02, 2025 | 08 PM (IST)'}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Image
            src="https://res.cloudinary.com/dr5kn8993/image/upload/v1750585099/AIG_Event_Software/icons/profile_zog8po.png"
            alt="Profile"
            width={32}
            height={32}
            className="rounded-full"
          />
          {isLoggedIn && (
            <button
              onClick={handleLogout}
              className="text-white border border-white text-sm px-4 py-1 rounded-lg font-semibold hover:bg-white hover:text-sky-800 transition"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
