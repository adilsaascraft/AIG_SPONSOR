'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { format } from 'date-fns'
import { CalendarIcon, MapPin, BedDouble } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { cn } from '@/lib/utils'
import Image from 'next/image'

export default function AddAccommodationPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [validated, setValidated] = useState(false)
  const [selectedHotel, setSelectedHotel] = useState('')
  const [checkInDate, setCheckInDate] = useState<Date>()
  const [checkOutDate, setCheckOutDate] = useState<Date>()
  const [roomType, setRoomType] = useState('')

  const hotels = [
    {
      id: 'hotel1',
      name: 'Hyderabad Marriott Hotel & Convention Centre',
      address: 'Bhagyalaxmi Nagar, Lake, Hyderabad, Telangana',
      allottedNights: 20,
      image: 'https://res.cloudinary.com/dymanaa1j/image/upload/v1755773768/events/h9ubvgzn7199ael2xlwc.webp',
    },
    {
      id: 'hotel2',
      name: 'Trident, Hyderabad',
      address: 'Hitech City, Madhapur, Hyderabad, Telangana',
      allottedNights: 30,
      image: 'https://res.cloudinary.com/dymanaa1j/image/upload/v1760257543/22148091_bpl7el.jpg',
    },
  ]

  const handleValidate = () => {
    if (email.trim() === '') {
      setError('Please enter an email address.')
      return
    }

    if (email.trim().toLowerCase() === 'admin@aig.com') {
      setError('')
      setValidated(true)
    } else {
      setError('This email id does not exist.')
    }
  }

  const handleReset = () => {
    setSelectedHotel('')
    setCheckInDate(undefined)
    setCheckOutDate(undefined)
    setRoomType('')
  }

  const handleConfirm = () => {
    if (!selectedHotel || !checkInDate || !checkOutDate || !roomType) {
      alert('Please fill all fields before confirming.')
      return
    }

    alert(`Accommodation confirmed for ${email}.
Hotel: ${selectedHotel}
Room Type: ${roomType}
Check-in: ${format(checkInDate, 'PPP')}
Check-out: ${format(checkOutDate, 'PPP')}`)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Fixed Heading */}
      <h1 className="text-2xl font-semibold">Add Accommodation</h1>

      {/* Step 1: Validation */}
      {!validated && (
        <Card className="bg-sky-50 border-none p-6 flex flex-col items-center space-y-4">
          <p className="text-center text-sm md:text-base">
            Before proceeding, please enter the email id you wish to register to avoid duplicate entries.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full justify-center">
            <Input
              type="email"
              placeholder="Enter Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="max-w-xs bg-white"
            />
            <Button onClick={handleValidate} className="bg-sky-800 hover:bg-sky-900">
              Validate
            </Button>
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </Card>
      )}

      {/* Step 2 */}
      {validated && (
        <div className="space-y-6">
          {/* User Details Box */}
          <div className="border rounded-md p-4 text-sm">
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <p><strong>Registration No:</strong> BAC1019</p>
              <p><strong>Full Name:</strong> Pramod Sinha</p>
              <p><strong>Mobile No:</strong> 9900999900</p>
              <p><strong>Email Id:</strong> abc@gmail.com</p>
            </div>
          </div>

          {/* Hotel Selection */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Select Hotel</h2>
            <RadioGroup value={selectedHotel} onValueChange={setSelectedHotel} className="space-y-4">
              {hotels.map((hotel) => (
                <div
                  key={hotel.id}
                  className={cn(
                    'flex items-start gap-4 p-4 rounded-lg border cursor-pointer transition-all hover:border-blue-500',
                    selectedHotel === hotel.id && 'border-2 border-blue-700'
                  )}
                  onClick={() => setSelectedHotel(hotel.id)}
                >
                  <RadioGroupItem value={hotel.id} id={hotel.id} className="mt-2" />

                  <div className="flex flex-col sm:flex-row gap-4 w-full">
                    <Image
                      src={hotel.image}
                      alt={hotel.name}
                      width={140}
                      height={100}
                      className="rounded-md object-cover"
                    />
                    <div>
                      <Label htmlFor={hotel.id} className="text-blue-800 font-semibold text-base">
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
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Date Pickers */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label>Check-in Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !checkInDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkInDate ? format(checkInDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={checkInDate} onSelect={setCheckInDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>

            <div className="flex-1">
              <Label>Check-out Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !checkOutDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {checkOutDate ? format(checkOutDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={checkOutDate} onSelect={setCheckOutDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Room Type */}
          <div>
            <Label className="mb-2 block">Room Type *</Label>
            <RadioGroup value={roomType} onValueChange={setRoomType} className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="single" id="single" />
                <Label htmlFor="single">Single Occupancy</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="double" id="double" />
                <Label htmlFor="double">Double Occupancy</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
            <Button onClick={handleConfirm} className="bg-sky-800 hover:bg-sky-900">
              Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
