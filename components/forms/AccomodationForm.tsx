'use client'

import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { registrationData } from '@/data/summaryData';
import { summaryData, AccomodationSummaryHeader } from '@/data/accomodation';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import { SheetClose } from '@/components/ui/sheet';

const uniqueHotels = Array.from(new Set(summaryData.map((item) => item.hotel)));
const uniqueCheckIns = Array.from(new Set(summaryData.map((item) => item.checkIn)));
const uniqueCheckOuts = Array.from(new Set(summaryData.map((item) => item.checkOut)));

type FormValues = {
  name: string;
  hotel: string;
  checkIn: string;
  checkOut: string;
};

type AccomodationFormProps = {
  onSave: (data: AccomodationSummaryHeader) => void;
  existingAccommodations: AccomodationSummaryHeader[];
  editingItem?: AccomodationSummaryHeader | null;
};

export default function AccomodationForm({
  onSave,
  existingAccommodations,
  editingItem,
}: AccomodationFormProps) {
  const {
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      name: '',
      hotel: '',
      checkIn: '',
      checkOut: '',
    },
  });

  const [searchTerm, setSearchTerm] = useState('');

 useEffect(() => {
  if (editingItem) {
    reset({
      name: editingItem.name,
      hotel: editingItem.hotel,
      checkIn: editingItem.checkIn,
      checkOut: editingItem.checkOut,
    });
    setSearchTerm(editingItem.name); 
  }
}, [editingItem, reset]);


  const filteredNames = registrationData.filter((reg) =>
    reg.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = (formData: FormValues) => {
    const matchedUser = registrationData.find((r) => r.name === formData.name);
    if (!matchedUser) {
      toast.error('Selected user does not exist in registration data.');
      return;
    }

    const isDuplicate = existingAccommodations.some((entry) => {
      // Skip comparing with itself in edit mode
      if (editingItem && entry.id === editingItem.id) return false;
      return (
        entry.name === formData.name &&
        entry.hotel === formData.hotel &&
        entry.checkIn === formData.checkIn &&
        entry.checkOut === formData.checkOut
      );
    });

    if (isDuplicate) {
      toast.warning('This accommodation entry already exists.');
      return;
    }

  const newEntry: AccomodationSummaryHeader = {
  id: editingItem?.id || uuidv4(), // Use existing ID if editing
  regNo: matchedUser.regNo,
  name: formData.name,
  email: matchedUser.email,
  mobile: matchedUser.mobile,
  hotel: formData.hotel,
  checkIn: formData.checkIn,
  checkOut: formData.checkOut,
};


    onSave(newEntry);
    toast.success(
      editingItem
        ? `Accommodation updated for ${formData.name}`
        : `Accommodation added for ${formData.name}`
    );
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-semibold">
          {editingItem ? 'Edit Accommodation' : 'Add Accommodation'}
        </h2>
      </div>

      {/* Form */}
      <form
        id="add"
        onSubmit={handleSubmit(onSubmit)}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {/* Search Input */}
        <div>
          <Label className="text-sm font-medium">Search Delegates</Label>
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Type to search delegates..."
          />
          {searchTerm && (
            <div className="border rounded mt-1 bg-white shadow max-h-40 overflow-y-auto">
              {filteredNames.map((reg, index) => (
                <div
                  key={index}
                  onClick={() => {
                    setValue('name', reg.name);
                    setSearchTerm('');
                  }}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  {reg.name}
                </div>
              ))}
              {filteredNames.length === 0 && (
                <div className="px-4 py-2 text-gray-500">No match found</div>
              )}
            </div>
          )}
        </div>

        {watch('name') && (
          <div className="text-sm text-gray-700">Selected: {watch('name')}</div>
        )}

        {/* Hotel */}
        <Controller
          name="hotel"
          control={control}
          render={({ field }) => (
            <div>
              <Label className="text-sm font-medium">Select Hotel</Label>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select hotel" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueHotels.map((hotel) => (
                    <SelectItem key={hotel} value={hotel}>
                      {hotel}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        />

        {/* Check-in */}
        <Controller
          name="checkIn"
          control={control}
          render={({ field }) => (
            <div>
              <Label className="text-sm font-medium">Check-in</Label>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select check-in" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueCheckIns.map((date) => (
                    <SelectItem key={date} value={date}>
                      {date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        />

        {/* Check-out */}
        <Controller
          name="checkOut"
          control={control}
          render={({ field }) => (
            <div>
              <Label className="text-sm font-medium">Check-out</Label>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select check-out" />
                </SelectTrigger>
                <SelectContent>
                  {uniqueCheckOuts.map((date) => (
                    <SelectItem key={date} value={date}>
                      {date}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        />
      </form>

      {/* Footer */}
      <div className="sticky bottom-0 left-0 right-0 bg-white border-t px-6 py-4 flex justify-between">
        <SheetClose asChild>
          <Button type="button" variant="outline" className="border border-gray-400">
            Close
          </Button>
        </SheetClose>
        <Button
          type="submit"
          form="add"
          className="bg-sky-800 text-white hover:bg-sky-900"
        >
          Save
        </Button>
      </div>
    </div>
  );
}
