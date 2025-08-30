export type TierName = "Diamond" | "Gold" | "Silver" | "Platinum" | "Bronze";

export interface TierConfig {
  color: string;
  border: string;
  quotas: {
    registrations: number;
    accommodations: number;
    travel: number;
  };
  perks: string[];
}

export const tiersConfig: Record<TierName, TierConfig> = {
  Diamond: {
    color: "bg-[#B9F2FF] text-[#0C4A6E]", // diamond icy blue + dark blue text
    border: "border-[#B9F2FF]",
    quotas: {
      registrations: 60,
      accommodations: 40,
      travel: 25,
    },
    perks: ["VIP Lounge Access", "Premium Booth Space", "Logo Highlighted"],
  },
  Gold: {
    color: "bg-[#FFD700] text-[#7C6000]", // gold yellow + dark golden text
    border: "border-[#FFD700]",
    quotas: {
      registrations: 60,
      accommodations: 40,
      travel: 25,
    },
    perks: ["VIP Lounge Access", "Premium Booth Space", "Logo Highlighted"],
  },
  Silver: {
    color: "bg-[#C0C0C0] text-[#404040]", // silver + dark gray text
    border: "border-[#C0C0C0]",
    quotas: {
      registrations: 40,
      accommodations: 25,
      travel: 15,
    },
    perks: ["Standard Booth", "Website Logo", "Newsletter Mention"],
  },
  Platinum: {
    color: "bg-[#E5E4E2] text-[#1F2937]", // platinum + dark gray text
    border: "border-[#E5E4E2]",
    quotas: {
      registrations: 100,
      accommodations: 70,
      travel: 40,
    },
    perks: [
      "Keynote Mention",
      "Exclusive Branding",
      "VIP Networking Dinner",
      "Dedicated Support",
    ],
  },
  Bronze: {
    color: "bg-[#CD7F32] text-[#3B1D0B]", // bronze + dark brown text
    border: "border-[#CD7F32]",
    quotas: {
      registrations: 40,
      accommodations: 25,
      travel: 15,
    },
    perks: ["Standard Booth", "Website Logo", "Newsletter Mention"],
  },
};
