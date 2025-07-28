import  {AppSidebar}  from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function Page() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="#">
                    Building Your Application
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Data Fetching</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="grid auto-rows-min gap-4 md:grid-cols-3">
            {/* Card 1 */}
            <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
              <h2 className="text-sm text-gray-600 mb-2">
                Total Registrations Allotted
              </h2>
              <p className="text-2xl font-semibold text-black">200</p>
            </div>

            {/* Card 2 */}
            <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
              <h2 className="text-sm text-gray-600 mb-2">
                Registrations This Month
              </h2>
              <p className="text-2xl font-semibold text-black">80</p>
              <p className="text-xs text-gray-500 mt-1">July 2025</p>
            </div>

            {/* Card 3 */}
            <div className="bg-sky-50 rounded-xl p-6 text-center shadow-sm">
              <h2 className="text-sm text-gray-600 mb-2">
                Remaining Registrations
              </h2>
              <p className="text-2xl font-semibold text-black">100</p>
            </div>
          </div>

          {/* Placeholder for large content below */}
          <div className="bg-sky-50 min-h-[100vh] flex-1 rounded-xl md:min-h-min p-6">
            {/* You can place a chart or table here */}
            <p className="text-gray-500 text-center">
              Additional details go here...
            </p>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
