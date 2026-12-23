import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { usePlatformStore } from '../store/platformStore';

interface FormErrors {
  fullName?: string;
  company?: string;
  email?: string;
  country?: string;
  requirements?: string;
}

export const EnterpriseContactForm: React.FC = () => {
  const submitInquiry = usePlatformStore((s) => s.submitInquiry);

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [companySize, setCompanySize] = useState('11–50 engineers');
  const [country, setCountry] = useState('India');
  const [requirements, setRequirements] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (company.trim().length < 2) next.company = 'Please enter your company or institution name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid work email address.';
    }
    if (country.trim().length < 2) next.country = 'Please specify your country.';
    if (requirements.trim().length < 10) {
      next.requirements = 'Briefly describe your engineering or deployment requirements (10+ characters).';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const record = submitInquiry({
      fullName: fullName.trim(),
      company: company.trim(),
      email: email.trim(),
      companySize,
      country: country.trim(),
      requirements: requirements.trim(),
    });
    setSubmittedRef(record.id);
    setFullName('');
    setCompany('');
    setEmail('');
    setRequirements('');
  };

  if (submittedRef) {
    return (
      <div className="k-panel k-border rounded-lg border p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--k-primary)]" />
        <h3 className="font-display k-text mt-4 text-xl font-semibold">
          Enterprise inquiry saved
        </h3>
        <p className="k-text-muted mx-auto mt-2 max-w-md text-sm leading-relaxed">
          Your request has been logged locally under reference{' '}
          <span className="font-mono-num k-text font-medium">{submittedRef}</span>. Backend email dispatch connects once the FastAPI service is deployed.
        </p>
        <button
          onClick={() => setSubmittedRef(null)}
          className="k-border k-hover k-text mt-6 rounded border px-4 py-2 text-xs font-semibold"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="k-panel k-border space-y-4 rounded-lg border p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="k-text text-xs font-medium">Full Name</span>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Ananya Sharma"
            className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
          />
          {errors.fullName && (
            <span className="text-[11px] text-[var(--k-danger)]">{errors.fullName}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="k-text text-xs font-medium">Company</span>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Apex Precision Systems"
            className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
          />
          {errors.company && (
            <span className="text-[11px] text-[var(--k-danger)]">{errors.company}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="k-text text-xs font-medium">Work Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
          />
          {errors.email && (
            <span className="text-[11px] text-[var(--k-danger)]">{errors.email}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="k-text text-xs font-medium">Company Size</span>
          <select
            value={companySize}
            onChange={(e) => setCompanySize(e.target.value)}
            className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
          >
            <option>1–10 engineers</option>
            <option>11–50 engineers</option>
            <option>51–250 engineers</option>
            <option>250+ engineers</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="k-text text-xs font-medium">Country</span>
          <input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="India"
            className="k-panel-alt k-border k-text h-10 rounded border px-3 text-sm"
          />
          {errors.country && (
            <span className="text-[11px] text-[var(--k-danger)]">{errors.country}</span>
          )}
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="k-text text-xs font-medium">Requirements</span>
          <textarea
            rows={4}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Tell us about your team size, CAD file formats (STEP, IGES, STL), deployment preferences, or onboarding needs..."
            className="k-panel-alt k-border k-text rounded border p-3 text-sm"
          />
          {errors.requirements && (
            <span className="text-[11px] text-[var(--k-danger)]">{errors.requirements}</span>
          )}
        </label>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 pt-2 sm:flex-row sm:items-center">
        <p className="k-text-faint text-[11px]">
          Inquiries are stored locally in preview mode until the backend API is connected.
        </p>
        <button
          type="submit"
          className="k-primary-btn flex items-center gap-2 rounded px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors"
        >
          <Send className="h-4 w-4" />
          Submit Request
        </button>
      </div>
    </form>
  );
};
