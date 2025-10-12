'use client'
export default function RegistrationSummaryCard() {
  return (
    <>
      <div className="flex flex-1 flex-col gap-4 pt-4 pb-4">
        <div className="grid auto-rows-min gap-4 md:grid-cols-3">
          {/* Cards */}
          <div className="bg-[#F7FAFF] rounded-xl p-6 text-center border-1 border-[#E1E1E1]">
            <h2 className="text-xl text-gray-600 mb-2">Total Registration Allotted</h2>
            <p className="text-2xl font-semibold text-black">200</p>
            <p className="text-sm text-gray-500 mt-1 p-3">Ragistration Starts From 20 March 2026</p>
          </div>
          <div className="bg-[#F7FAFF] rounded-xl p-6 text-center border-1 border-[#E1E1E1]">
            <h2 className="text-xl text-gray-600 mb-2">Approved Registrations</h2>
            <p className="text-2xl font-semibold text-black">80</p>
            <p className="text-sm text-gray-500 mt-1 p-4">Today: 10 March 2026 (UTC +5:30)</p>
          </div>
          <div className="bg-[#F7FAFF] rounded-xl p-6 text-center border-1 border-[#E1E1E1]">
            <h2 className="text-xl text-gray-600 mb-2">Pending Registrations</h2>
            <p className="text-2xl font-semibold text-black">120</p>
            <p className="text-sm text-gray-500 mt-1 p-4">Valid Till March 30, 2026</p>
          </div>
        </div>
        </div>
    </>
  )
}
