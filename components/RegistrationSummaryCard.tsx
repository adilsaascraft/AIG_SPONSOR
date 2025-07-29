'use client'

import { columns } from "@/components/columns/RegistrationSummaryHeader"
import { DataTable } from "@/components/DataTable"
import { registrationData } from "@/data/summaryData"

export default function RegistrationSummaryPage() {
  return (
    <>
      <header className="flex h-3 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      </header>
      <div className="flex flex-1 flex-col gap-4 pt-0">
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          {/* Cards */}
          <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
            <h2 className="text-xl text-gray-600 mb-2">Total Registrations Allotted</h2>
            <p className="text-2xl font-semibold text-black">200</p>
          </div>
          <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
            <h2 className="text-xl text-gray-600 mb-2">Registrations This Month</h2>
            <p className="text-2xl font-semibold text-black">80</p>
            <p className="text-sm text-gray-500 mt-1">July 2025</p>
          </div>
          <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
            <h2 className="text-xl text-gray-600 mb-2">Remaining Registrations</h2>
            <p className="text-2xl font-semibold text-black">120</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-sky-50 min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
          <DataTable columns={columns} data={registrationData} />
        </div>
      </div>
    </>
  )
}
