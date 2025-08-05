'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { summaryData as initialData } from "@/data/accomodation";
import { AccomodationSummaryHeader } from "@/components/columns/AccomodationSummaryHeader";
import AccomodationForm from "@/components/forms/AccomodationForm";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AllRegistrationPage() {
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
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Registrations</h1>

        <Button
          className="bg-sky-800 hover:bg-sky-900 text-white"
          onClick={() => {
            setEditItem(null);
            setIsOpen(true);
          }}
        >
          + Add Accommodation
        </Button>
      </div>

      {/* Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editItem ? "Edit Accommodation" : "Add Accommodation"}
            </DialogTitle>
          </DialogHeader>

          <AccomodationForm
            onSave={handleSave}
            existingAccommodations={data}
            editingItem={editItem}
          />
        </DialogContent>
      </Dialog>

      <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete, onEdit)} data={data} />
      </div>
    </div>
  );
}
