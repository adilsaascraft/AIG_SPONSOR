'use client';

import { useState } from "react";
import RegistrationSummaryCard from '@/components/RegistrationSummaryCard';
import { columns } from "@/components/columns/RegistrationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { registrationData as initialData } from "@/data/summaryData";
import { RegistrationSummaryHeader } from "@/components/columns/RegistrationSummaryHeader";

export default function SummaryPage() {
  const [data, setData] = useState<RegistrationSummaryHeader[]>(initialData);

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
        
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">This Month Registrations</h2>
        </div>
        {/* Table */}
        <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
          <DataTable columns={columns(onDelete)} data={data} />
        </div>
      </div>
    </>
  );
}
