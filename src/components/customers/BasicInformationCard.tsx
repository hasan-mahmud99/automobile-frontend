import { Calendar, IdCard, Mail, Phone, User } from "lucide-react";
import { customerGroups, customerTypes, type CustomerGroup, type CustomerType } from "@/data/customers";

interface BasicInformationCardProps {
  name: string;
  onNameChange: (value: string) => void;
  type: CustomerType;
  onTypeChange: (value: CustomerType) => void;
  customerId: string;
  group: CustomerGroup;
  onGroupChange: (value: CustomerGroup) => void;
  phone: string;
  onPhoneChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  nid: string;
  onNidChange: (value: string) => void;
  dateOfBirth: string;
  onDateOfBirthChange: (value: string) => void;
  nameError?: string;
  phoneError?: string;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const iconInputClassName = `${inputClassName} pl-10`;
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function BasicInformationCard({
  name,
  onNameChange,
  type,
  onTypeChange,
  customerId,
  group,
  onGroupChange,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  nid,
  onNidChange,
  dateOfBirth,
  onDateOfBirthChange,
  nameError,
  phoneError,
}: BasicInformationCardProps) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <User className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Basic Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="customer-name" className={labelClassName}>
            Customer Name <span className="text-red-500">*</span>
          </label>
          <input
            id="customer-name"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="e.g. Green Valley Motors"
            className={inputClassName}
          />
          {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
        </div>

        <div>
          <label htmlFor="customer-type" className={labelClassName}>
            Customer Type <span className="text-red-500">*</span>
          </label>
          <select
            id="customer-type"
            value={type}
            onChange={(event) => onTypeChange(event.target.value as CustomerType)}
            className={inputClassName}
          >
            {customerTypes.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="customer-id-auto" className={labelClassName}>
            Customer ID (Auto-Generated)
          </label>
          <input
            id="customer-id-auto"
            type="text"
            value={customerId}
            readOnly
            disabled
            className={`${inputClassName} cursor-not-allowed bg-slate-50 text-slate-500`}
          />
        </div>

        <div>
          <label htmlFor="customer-group" className={labelClassName}>
            Customer Group
          </label>
          <select
            id="customer-group"
            value={group}
            onChange={(event) => onGroupChange(event.target.value as CustomerGroup)}
            className={inputClassName}
          >
            {customerGroups.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="customer-phone" className={labelClassName}>
            Phone <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="customer-phone"
              type="tel"
              value={phone}
              onChange={(event) => onPhoneChange(event.target.value)}
              placeholder="01XXX-XXXXXX"
              className={iconInputClassName}
            />
          </div>
          {phoneError && <p className="mt-1 text-xs text-red-600">{phoneError}</p>}
        </div>

        <div>
          <label htmlFor="customer-email" className={labelClassName}>
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="customer-email"
              type="email"
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="name@example.com"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="customer-nid" className={labelClassName}>
            NID / Trade License (Optional)
          </label>
          <div className="relative">
            <IdCard
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="customer-nid"
              type="text"
              value={nid}
              onChange={(event) => onNidChange(event.target.value)}
              placeholder="1234567890123"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="customer-dob" className={labelClassName}>
            Date of Birth (Optional)
          </label>
          <div className="relative">
            <input
              id="customer-dob"
              type="date"
              value={dateOfBirth}
              onChange={(event) => onDateOfBirthChange(event.target.value)}
              className={`${inputClassName} pr-10`}
            />
            <Calendar
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
