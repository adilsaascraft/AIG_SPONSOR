'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { summaryData as initialData } from "@/data/accomodation";
import { AccomodationSummaryHeader } from "@/components/columns/AccomodationSummaryHeader";
import AccomodationForm from "@/components/forms/AccomodationForm";
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function AllRegistrationPage() {
  const [data, setData] = useState<AccomodationSummaryHeader[]>(initialData);

  const onDelete = (id: string) => {
    const filtered = data.filter((item) => item.id !== id);
    setData(filtered);
    console.log("Deleted row with ID:", id);
  };

  const handleSave = (newEntry: AccomodationSummaryHeader) => {
    setData((prev) => [...prev, newEntry]);
    console.log("New entry added:", newEntry);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Registrations</h1>

        <Sheet>
          <SheetTrigger asChild>
            <Button className="bg-sky-800 hover:bg-sky-900 text-white cursor-pointer">
              + Add Accomodation
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <AccomodationForm onSave={handleSave} />
          </SheetContent>
        </Sheet>
      </div>

      <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete)} data={data} />
      </div>
    </div>
  );
}
