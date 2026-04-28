"use client";

interface EventBadgeProps {
  name: string;
  prefix?: string;
  regNum: string;
  eventName: string;
  start: string;
  end: string;
  qrSrc: string;
  role?: string;
}

export default function EventBadge({
  name,
  prefix,
  regNum,
  eventName,
  start,
  end,
  qrSrc,
  role = "Delegate",
}: EventBadgeProps) {
  return (
    <div
      id="badge-root"
      className="w-[520px] rounded-[24px] overflow-hidden bg-white shadow-xl border"
      style={{
        fontFamily: "Inter, system-ui",
      }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0B3C91] via-[#1E63D5] to-[#4DA3FF] px-6 py-7 text-center relative">
        <div className="text-white text-[22px] font-bold tracking-wide">
          {prefix ? `${prefix} ${name}` : name}
        </div>
        <div className="text-white/90 text-sm mt-1">
          REG NO: <span className="font-extrabold">{regNum}</span>
        </div>

        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,_white_1px,_transparent_1px)] [background-size:20px_20px]" />
      </div>

      {/* QR */}
      <div className="flex justify-center mt-5 mb-2">
        <div className="bg-white p-4 rounded-2xl shadow-lg border">
          <img src={qrSrc} className="w-[200px] h-[200px]" />
        </div>
      </div>

      {/* Event Info */}
      <div className="text-center px-6 mt-3">
        <div className="text-lg font-bold text-gray-900 tracking-wide">
          {eventName}
        </div>
        <div className="text-sm text-gray-500 mt-1">
          {start} — {end}
        </div>
      </div>

      {/* Role */}
      <div className="px-6 mt-6">
        <div className="text-center text-white font-bold py-3 rounded-full bg-gradient-to-r from-blue-700 to-blue-500 tracking-widest text-sm">
          {role}
        </div>
      </div>

      {/* Divider */}
      <div className="px-6 mt-6">
        <div className="border-t border-dashed border-gray-300" />
      </div>

      {/* Footer */}
      <div className="text-center text-xs text-gray-500 mt-4 pb-5 px-6">
        Scan QR code for verification <br />
        Valid only for event entry
      </div>
    </div>
  );
}