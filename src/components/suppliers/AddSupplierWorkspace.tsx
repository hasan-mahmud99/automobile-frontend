"use client";

import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import AddressInformationCard from "@/components/common/AddressInformationCard";
import FormActionsBar from "@/components/common/FormActionsBar";
import StatusOptionsCard, { type StatusOption } from "@/components/common/StatusOptionsCard";
import AddSupplierPageHeader from "@/components/suppliers/AddSupplierPageHeader";
import SupplierAdditionalInformationCard from "@/components/suppliers/SupplierAdditionalInformationCard";
import SupplierBasicInformationCard from "@/components/suppliers/SupplierBasicInformationCard";
import ContactSummaryCard from "@/components/suppliers/ContactSummaryCard";
import SupplierLogoCard from "@/components/suppliers/SupplierLogoCard";
import {
  getNextSupplierCode,
  supplierCountries,
  type SupplierCategory,
  type SupplierStatus,
} from "@/data/suppliers";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const statusOptions: StatusOption<SupplierStatus>[] = [
  { value: "Active", badgeLabel: "Can supply products", badgeClassName: "bg-emerald-100 text-emerald-700" },
  { value: "Inactive", badgeLabel: "Cannot place purchase order", badgeClassName: "bg-rose-100 text-rose-600" },
  { value: "Blocked", badgeLabel: "Restricted from system", badgeClassName: "bg-amber-100 text-amber-700" },
];

export default function AddSupplierWorkspace() {
  const router = useRouter();
  const code = getNextSupplierCode();

  const [name, setName] = useState("RFL Auto Parts");
  const [category, setCategory] = useState<SupplierCategory>("Brake & Clutch");
  const [contactPerson, setContactPerson] = useState("Mr. Alam");
  const [phone, setPhone] = useState("01711-223344");
  const [email, setEmail] = useState("alam@rflparts.com");
  const [countryName, setCountryName] = useState(supplierCountries[0].name);
  const [website, setWebsite] = useState("https://www.rflparts.com");
  const [billingAddress, setBillingAddress] = useState("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
  const [shippingAddress, setShippingAddress] = useState("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
  const [taxVatNumber, setTaxVatNumber] = useState("BIN-123456789");
  const [creditLimit, setCreditLimit] = useState("100000");
  const [paymentTerms, setPaymentTerms] = useState("30 Days");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<SupplierStatus>("Active");
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; contactPerson?: string; phone?: string; billingAddress?: string }>({});
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const selectedCountry = supplierCountries.find((option) => option.name === countryName) ?? supplierCountries[0];
  const monogram = name.trim().slice(0, 4).toUpperCase() || "LOGO";

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitted) return;

    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Supplier name is required.";
    if (!contactPerson.trim()) nextErrors.contactPerson = "Contact person is required.";
    if (!phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!billingAddress.trim()) nextErrors.billingAddress = "Billing address is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);
    setActionMessage({ type: "success", text: `Supplier ${code} ("${name.trim()}") was created successfully.` });

    window.setTimeout(() => router.push("/suppliers"), 1500);
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <AddSupplierPageHeader />

      {actionMessage && (
        <div
          role={actionMessage.type === "error" ? "alert" : "status"}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium ${
            actionMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {actionMessage.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2.25} />
          )}
          {actionMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
          <SupplierBasicInformationCard
            name={name}
            onNameChange={setName}
            category={category}
            onCategoryChange={setCategory}
            contactPerson={contactPerson}
            onContactPersonChange={setContactPerson}
            code={code}
            phone={phone}
            onPhoneChange={setPhone}
            email={email}
            onEmailChange={setEmail}
            countryName={countryName}
            onCountryChange={setCountryName}
            website={website}
            onWebsiteChange={setWebsite}
            nameError={errors.name}
            contactPersonError={errors.contactPerson}
            phoneError={errors.phone}
          />

          <AddressInformationCard
            billingAddress={billingAddress}
            onBillingAddressChange={setBillingAddress}
            shippingAddress={shippingAddress}
            onShippingAddressChange={setShippingAddress}
            billingAddressError={errors.billingAddress}
          />

          <SupplierAdditionalInformationCard
            taxVatNumber={taxVatNumber}
            onTaxVatNumberChange={setTaxVatNumber}
            creditLimit={creditLimit}
            onCreditLimitChange={setCreditLimit}
            paymentTerms={paymentTerms}
            onPaymentTermsChange={setPaymentTerms}
            notes={notes}
            onNotesChange={setNotes}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <SupplierLogoCard monogram={monogram} logoDataUrl={logoDataUrl} onLogoChange={setLogoDataUrl} />
          <ContactSummaryCard
            phone={phone}
            email={email}
            website={website}
            billingAddress={billingAddress}
            country={selectedCountry}
          />
          <StatusOptionsCard
            title="Status"
            fieldLabel="Supplier Status"
            options={statusOptions}
            selected={status}
            onChange={setStatus}
          />
        </div>
      </div>

      <FormActionsBar cancelHref="/suppliers" submitLabel="Save Supplier" submitIcon={Save} />
    </form>
  );
}
