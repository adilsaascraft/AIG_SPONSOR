'use client';

import { usePathname} from 'next/navigation'; // Import useRouter
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ArrowLeftIcon } from 'lucide-react';
import sideTabs from '@/components/SidebarSections';

export default function Sidebar() {
  const pathname = usePathname();
  const [isSubtabCollapsed, setIsSubtabCollapsed] = useState(false);

  const { activeTab, activeSubtab } = useMemo(() => {
    const pathParts = pathname.split('/'); // ['', 'home', 'registration', 'summary']
    const routeSegment = pathParts[2]; // 'registration'
    const subtabSlug = pathParts[3]; // 'summary'

    const currentTab = sideTabs.find(tab => tab.baseUrl === routeSegment);
    const subtabName = subtabSlug?.replace(/-/g, ' ') ?? '';

    return {
      activeTab: currentTab?.name ?? '',
      activeSubtab: subtabName,
    };
  }, [pathname]);


  return (
    <div className="flex min-h-screen">
      {/* Main Tabs Sidebar */}
      <div className="w-[105px] bg-blue-100 border-r border-gray-300">
        <div className="flex flex-col items-center py-4 space-y-3">
          {sideTabs.map(tab => {
            const firstSub = tab.subtabs[0];
            const subtabSlug = firstSub
              ? firstSub.name.toLowerCase().replace(/\s+/g, '-')
              : '';
            const href = firstSub
              ? `/home/${tab.baseUrl}/${subtabSlug}`
              : `/home/${tab.baseUrl}`;

            return (
              <Link
                key={tab.name}
                href={href}
                className={cn(
                  'w-full py-2 px-1 flex flex-col items-center text-xs hover:bg-white border-l-[3px]',
                  activeTab === tab.name
                    ? 'bg-white text-sky-800 font-semibold border-sky-800'
                    : 'text-black border-transparent'
                )}
                title={tab.name}
              >
                <tab.icon className="h-5 w-5 mb-1" />
                {tab.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Subtabs Sidebar */}
      {activeTab &&
        (sideTabs.find(tab => tab.name === activeTab)?.subtabs.length ?? 0) > 0 && (
          <div
            className={cn(
              'relative transition-all duration-300 bg-blue-100 border-0 border-gray-100',
              isSubtabCollapsed ? 'w-[0px]' : 'w-[220px] p-3'
            )}
          >
            <button
              onClick={() => setIsSubtabCollapsed(!isSubtabCollapsed)}
              className="absolute -right-3 top-0 p-1 z-10 bg-blue-100 rounded-full"
              title={isSubtabCollapsed ? 'Expand' : 'Collapse'}
            >
              {isSubtabCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>

            {/* Add the Back Button Above the Dashboard */}
            {activeTab === 'Dashboard' && (
                          <Link
              href="/home"
              className="absolute left-0 top-4 px-2 py-1 text-xs text-white bg-white hover:bg-white rounded-lg flex items-center gap-1"
              title="Back to Home"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back
            </Link>
            )}

            {!isSubtabCollapsed && (
              <>
                <h2 className="text-sm font-semibold text-sky-900 mb-2">{activeTab}</h2>
                <ul className="space-y-1">
                  {sideTabs
                    .find(tab => tab.name === activeTab)
                    ?.subtabs.map(subtab => {
                      const slug = subtab.name.toLowerCase().replace(/\s+/g, '-');
                      const href = `/home/${sideTabs.find(t => t.name === activeTab)!.baseUrl}/${slug}`;

                      return (
                        <li key={subtab.name}>
                          <Link
                            href={href}
                            className={cn(
                              'flex items-center gap-2 w-full text-left px-3 py-2 rounded text-sm hover:bg-white border-l-[3px]',
                              activeSubtab.toLowerCase() === subtab.name.toLowerCase()
                                ? 'bg-white font-medium text-blue-900 border-sky-800'
                                : 'text-gray-800 border-transparent'
                            )}
                            title={subtab.name}
                          >
                            <subtab.icon className="h-4 w-4" />
                            {subtab.name}
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </>
            )}
          </div>
        )}
    </div>
  );
}
