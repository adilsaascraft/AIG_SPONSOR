"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { columns } from "@/components/columns/RegistrationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { registrationData as initialData } from "@/data/summaryData";
import { RegistrationSummaryHeader } from "@/components/columns/RegistrationSummaryHeader";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AllRegistrationPage() {
  const [data, setData] = useState<RegistrationSummaryHeader[]>(initialData);

  const onDelete = (id: string) => {
    const filtered = data.filter((item) => item.regNo !== id);
    setData(filtered);
    console.log("Deleted row with ID:", id);
  };

  const handleAddRegistration = (formData: any) => {
    const newEntry: RegistrationSummaryHeader = {
      id: uuidv4(),
      regNo: uuidv4().split("-")[0], // short UUID
      name: formData.name,
      email: formData.email,
      mobile: formData.mobile,
      city: formData.city,
    };

    setData((prev) => [...prev, newEntry]);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Attendee Registrations</h1>
        {/* ✅ Wrap Button with Link */}
        <Link href="/home/registration/add-registrations" passHref>
          <Button className="bg-sky-800 hover:bg-sky-900 text-white">
            + Add Registration
          </Button>
        </Link>
      </div>

      <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete)} data={data} />
      </div>
    </div>
  );
}

