'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { CalendarIcon, MapPin, BedDouble } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export default function AddAccommodationPage({
  user,
  onSave,
  onBack,
}: {
  user: any;
  onSave: (data: any) => void;
  onBack: () => void;
}) {
  const [selectedHotel, setSelectedHotel] = useState('');
  const [checkInDate, setCheckInDate] = useState<Date>();
  const [checkOutDate, setCheckOutDate] = useState<Date>();
  const [roomType, setRoomType] = useState('');

  const hotels = [
    {
      id: 'hotel1',
      name: 'Hyderabad Marriott Hotel & Convention Centre',
      address: 'Bhagyalaxmi Nagar, Hyderabad',
      allottedNights: 20,
      image:
        'https://res.cloudinary.com/dymanaa1j/image/upload/v1755773768/events/h9ubvgzn7199ael2xlwc.webp',
    },
    {
      id: 'hotel2',
      name: 'Trident, Hyderabad',
      address: 'Hitech City, Hyderabad',
      allottedNights: 30,
      image:
        'https://res.cloudinary.com/dymanaa1j/image/upload/v1760257543/22148091_bpl7el.jpg',
    },
  ];

  const handleConfirm = () => {
    if (!selectedHotel || !checkInDate || !checkOutDate || !roomType) {
      alert('Please fill all fields');
      return;
    }

    const newEntry = {
      id: Date.now().toString(),
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      regNum: user.regNum,
      hotel: selectedHotel,
      roomType,
      checkIn: format(checkInDate, 'PPP'),
      checkOut: format(checkOutDate, 'PPP'),
    };

    onSave(newEntry);
  };

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
        <h1 className="text-xl font-semibold">Add Accommodation</h1>
        <div />
      </div>

      {/* USER DETAILS */}
      <Card className="p-4 text-sm">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          <p><strong>Registration No:</strong> {user?.regNum}</p>
          <p><strong>Full Name:</strong> {user?.name}</p>
          <p><strong>Mobile:</strong> {user?.mobile}</p>
          <p><strong>Email:</strong> {user?.email}</p>
        </div>
      </Card>

      {/* HOTEL */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Select Hotel</h2>

        <RadioGroup value={selectedHotel} onValueChange={setSelectedHotel}>
          {hotels.map((hotel) => (
            <div
              key={hotel.id}
              className={cn(
                'flex gap-4 p-4 border rounded-lg cursor-pointer',
                selectedHotel === hotel.id && 'border-blue-700 border-2'
              )}
              onClick={() => setSelectedHotel(hotel.id)}
            >
              <RadioGroupItem value={hotel.id} />

              <Image
                src={hotel.image}
                alt={hotel.name}
                width={120}
                height={80}
                className="rounded"
              />

              <div>
                <p className="font-semibold text-blue-800">{hotel.name}</p>
                <p className="text-sm flex items-center gap-1">
                  <MapPin size={14} /> {hotel.address}
                </p>
                <p className="text-sm flex items-center gap-1 mt-1">
                  <BedDouble size={14} />
                  Nights: {hotel.allottedNights}
                </p>
              </div>
            </div>
          ))}
        </RadioGroup>
      </div>

      {/* DATES */}
      <div className="flex gap-4">
        <DatePicker label="Check-in" date={checkInDate} setDate={setCheckInDate} />
        <DatePicker label="Check-out" date={checkOutDate} setDate={setCheckOutDate} />
      </div>

      {/* ROOM TYPE */}
      <div>
        <Label>Room Type</Label>
        <RadioGroup value={roomType} onValueChange={setRoomType}>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <RadioGroupItem value="single" />
              <Label>Single</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="double" />
              <Label>Double</Label>
            </div>
          </div>
        </RadioGroup>
      </div>

      {/* ACTION */}
      <Button onClick={handleConfirm} className="bg-sky-800 text-white">
        Confirm Booking
      </Button>
    </div>
  );
}

// ---------------- DATE PICKER ----------------
function DatePicker({ label, date, setDate }: any) {
  return (
    <div className="flex-1">
      <Label>{label}</Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-start">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? format(date, 'PPP') : 'Pick date'}
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <Calendar mode="single" selected={date} onSelect={setDate} />
        </PopoverContent>
      </Popover>
    </div>
  );
}