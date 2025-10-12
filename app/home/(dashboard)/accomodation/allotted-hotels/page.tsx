'use client'

import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { MapPin, BedDouble } from 'lucide-react'
import { cn } from '@/lib/utils'
import Image from 'next/image'

export default function AllottedHotelsPage() {
  const hotels = [
    {
      id: 'hotel1',
      name: 'Hyderabad Marriott Hotel & Convention Centre',
      address: 'Bhagyalaxmi Nagar, Lake, Hyderabad, Telangana',
      allottedNights: 20,
      image:
        'https://res.cloudinary.com/dymanaa1j/image/upload/v1755773768/events/h9ubvgzn7199ael2xlwc.webp',
    },
    {
      id: 'hotel2',
      name: 'Trident, Hyderabad',
      address: 'Hitech City, Madhapur, Hyderabad, Telangana',
      allottedNights: 30,
      image:
        'https://res.cloudinary.com/dymanaa1j/image/upload/v1760257543/22148091_bpl7el.jpg',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Page Heading */}
      <h1 className="text-2xl font-semibold">Allotted Hotels</h1>

      {/* Hotel List */}
      <div className="space-y-4">
        {hotels.map((hotel) => (
          <Card
            key={hotel.id}
            className={cn(
              'flex items-start gap-4 p-4 rounded-lg border transition-all hover:shadow-md'
            )}
          >
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <Image
                src={hotel.image}
                alt={hotel.name}
                width={140}
                height={100}
                className="rounded-md object-cover"
              />
              <div>
                <Label className="text-blue-800 font-semibold text-base">
                  {hotel.name}
                </Label>
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <MapPin className="h-4 w-4 mr-1" /> {hotel.address}
                </div>
                <div className="flex items-center text-sm text-gray-600 mt-2">
                  <BedDouble className="h-4 w-4 mr-1" />
                  Allotted room nights: {hotel.allottedNights}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
