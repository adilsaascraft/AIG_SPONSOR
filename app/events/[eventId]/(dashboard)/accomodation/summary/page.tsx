'use client';

import { useState } from "react";
import AccomodationSummaryCard from '@/components/AccomodationSummaryCard';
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

export default function SummaryPage() {
  const [data, setData] = useState<AccomodationSummaryHeader[]>(initialData);
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<AccomodationSummaryHeader | null>(null);

  const onDelete = (id: string) => {
    setData((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = (newEntry: AccomodationSummaryHeader) => {
    if (editItem) {
      setData((prev) =>
        prev.map((item) => (item.id === newEntry.id ? newEntry : item))
      );
    } else {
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

        <AccomodationSummaryCard />

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">This Month Accomodations</h2>
        </div>

        <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
          <DataTable columns={columns(onDelete, onEdit)} data={data} />
        </div>
      </div>
    </>
  );
}
