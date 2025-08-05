'use client';

import { useState } from "react";
import RegistrationSummaryCard from '@/components/RegistrationSummaryCard';
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { summaryData as initialData } from "@/data/accomodation";
import { AccomodationSummaryHeader } from "@/components/columns/AccomodationSummaryHeader";
import AccomodationForm from "@/components/forms/AccomodationForm";
import { Sheet, SheetContent} from '@/components/ui/sheet';

export default function SummaryPage() {
  const [data, setData] = useState<AccomodationSummaryHeader[]>(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<AccomodationSummaryHeader | null>(null);

  const onDelete = (id: string) => {
    setData((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = (newEntry: AccomodationSummaryHeader) => {
    if (editItem) {
      // Edit mode
      setData((prev) =>
        prev.map((item) => (item.id === newEntry.id ? newEntry : item))
      );
    } else {
      // Add mode
      setData((prev) => [...prev, newEntry]);
    }

    setEditItem(null);
    setIsOpen(false);
  };

  const onEdit = (entry: AccomodationSummaryHeader) => {
    setEditItem(entry);
    setIsOpen(true);
  };

  return (
    <>
      <div className="p-4">
        <h1 className="text-2xl font-bold">Summary</h1>
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent side="right">
          <AccomodationForm
            onSave={handleSave}
            existingAccommodations={data}
            editingItem={editItem}
          />
        </SheetContent>
      </Sheet>
        <RegistrationSummaryCard />
        
        {/* Table */}
        <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
          <DataTable columns={columns(onDelete, onEdit)} data={data} />
        </div>
      </div>
    </>
  );
}
