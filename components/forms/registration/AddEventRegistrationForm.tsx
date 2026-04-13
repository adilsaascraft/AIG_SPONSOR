"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import StaticRegistrationForm from "@/components/forms/StaticRegistrationForm";
import DynamicRegistrationForm from "@/components/forms/DynamicRegistrationForm";

import {
  EventRegistrationFormSchema,
  EventRegistrationFormValues,
} from "@/validations/registrationSchema";

import { buildDynamicSchema } from "@/validations/dynamicRegistrationSchema";

import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Props {
  eventId: string;
  mode?: "create" | "edit";
  defaultValues?: Partial<EventRegistrationFormValues> & { _id?: string };
  onSuccess?: () => void;
  disableEmail?: boolean;
}

export default function AddEventRegistrationForm({
  eventId,
  mode = "create",
  defaultValues,
  onSuccess,
  disableEmail = false,
}: Props) {

  /* ========================================================= */
  /* 🔹 DYNAMIC FORM */
  /* ========================================================= */

  const [dynamicFields, setDynamicFields] = useState<any[]>([]);
  const [dynamicLoading, setDynamicLoading] = useState(false);

  useEffect(() => {
    if (!eventId) return;

    const loadDynamicForm = async () => {
      try {
        setDynamicLoading(true);
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/dynamic-form`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const json = await res.json();

        if (res.ok && json?.success) {
          setDynamicFields(json.data?.fields || []);
        } else {
          setDynamicFields([]);
        }
      } catch (err) {
        console.error("Dynamic form load error:", err);
        setDynamicFields([]);
      } finally {
        setDynamicLoading(false);
      }
    };

    loadDynamicForm();
  }, [eventId]);

  const DynamicSchema = useMemo(
    () => buildDynamicSchema(dynamicFields),
    [dynamicFields]
  );

  /* ========================================================= */
  /* 🔹 MERGED RESOLVER (NO SLAB NOW) */
  /* ========================================================= */

  const resolver = useMemo(() => {
    return zodResolver(
      EventRegistrationFormSchema.merge(DynamicSchema)
    );
  }, [DynamicSchema]);

  /* ========================================================= */
  /* 🔹 FORM INIT */
  /* ========================================================= */

  const form = useForm<EventRegistrationFormValues>({
    resolver,
    defaultValues: {
      userId: defaultValues?.userId || "",
      prefix: "",
      name: "",
      gender: "",
      email: "",
      mobile: "",
      affiliation: "",
      designation: "",
      department: "",
      mciRegistered: "no",
      mciNumber: "",
      mciState: "",
      mealPreference: "",
      address: "",
      country: "",
      state: "",
      city: "",
      pincode: "",

      dynamic: {},

      ...(defaultValues || {}),
    },
  });

  /* ========================================================= */
  /* 🔹 MEAL PREFERENCES */
  /* ========================================================= */

  const [mealList, setMealList] = useState<any[]>([]);
  const [mealLoading, setMealLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadMealPreferences = async () => {
      try {
        setMealLoading(true);
        const token = localStorage.getItem("token");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${eventId}/meal-preferences/active`,
          {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          }
        );

        const json = await res.json();
        if (res.ok && json?.success) {
          setMealList(json.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setMealLoading(false);
      }
    };

    loadMealPreferences();
  }, [eventId]);

  /* ========================================================= */
  /* 🔹 PREFILL */
  /* ========================================================= */

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        ...defaultValues,
        dynamic: defaultValues.dynamic || {},
      });
    }
  }, [defaultValues, form]);

  /* ========================================================= */
  /* 🔹 SUBMIT (NO SLAB DATA) */
  /* ========================================================= */

  const onSubmit = async (values: any) => {
    if (submitting) return;
    setSubmitting(true);

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();

      /* ---------- STATIC ---------- */
      Object.entries(values).forEach(([key, value]) => {
        if (key === "dynamic") return;
        if (value !== undefined && value !== null) {
          formData.append(key, value as string);
        }
      });

      /* ---------- DYNAMIC ---------- */
      const dynamicFormAnswers: any[] = [];

      Object.entries(values.dynamic || {}).forEach(([id, value]) => {
        if (value instanceof File) {
          formData.append(`file_dyn_${id}`, value);
          dynamicFormAnswers.push({ id, value: null });
        } else if (Array.isArray(value)) {
          dynamicFormAnswers.push({ id, value });
        } else if (typeof value === "string") {
          dynamicFormAnswers.push({ id, value });
        }
      });

      formData.append(
        "dynamicFormAnswers",
        JSON.stringify(dynamicFormAnswers)
      );

      const url =
        `${process.env.NEXT_PUBLIC_API_URL}/api/sponsor/event/${eventId}/register`;

      const res = await fetch(url, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      const result = await res.json();

      if (!res.ok || !result?.success) {
        toast.error(result?.message || "Registration failed");
        return;
      }

      toast.success("Registration successful");
      form.reset();
      onSuccess?.();

    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ========================================================= */
  /* 🔹 UI (UNCHANGED) */
  /* ========================================================= */

  return (
    <div className="bg-card border rounded-2xl shadow-sm p-6">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div className="space-y-4">
            <StaticRegistrationForm
              form={form}
              mealList={mealList}
              mealLoading={mealLoading}
              mode={mode}
              disableEmail={disableEmail}
            />
          </div>

          {!dynamicLoading && dynamicFields.length > 0 && (
            <div className="border rounded-xl p-4 bg-muted/30">
              <DynamicRegistrationForm form={form} fields={dynamicFields} />
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={submitting}
              className="bg-sky-800 hover:bg-sky-900 px-6 py-2 rounded-lg"
            >
              {submitting
                ? mode === "edit"
                  ? "Updating..."
                  : "Registering..."
                : mode === "edit"
                  ? "Update Registration"
                  : "Confirm Registration"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}