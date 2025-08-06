// components/registration/RegistrationDialog.tsx

"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Step1BasicDetails from "./registration/Step1BasicDetails";
import Step2AccompanyingPerson from "./registration/Step2AccompanyingPerson";
import Step3SelectWorkshop from "./registration/Step3SelectWorkshop";
import Step4ConfirmPay from "./registration/Step4ConfirmPay";

type RegistrationDialogProps = {
  onSubmit: (formData: any) => void;
};

export default function RegistrationDialog({ onSubmit }: RegistrationDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const next = () => setStep((prev) => Math.min(prev + 1, 4));
  const back = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) setStep(1); // Reset steps on close
  };

  const handleAddRegistration = (formData: any) => {
    onSubmit(formData);        // Submit to parent
    setOpen(false);            // Close dialog
    setStep(1);                // Reset step
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="bg-sky-800 hover:bg-sky-900 text-white cursor-pointer">
          + Add Registration
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-center text-xl font-semibold">
            {`Step ${step} of 4`}
          </DialogTitle>
        </DialogHeader>

        {/* Step Components */}
        {step === 1 && <Step1BasicDetails onNext={next} />}
        {step === 2 && <Step2AccompanyingPerson onNext={next} onBack={back} />}
        {step === 3 && <Step3SelectWorkshop onNext={next} onBack={back} />}
        {step === 4 && (
          <Step4ConfirmPay
            onBack={back}
            onAddRegistration={handleAddRegistration}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
