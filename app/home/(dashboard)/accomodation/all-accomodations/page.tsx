'use client';

import { useState } from "react";
import Link from 'next/link'; // ✅ Use Link from next/link
import { Button } from "@/components/ui/button";
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { summaryData as initialData } from "@/data/accomodation";
import { AccomodationSummaryHeader } from "@/components/columns/AccomodationSummaryHeader";

export default function AllAccomodationPage() {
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
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Accommodations</h1>

        {/* ✅ Wrap Button with Link */}
        <Link href="/home/accomodation/add-accomodations" passHref>
          <Button className="bg-sky-800 hover:bg-sky-900 text-white">
            + Add Accommodation
          </Button>
        </Link>
      </div>

      <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete, onEdit)} data={data} />
      </div>
    </div>
  );
}
