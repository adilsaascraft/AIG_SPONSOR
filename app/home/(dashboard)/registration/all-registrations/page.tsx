"use client";

import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { columns } from "@/components/columns/RegistrationSummaryHeader";
import { DataTable } from "@/components/DataTable";
import { registrationData as initialData } from "@/data/summaryData";
import { RegistrationSummaryHeader } from "@/components/columns/RegistrationSummaryHeader";
import RegistrationDialog from "@/components/RegistrationDialog";
import { useRegistrationStore } from "@/components/registrationState";

export default function AllRegistrationPage() {
  const [data, setData] = useState<RegistrationSummaryHeader[]>(initialData);
  const [openDialog, setOpenDialog] = useState(false);

  const { startEdit, isEditMode, editId, updateBasicDetails } = useRegistrationStore();

  const onDelete = (id: string) => {
    const filtered = data.filter((item) => item.regNo !== id);
    setData(filtered);
    console.log("Deleted row with ID:", id);
  };

  const handleAddOrEdit = (formData: any) => {
    if (isEditMode && editId) {
      // Edit existing
      setData((prev) =>
        prev.map((item) =>
          item.id === editId
            ? {
                ...item,
                name: formData.name,
                email: formData.email,
                mobile: formData.mobile,
              }
            : item
        )
      );
    } else {
      // Add new
      const newEntry: RegistrationSummaryHeader = {
        id: uuidv4(),
        regNo: uuidv4().split("-")[0], // short UUID
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
      };

      setData((prev) => [...prev, newEntry]);
    }
  };

  const handleEdit = (row: RegistrationSummaryHeader) => {
    // 1. Load values into form
    updateBasicDetails({
      fullName: row.name,
      email: row.email,
      phone: row.mobile,
    });

    // 2. Set mode to edit
    // startEdit(row.id);

    // 3. Open dialog
    setOpenDialog(true);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">All Registrations</h1>
        <button
          onClick={() => setOpenDialog(true)}
          className="bg-sky-800 hover:bg-sky-900 text-white px-4 py-2 rounded-md"
        >
          + Add Registration
        </button>
      </div>

      <div className="bg-[#F7FAFF] min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
        <DataTable columns={columns(onDelete, handleEdit)} data={data} />
      </div>

      {/* Dialog at root level */}
      <RegistrationDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        onSubmit={handleAddOrEdit}
      />
    </div>
  );
}
