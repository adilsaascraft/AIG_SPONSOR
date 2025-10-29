'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ArrowLeftIcon } from 'lucide-react';
import sideTabs from '@/components/SidebarSections';

interface SidebarProps {
  eventId?: string;
}

export default function Sidebar({ eventId }: SidebarProps) {
  const pathname = usePathname();
  const [isSubtabCollapsed, setIsSubtabCollapsed] = useState(false);

  // ✅ Extract eventId dynamically if not passed via props
  const resolvedEventId = useMemo(() => {
    if (eventId) return eventId;
    const parts = pathname.split('/');
    const index = parts.findIndex((p) => p === 'events');
    return index !== -1 ? parts[index + 1] : '';
  }, [pathname, eventId]);

  const { activeTab, activeSubtab } = useMemo(() => {
    const parts = pathname.split('/');
    const routeSegment = parts[3]; // e.g., "registration"
    const subtabSlug = parts[4]; // e.g., "summary"

    const currentTab = sideTabs.find((tab) => tab.baseUrl === routeSegment);
    const subtabName = subtabSlug?.replace(/-/g, ' ') ?? '';

    return {
      activeTab: currentTab?.name ?? '',
      activeSubtab: subtabName,
    };
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      {/* Main Tabs Sidebar */}
      <div className="w-[105px] bg-blue-100 border-r border-gray-300 relative">
        {/* ✅ Stylish Home Button with Icon Above Text */}
<div className="flex justify-center pt-2">
  <Link
    href="/events"
    className="flex flex-col items-center text-black text-xs hover:text-sky-800 w-full px-1 py-2 flex flex-col items-center text-xs hover:bg-white border-l-[3px]"
    title="Back to Events"
  >
    <ArrowLeftIcon className="h-4 w-4 mb-1" />
    <span>Home</span>
  </Link>
</div>


        {/* ✅ Sidebar Tabs (Home removed) */}
        <div className="flex flex-col items-center py-4 space-y-3">
          {sideTabs
            .filter((tab) => tab.name.toLowerCase() !== 'home') // ← Remove Home tab entirely
            .map((tab) => {
              const firstSub = tab.subtabs[0];
              const subtabSlug = firstSub
                ? firstSub.name.toLowerCase().replace(/\s+/g, '-')
                : '';

              const href =
                resolvedEventId && firstSub
                  ? `/events/${resolvedEventId}/${tab.baseUrl}/${subtabSlug}`
                  : resolvedEventId
                  ? `/events/${resolvedEventId}/${tab.baseUrl}`
                  : '/events';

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
        (sideTabs.find((tab) => tab.name === activeTab)?.subtabs.length ?? 0) > 0 && (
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

            {!isSubtabCollapsed && (
              <>
                <h2 className="text-sm font-semibold text-sky-900 mb-2">{activeTab}</h2>
                <ul className="space-y-1">
                  {sideTabs
                    .find((tab) => tab.name === activeTab)
                    ?.subtabs.map((subtab) => {
                      const slug = subtab.name.toLowerCase().replace(/\s+/g, '-');
                      const href =
                        resolvedEventId
                          ? `/events/${resolvedEventId}/${sideTabs.find((t) => t.name === activeTab)!.baseUrl}/${slug}`
                          : '/events';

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
