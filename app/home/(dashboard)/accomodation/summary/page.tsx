'use client';

import { useState } from "react";
import RegistrationSummaryCard from '@/components/RegistrationSummaryCard';
import { columns } from "@/components/columns/AccomodationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { summaryData as initialData } from "@/data/accomodation";
import { AccomodationSummaryHeader } from "@/components/columns/AccomodationSummaryHeader";

export default function SummaryPage() {
  const [data, setData] = useState<AccomodationSummaryHeader[]>(initialData);

  const onDelete = (id: string) => {
    const filtered = data.filter((item) => item.id !== id);
    setData(filtered);
    console.log("Deleted row with ID:", id);
  };

  return (
    <>
      <div className="p-4">
        <h1 className="text-2xl font-bold">Summary</h1>
        <RegistrationSummaryCard />
        
        {/* Table */}
        <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
          <DataTable columns={columns(onDelete)} data={data} />
        </div>
      </div>
    </>
  );
}
