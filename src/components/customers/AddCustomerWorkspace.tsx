"use client";

import { AlertCircle, CheckCircle2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import AddressInformationCard from "@/components/common/AddressInformationCard";
import FormActionsBar from "@/components/common/FormActionsBar";
import StatusOptionsCard, { type StatusOption } from "@/components/common/StatusOptionsCard";
import TipsCard from "@/components/common/TipsCard";
import AddCustomerPageHeader from "@/components/customers/AddCustomerPageHeader";
import AdditionalInformationCard from "@/components/customers/AdditionalInformationCard";
import BasicInformationCard from "@/components/customers/BasicInformationCard";
import ProfilePhotoCard from "@/components/customers/ProfilePhotoCard";
import {
  addStoredCustomer,
  getNextCustomerId,
  loadStoredCustomers,
  type Customer,
  type CustomerGroup,
  type CustomerStatus,
  type CustomerType,
} from "@/data/customers";

interface ActionMessage {
  type: "success" | "error";
  text: string;
}

const accountStatusOptions: StatusOption<CustomerStatus>[] = [
  { value: "Active", badgeLabel: "Active Customer", badgeClassName: "bg-emerald-100 text-emerald-700" },
  { value: "Inactive", badgeLabel: "Cannot login or make purchase", badgeClassName: "bg-rose-100 text-rose-600" },
  { value: "Blocked", badgeLabel: "Temporarily restricted", badgeClassName: "bg-amber-100 text-amber-700" },
];

const quickInfoTips = [
  "Customer ID will be generated automatically.",
  "You can set credit limit and payment terms.",
  "Customer can be assigned to a group.",
  "All fields marked with * are required.",
];

export default function AddCustomerWorkspace() {
  const router = useRouter();
  const [customerId, setCustomerId] = useState("CUS-011");

  const [name, setName] = useState("");
  const [type, setType] = useState<CustomerType>("Regular Customer");
  const [group, setGroup] = useState<CustomerGroup>("Retailer");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [nid, setNid] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [creditLimit, setCreditLimit] = useState("50000");
  const [paymentTerms, setPaymentTerms] = useState("30 Days");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<CustomerStatus>("Active");
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; billingAddress?: string }>({});
  const [actionMessage, setActionMessage] = useState<ActionMessage | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const list = loadStoredCustomers();
    setCustomerId(getNextCustomerId(list));
  }, []);

  useEffect(() => {
    if (!actionMessage) return;
    const timer = window.setTimeout(() => setActionMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionMessage]);

  function handleFillDemo() {
    setName("Karim Bike Parts");
    setType("Regular Customer");
    setGroup("Retailer");
    setPhone("01823-456789");
    setEmail("karim@bike.com");
    setNid("1234567890123");
    setBillingAddress("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
    setShippingAddress("House 12, Road 4, Tejgaon\nDhaka-1208, Bangladesh");
    setCreditLimit("50000");
    setPaymentTerms("30 Days");
    setErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitted) return;

    const nextErrors: typeof errors = {};
    if (!name.trim()) nextErrors.name = "Customer name is required.";
    if (!phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!billingAddress.trim()) nextErrors.billingAddress = "Billing address is required.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitted(true);

    const generatedId = `cus-${Date.now()}`;
    const newCustomer: Customer = {
      id: generatedId,
      customerId,
      name: name.trim(),
      type,
      contactPerson: name.trim(),
      phone: phone.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/[^a-z0-9]/g, "")}@example.com`,
      group,
      location: billingAddress.split(",")[1]?.trim() || billingAddress.split("\n")[1]?.trim() || "Dhaka",
      totalPurchase: 0,
      lastPurchaseDateISO: new Date().toISOString().split("T")[0],
      lastPurchase: "Never",
      status,
      avatarInitial: name.trim().charAt(0).toUpperCase() || "C",
      avatarClassName: "bg-blue-100 text-blue-700",
      nid: nid.trim() || undefined,
      dateOfBirth: dateOfBirth || undefined,
      billingAddress: billingAddress.trim(),
      shippingAddress: shippingAddress.trim() || billingAddress.trim(),
      creditLimit: creditLimit ? Number(creditLimit) : 0,
      paymentTerms,
      notes: notes.trim() || undefined,
      photoDataUrl: photoDataUrl || undefined,
    };

    addStoredCustomer(newCustomer);

    setActionMessage({
      type: "success",
      text: `Customer ${customerId} ("${name.trim()}") was created successfully. Redirecting to customers list...`,
    });

    window.setTimeout(() => router.push(`/customers?created=${newCustomer.id}`), 1200);
  }

  function handleSaveAsDraft() {
    if (!name.trim()) {
      setErrors({ name: "Customer name is required to save draft." });
      return;
    }

    const generatedId = `cus-${Date.now()}`;
    const draftCustomer: Customer = {
      id: generatedId,
      customerId,
      name: name.trim(),
      type,
      contactPerson: name.trim(),
      phone: phone.trim() || "N/A",
      email: email.trim() || "draft@example.com",
      group,
      location: billingAddress.split(",")[1]?.trim() || "Dhaka",
      totalPurchase: 0,
      lastPurchaseDateISO: new Date().toISOString().split("T")[0],
      lastPurchase: "Never",
      status: "Inactive",
      avatarInitial: name.trim().charAt(0).toUpperCase() || "D",
      avatarClassName: "bg-slate-200 text-slate-600",
      nid: nid.trim() || undefined,
      dateOfBirth: dateOfBirth || undefined,
      billingAddress: billingAddress.trim() || "N/A",
      shippingAddress: shippingAddress.trim() || billingAddress.trim() || "N/A",
      creditLimit: creditLimit ? Number(creditLimit) : 0,
      paymentTerms,
      notes: (notes ? notes + " " : "") + "[Draft]",
      photoDataUrl: photoDataUrl || undefined,
    };

    addStoredCustomer(draftCustomer);

    setActionMessage({
      type: "success",
      text: `Customer "${name.trim()}" saved as draft (Inactive). Redirecting...`,
    });

    window.setTimeout(() => router.push(`/customers?created=${draftCustomer.id}`), 1200);
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <AddCustomerPageHeader />
        <button
          type="button"
          onClick={handleFillDemo}
          className="self-start sm:self-auto rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm transition"
        >
          Fill Demo Sample Data
        </button>
      </div>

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
          <BasicInformationCard
            name={name}
            onNameChange={setName}
            type={type}
            onTypeChange={setType}
            customerId={customerId}
            group={group}
            onGroupChange={setGroup}
            phone={phone}
            onPhoneChange={setPhone}
            email={email}
            onEmailChange={setEmail}
            nid={nid}
            onNidChange={setNid}
            dateOfBirth={dateOfBirth}
            onDateOfBirthChange={setDateOfBirth}
            nameError={errors.name}
            phoneError={errors.phone}
          />

          <AddressInformationCard
            billingAddress={billingAddress}
            onBillingAddressChange={setBillingAddress}
            shippingAddress={shippingAddress}
            onShippingAddressChange={setShippingAddress}
            billingAddressError={errors.billingAddress}
          />

          <AdditionalInformationCard
            creditLimit={creditLimit}
            onCreditLimitChange={setCreditLimit}
            paymentTerms={paymentTerms}
            onPaymentTermsChange={setPaymentTerms}
            notes={notes}
            onNotesChange={setNotes}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <ProfilePhotoCard photoDataUrl={photoDataUrl} onPhotoChange={setPhotoDataUrl} />
          <StatusOptionsCard
            title="Account Status"
            fieldLabel="Status"
            options={accountStatusOptions}
            selected={status}
            onChange={setStatus}
          />
          <TipsCard title="Quick Info" tips={quickInfoTips} />
        </div>
      </div>

      <FormActionsBar
        cancelHref="/customers"
        onSaveAsDraft={handleSaveAsDraft}
        submitLabel="Create Customer"
        submitIcon={Plus}
      />
    </form>
  );
}
