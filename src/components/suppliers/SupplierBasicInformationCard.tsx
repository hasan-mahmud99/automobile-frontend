import { FileText, Globe, Mail, Phone } from "lucide-react";
import { supplierCategories, supplierCountries, type SupplierCategory } from "@/data/suppliers";

interface SupplierBasicInformationCardProps {
  name: string;
  onNameChange: (value: string) => void;
  category: SupplierCategory;
  onCategoryChange: (value: SupplierCategory) => void;
  contactPerson: string;
  onContactPersonChange: (value: string) => void;
  code: string;
  phone: string;
  onPhoneChange: (value: string) => void;
  email: string;
  onEmailChange: (value: string) => void;
  countryName: string;
  onCountryChange: (value: string) => void;
  website: string;
  onWebsiteChange: (value: string) => void;
  nameError?: string;
  contactPersonError?: string;
  phoneError?: string;
}

const inputClassName =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100";
const iconInputClassName = `${inputClassName} pl-10`;
const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-800";

export default function SupplierBasicInformationCard({
  name,
  onNameChange,
  category,
  onCategoryChange,
  contactPerson,
  onContactPersonChange,
  code,
  phone,
  onPhoneChange,
  email,
  onEmailChange,
  countryName,
  onCountryChange,
  website,
  onWebsiteChange,
  nameError,
  contactPersonError,
  phoneError,
}: SupplierBasicInformationCardProps) {
  const selectedCountry = supplierCountries.find((option) => option.name === countryName) ?? supplierCountries[0];

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2.5">
        <FileText className="h-5 w-5 text-slate-700" strokeWidth={2} />
        <h2 className="text-base font-bold text-slate-900">Basic Information</h2>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="supplier-name" className={labelClassName}>
            Supplier Name <span className="text-red-500">*</span>
          </label>
          <input
            id="supplier-name"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="e.g. Denso Parts Ltd."
            className={inputClassName}
          />
          {nameError && <p className="mt-1 text-xs text-red-600">{nameError}</p>}
        </div>

        <div>
          <label htmlFor="supplier-category" className={labelClassName}>
            Supplier Category <span className="text-red-500">*</span>
          </label>
          <select
            id="supplier-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value as SupplierCategory)}
            className={inputClassName}
          >
            {supplierCategories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="supplier-contact-person" className={labelClassName}>
            Contact Person <span className="text-red-500">*</span>
          </label>
          <input
            id="supplier-contact-person"
            type="text"
            value={contactPerson}
            onChange={(event) => onContactPersonChange(event.target.value)}
            placeholder="e.g. Mr. Rahman"
            className={inputClassName}
          />
          {contactPersonError && <p className="mt-1 text-xs text-red-600">{contactPersonError}</p>}
        </div>

        <div>
          <label htmlFor="supplier-code-auto" className={labelClassName}>
            Supplier Code (Auto)
          </label>
          <input
            id="supplier-code-auto"
            type="text"
            value={code}
            readOnly
            disabled
            className={`${inputClassName} cursor-not-allowed bg-slate-50 text-slate-500`}
          />
        </div>

        <div>
          <label htmlFor="supplier-phone" className={labelClassName}>
            Phone <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="supplier-phone"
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
          <label htmlFor="supplier-email" className={labelClassName}>
            Email
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="supplier-email"
              type="email"
              value={email}
              onChange={(event) => onEmailChange(event.target.value)}
              placeholder="name@example.com"
              className={iconInputClassName}
            />
          </div>
        </div>

        <div>
          <label htmlFor="supplier-country" className={labelClassName}>
            Country <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base leading-none">
              {selectedCountry.flag}
            </span>
            <select
              id="supplier-country"
              value={countryName}
              onChange={(event) => onCountryChange(event.target.value)}
              className={iconInputClassName}
            >
              {supplierCountries.map((option) => (
                <option key={option.name} value={option.name}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="supplier-website" className={labelClassName}>
            Website (Optional)
          </label>
          <div className="relative">
            <Globe
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              id="supplier-website"
              type="url"
              value={website}
              onChange={(event) => onWebsiteChange(event.target.value)}
              placeholder="https://example.com"
              className={iconInputClassName}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
