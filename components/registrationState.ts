import { create } from "zustand";

// Types
export type RegistrationCategory =
  | "member"
  | "trade"
  | "student"
  | "non-member";
export type Gender = "male" | "female" | "other";
export type MealPreference = "veg" | "non-veg" | "jain";

export type BasicDetails = {
  prefix?: string;
  fullName: string;
  email: string;
  phone: string;
  affiliation?: string;
  designation?: string;
  registration: string;
  councilState?: string;
  address?: string;
  country: string;
  state?: string;
  city?: string;
  pincode?: string;
  mealPreference?: MealPreference;
  gender?: Gender;
  registrationCategory: RegistrationCategory;
};

export type AccompanyingPerson = {
  name: string;
  age: string;
  gender: Gender;
  relation: string;
  mealPreference: MealPreference;
};

export type BadgeInfo = {
  qrCodeUrl: string;
  name: string;
  registrationId: string;
  category: string;
  workshop?: string;
};

// Store shape
type RegistrationState = {
  currentStep: number;
  basicDetails: BasicDetails;
  accompanyingPersons: AccompanyingPerson[];
  selectedWorkshops: string[];
  badgeInfo: BadgeInfo | null;
  skippedAccompanying: boolean;
  skippedWorkshops: boolean;

  // Edit mode state
  isEditMode: boolean;
  editId: string | null;

  // Actions
  setStep: (step: number) => void;
  updateBasicDetails: (data: Partial<BasicDetails>) => void;
  setAccompanyingPersons: (data: AccompanyingPerson[]) => void;
  skipAccompanyingPersons: () => void;
  setSelectedWorkshops: (workshops: string[]) => void;
  skipWorkshops: () => void;
  setBadgeInfo: (info: BadgeInfo) => void;

  startEdit: (
    data: {
      id: string;
      basicDetails: BasicDetails;
      accompanyingPersons: AccompanyingPerson[];
      selectedWorkshops: string[];
    }
  ) => void;

  resetForm: () => void;
};

// Initial state
const initialBasicDetails: BasicDetails = {
  prefix: "",
  fullName: "",
  email: "",
  phone: "",
  affiliation: "",
  designation: "",
  registration: "",
  councilState: "",
  address: "",
  country: "India",
  state: "",
  city: "",
  pincode: "",
  mealPreference: undefined,
  gender: undefined,
  registrationCategory: "member",
};

// Store
export const useRegistrationStore = create<RegistrationState>((set) => ({
  currentStep: 1,
  basicDetails: initialBasicDetails,
  accompanyingPersons: [],
  selectedWorkshops: [],
  badgeInfo: null,
  skippedAccompanying: false,
  skippedWorkshops: false,

  isEditMode: false,
  editId: null,

  setStep: (step) => set({ currentStep: step }),

  updateBasicDetails: (data) =>
    set((state) => ({
      basicDetails: { ...state.basicDetails, ...data },
    })),

  setAccompanyingPersons: (data) =>
    set({ accompanyingPersons: data, skippedAccompanying: false }),

  skipAccompanyingPersons: () =>
    set({ accompanyingPersons: [], skippedAccompanying: true }),

  setSelectedWorkshops: (workshops) =>
    set({ selectedWorkshops: workshops, skippedWorkshops: false }),

  skipWorkshops: () => set({ selectedWorkshops: [], skippedWorkshops: true }),

  setBadgeInfo: (info) => set({ badgeInfo: info }),

  startEdit: ({ id, basicDetails, accompanyingPersons, selectedWorkshops }) =>
    set({
      editId: id,
      isEditMode: true,
      currentStep: 1,
      basicDetails,
      accompanyingPersons,
      selectedWorkshops,
      skippedAccompanying: accompanyingPersons.length === 0,
      skippedWorkshops: selectedWorkshops.length === 0,
    }),

  resetForm: () =>
    set({
      currentStep: 1,
      basicDetails: initialBasicDetails,
      accompanyingPersons: [],
      selectedWorkshops: [],
      badgeInfo: null,
      skippedAccompanying: false,
      skippedWorkshops: false,
      isEditMode: false,
      editId: null,
    }),
}));
