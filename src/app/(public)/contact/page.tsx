"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Breadcrumb from "@/app/components/molecules/BreadCrumb/Breadcrumb";
import { usePathname } from "next/navigation";
import PhoneInputField from "@/app/components/molecules/PhoneInputField/PhoneInputFiel";
import ContactSuccessModal from "@/app/components/molecules/ContactSuccessModal/ContactSuccessModal";
import { useCreateContact } from "@/app/hooks/useContacts";
import { contactSchema } from "@/schema";
import { z } from "zod";

type ContactFormValues = z.infer<typeof contactSchema>;

function getErrorMessage(err: unknown): string {
  if (
    err &&
    typeof err === "object" &&
    "response" in err &&
    err.response &&
    typeof err.response === "object" &&
    "data" in err.response &&
    err.response.data &&
    typeof err.response.data === "object" &&
    "message" in err.response.data &&
    typeof err.response.data.message === "string"
  ) {
    return err.response.data.message;
  }
  return "Xəta baş verdi";
}

const inputClassName =
  "w-full rounded-[4px] border border-[#878787] h-12 bg-transparent outline-none pl-4 text-sm text-[#878787] font-roboto-slab placeholder:text-[#878787]";

const ContactPage = () => {
  const pathname = usePathname();
  const [error, setError] = useState<string | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const createContact = useCreateContact();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      lastname: "",
      email: "",
      phone: "",
      message: "",
    },
  });
  const phone = watch("phone");

  useEffect(() => {
    register("phone");
  }, [register]);

  const onSubmit = async (data: ContactFormValues) => {
    setError(null);

    try {
      const res = await createContact.mutateAsync({
        name: data.name,
        lastName: data.lastname,
        email: data.email,
        phone: data.phone,
        message: data.message,
      });

      if (res?.success) {
        reset();
        setValue("phone", "");
        setSuccessOpen(true);
      } else {
        setError(res?.message || "Mesaj göndərilmədi");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <Breadcrumb title={pathname} />

      <div className="mt-22 text-center font-[lexend] text-[40px] font-medium text-[#003A3C]">
        Bizimlə əlaqə
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="m-auto mt-7 w-full md:w-145">
          <div className="m-auto mb-8 w-full md:w-95">
            <input
              type="text"
              placeholder="Ad"
              className={inputClassName}
              {...register("name")}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
            )}
          </div>
          <div className="m-auto mb-8 w-full md:w-95">
            <input
              type="text"
              placeholder="Soyad"
              className={inputClassName}
              {...register("lastname")}
            />
            {errors.lastname && (
              <p className="mt-1 text-xs text-red-500">
                {errors.lastname.message}
              </p>
            )}
          </div>
          <div className="m-auto mb-8 w-full md:w-95">
            <input
              type="text"
              inputMode="email"
              autoComplete="email"
              placeholder="E-poçt"
              className={inputClassName}
              {...register("email")}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>
          <div className="m-auto mb-8 w-full md:w-95">
            <PhoneInputField
              value={phone}
              onChange={(val) =>
                setValue("phone", val || "", { shouldValidate: true })
              }
              error={errors.phone?.message}
            />
          </div>
          <textarea
            placeholder="Məktubunuz"
            className="h-50 w-full rounded-[4px] border border-[#878787] bg-transparent p-2 font-roboto-slab text-sm text-[#878787] outline-none placeholder:text-[#878787]"
            {...register("message")}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-red-500">
              {errors.message.message}
            </p>
          )}

          {error && (
            <p className="mt-4 text-center text-sm text-red-500">{error}</p>
          )}

          <div className="text-center">
            <button
              className="mt-12 w-25 cursor-pointer rounded-sm bg-[#C88445] p-3 font-roboto-slab text-sm text-white transition-colors hover:bg-[#AD6E33] disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={createContact.isPending}
            >
              {createContact.isPending ? "Göndərilir..." : "Göndər"}
            </button>
          </div>
        </div>
      </form>

      <ContactSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
      />
    </div>
  );
};

export default ContactPage;
