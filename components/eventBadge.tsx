// components/eventBadge.tsx
"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toPng, toSvg } from "html-to-image";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

/**
 * EventBadge ref API:
 *  - downloadPng(filename?: string)
 *  - downloadSvg(filename?: string)
 *  - getPngFile(filename?: string) => Promise<File>
 *  - getSvgString() => Promise<string>
 */
export type EventBadgeHandle = {
  downloadPng: (filename?: string) => Promise<void>;
  downloadSvg: (filename?: string) => Promise<void>;
  getPngFile: (filename?: string) => Promise<File | null>;
  getSvgString: () => Promise<string | null>;
};

interface EventBadgeProps {
  registration: any;
  className?: string;
}

export const EventBadge = forwardRef<EventBadgeHandle, EventBadgeProps>(
  ({ registration, className }, ref) => {
    const rootRef = useRef<HTMLDivElement | null>(null);

    // normalize fields
    const eventName =
      registration?.eventId?.eventName ||
      registration?.eventId?.title ||
      registration?.eventName ||
      "Event";
    const attendeeName = registration?.name || "Attendee";
    const prefix = registration?.prefix || "";
    const regNum =
      registration?.regNum || `REG-${registration?._id?.toString()?.slice(-6)}`;
    const registrationCategory =
      registration?.registrationSlabId?.slabName ||
      registration?.registrationCategory ||
      "Attendee";

    const qrValue = JSON.stringify({ regNum });

    // helper to download data URL
    const triggerDownload = (dataUrl: string, filename: string) => {
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    };

    // Exported functions
    useImperativeHandle(
      ref,
      () => ({
        downloadPng: async (filename = `badge-${regNum}.png`) => {
          if (!rootRef.current) return;
          try {
            const dataUrl = await toPng(rootRef.current, {
              quality: 1,
              pixelRatio: 3,
              backgroundColor: "#ffffff",
              width: rootRef.current.scrollWidth,
              height: rootRef.current.scrollHeight,
            });
            triggerDownload(dataUrl, filename);
          } catch (err) {
            console.error("downloadPng error:", err);
            throw err;
          }
        },

        downloadSvg: async (filename = `badge-${regNum}.svg`) => {
          if (!rootRef.current) return;
          try {
            const svgString = await toSvg(rootRef.current, {
              backgroundColor: "#ffffff",
              width: rootRef.current.scrollWidth,
              height: rootRef.current.scrollHeight,
            });
            const blob = new Blob([svgString], { type: "image/svg+xml" });
            const url = URL.createObjectURL(blob);
            triggerDownload(url, filename);
            URL.revokeObjectURL(url);
          } catch (err) {
            console.error("downloadSvg error:", err);
            throw err;
          }
        },

        getPngFile: async (filename = `badge-${regNum}.png`) => {
          if (!rootRef.current) return null;
          try {
            const dataUrl = await toPng(rootRef.current, {
              quality: 1,
              pixelRatio: 3,
              backgroundColor: "#ffffff",
              width: rootRef.current.scrollWidth,
              height: rootRef.current.scrollHeight,
            });
            const blob = await (await fetch(dataUrl)).blob();
            return new File([blob], filename, { type: "image/png" });
          } catch (err) {
            console.error("getPngFile error:", err);
            return null;
          }
        },

        getSvgString: async () => {
          if (!rootRef.current) return null;
          try {
            const svgString = await toSvg(rootRef.current, {
              backgroundColor: "#ffffff",
              width: rootRef.current.scrollWidth,
              height: rootRef.current.scrollHeight,
            });
            return svgString;
          } catch (err) {
            console.error("getSvgString error:", err);
            return null;
          }
        },
      }),
      [registration]
    );

    return (
      <div
        ref={rootRef}
        className={`w-full max-w-[420px] bg-white border rounded-lg border-gray-200 mx-auto ${className ?? ""}`}
        style={{ padding: 20 }}
      >
        <div className="flex flex-col items-center">
          {/* Name */}
          <h2 className="text-lg font-bold text-gray-900 text-center">
            {prefix} {attendeeName}
          </h2>
          <p className="text-xs text-gray-600 mb-3 text-center">
            Reg No: <span className="font-mono font-semibold">{regNum}</span>
          </p>

          {/* QR */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm mb-4">
            <QRCodeSVG value={qrValue} size={180} level="H" includeMargin />
          </div>

          {/* Event */}
          <div className="text-center mb-3 w-full">
            <h3 className="font-semibold text-gray-900 text-base">{eventName}</h3>
            {/* If you have a helper formatEventDate, caller can pass dates in registration */}
            <p className="text-xs text-gray-600">Event Dates</p>
          </div>

          {/* Category */}
          <div className="w-full">
            <div className="bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold text-center py-2 rounded-xl shadow-lg text-sm">
              {registrationCategory.toUpperCase()}
            </div>
          </div>

          <div className="mt-2 text-xs text-gray-500 text-center w-full">
            <p>Scan QR code for verification</p>
          </div>
        </div>
      </div>
    );
  }
);

EventBadge.displayName = "EventBadge";

export default EventBadge;
