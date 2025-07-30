'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { columns } from "@/components/columns/RegistrationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { registrationData as initialData } from "@/data/summaryData";
import { RegistrationSummaryHeader } from "@/components/columns/RegistrationSummaryHeader";
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'

export default function AllRegistrationPage() {
  const [data, setData] = useState<RegistrationSummaryHeader[]>(initialData);

  const onDelete = (id: string) => {
    const filtered = data.filter((item) => item.id !== id);
    setData(filtered);
    console.log("Deleted row with ID:", id);
  };

  const handleSave = () => {
    console.log('Event saved:')
    // TODO: Add saving logic here
  }

  return (
    <>
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">

        <h1 className="text-2xl font-bold">All Registrations</h1>

        <Sheet>
          <SheetTrigger asChild>
            <Button className="bg-sky-800 hover:bg-sky-900 text-white cursor-pointer">
              + Add Registration
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            {/* <AddEventForm onSave={handleSave} /> */}
          </SheetContent>
        </Sheet>
      </div>
        
        {/* Table */}
        <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete)} data={data} />
        </div>
      </div>
    </>
  );
}
