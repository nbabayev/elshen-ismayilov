// components/PhoneInputField.tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import "react-phone-number-input/style.css";
import {
  getExampleNumber,
  parsePhoneNumberFromString,
} from "libphonenumber-js";
import metadata from "libphonenumber-js/metadata.min.json";
import type { CountryCode, E164Number, Examples } from "libphonenumber-js";
import type { ClipboardEvent } from "react";

const PhoneInput = dynamic(() => import("react-phone-number-input"), {
  ssr: false,
});

type PhoneInputFieldProps = {
  value?: string;
  onChange: (value: E164Number | undefined) => void;
  error?: string;
};

export default function PhoneInputField({
  value,
  onChange,
  error,
}: PhoneInputFieldProps) {
  const [country, setCountry] = useState<CountryCode>("AZ");

  const maxLen = useMemo(() => {
    const example = getExampleNumber(country, metadata as unknown as Examples);
    return example ? example.nationalNumber.length : 15;
  }, [country]);

  void maxLen;

  return (
    <div className="flex flex-col">
      <PhoneInput
        className="w-full rounded border border-[#878787] px-3 py-2 font-roboto-slab text-sm text-[#878787] focus:outline-none"
        placeholder="Telefon nömrəsini yazın"
        defaultCountry="AZ"
        value={value}
        onCountryChange={(next) => {
          if (next) setCountry(next);
        }}
        onChange={onChange}
        withCountryCallingCode
        countryCallingCodeEditable={false}
        international
        onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
          const pasted = event.clipboardData?.getData("text") || "";
          const digits = pasted.replace(/\D/g, "");
          if (!digits) return;
          event.preventDefault();
          const parsed =
            parsePhoneNumberFromString(digits, country) ||
            parsePhoneNumberFromString("+" + digits);
          if (parsed) {
            onChange(parsed.number);
          } else if (country === "AZ") {
            onChange(("+994" + digits.replace(/^0+/, "")) as E164Number);
          }
        }}
      />

      {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
    </div>
  );
}