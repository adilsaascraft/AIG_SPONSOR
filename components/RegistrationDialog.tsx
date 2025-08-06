"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import Step1BasicDetails from "./registration/Step1BasicDetails";
import Step2AccompanyingPerson from "./registration/Step2AccompanyingPerson";
import Step3SelectWorkshop from "./registration/Step3SelectWorkshop";
import Step4ConfirmPay from "./registration/Step4ConfirmPay";
import { useRegistrationStore } from "@/components/registrationState";

type RegistrationDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  onSubmit: (formData: any) => void;
};

export default function RegistrationDialog({
  open,
  onOpenChange,
  onSubmit,
}: RegistrationDialogProps) {
  const [step, setStep] = useState(1);

  const {
    resetForm,
    isEditMode,
    editId,
  } = useRegistrationStore();

  const next = () => setStep((prev) => Math.min(prev + 1, 4));
  const back = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleAddOrEdit = (formData: any) => {
    onSubmit(formData); // Pass to parent
    handleClose();      // Reset and close
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
    setStep(1);
  };

  useEffect(() => {
    if (!open) {
      resetForm();
      setStep(1);
    }
  }, [open, resetForm]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-center text-xl font-semibold">
            {`${isEditMode ? "Edit" : "New"} Registration — Step ${step} of 4`}
          </DialogTitle>
        </DialogHeader>

        {step === 1 && <Step1BasicDetails onNext={next} />}
        {step === 2 && <Step2AccompanyingPerson onNext={next} onBack={back} />}
        {step === 3 && <Step3SelectWorkshop onNext={next} onBack={back} />}
        {step === 4 && (
          <Step4ConfirmPay
            onBack={back}
            onAddRegistration={handleAddOrEdit}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
