import {
  Calendar,
  CreditCard,
  FileText,
  Hash,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Users as UsersIcon,
} from "lucide-react";
import type { PatientDetail } from "@/services/placeholderData";
import { Field, SectionTitle, Vital } from "./_shared";

export function PatientProfilePanel({ patient }: { patient: PatientDetail }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <div className="flex flex-col gap-6">
        <PatientIdentityCard patient={patient} />
        <HealthInsuranceCard patient={patient} />
      </div>
      <div className="flex flex-col gap-6">
        <ContactInfoCard patient={patient} />
        <EmergencyContactCard patient={patient} />
      </div>
    </div>
  );
}

function PatientIdentityCard({ patient }: { patient: PatientDetail }) {
  const initials = patient.full_name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <div className="flex items-start gap-5 flex-wrap">
        <div className="w-24 h-24 rounded-full bg-navy-100 flex items-center justify-center text-navy-900 font-bold text-2xl shrink-0 overflow-hidden">
          {patient.avatar_url ? (
            <img src={patient.avatar_url} alt={patient.full_name} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="flex-1 min-w-[220px]">
          <h2 className="text-lg font-bold text-navy-900 mb-3">{patient.full_name}</h2>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Vital label="BMI" value={patient.vitals.bmi} />
            <Vital label="Weight" value={patient.vitals.weight} />
            <Vital label="Height" value={patient.vitals.height} />
            <Vital label="Blood pressure" value={patient.vitals.blood_pressure} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
        <Field icon={User} label="Full Legal Name:" value={patient.profile.full_legal_name} />
        <Field icon={Hash} label="National ID :" value={patient.profile.national_id} />
        <Field icon={Calendar} label="Date of Birth:" value={patient.profile.dob} />
        <Field icon={UsersIcon} label="Family disease" value={patient.profile.gender} />
        <Field icon={Hash} label="Medical Record Number" value={patient.profile.mrn} className="sm:col-span-2" />
      </div>
    </section>
  );
}

function ContactInfoCard({ patient }: { patient: PatientDetail }) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <SectionTitle icon={FileText} title="Contact information" />
      <div className="grid grid-cols-1 gap-3">
        <Field icon={Phone} label="Primary Phone" value={patient.contact.primary_phone} />
        <Field icon={Phone} label="Secondary Phone" value={patient.contact.secondary_phone} />
        <Field icon={Mail} label="Email:" value={patient.contact.email} />
        <Field icon={MapPin} label="Full Residential Address:" value={patient.contact.address} />
      </div>
    </section>
  );
}

function HealthInsuranceCard({ patient }: { patient: PatientDetail }) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <SectionTitle icon={FileText} title="Health Insurance" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field icon={ShieldCheck} label="Coverage Type" value={patient.insurance.coverage_type} />
        <Field icon={ShieldCheck} label="Class" value={patient.insurance.class} />
        <Field icon={CreditCard} label="Insurance Company" value={patient.insurance.company} />
        <Field icon={Hash} label="Policy Number" value={patient.insurance.policy_number} />
        <Field icon={Calendar} label="Expiry Date" value={patient.insurance.expiry_date} className="sm:col-span-2" />
      </div>
    </section>
  );
}

function EmergencyContactCard({ patient }: { patient: PatientDetail }) {
  return (
    <section className="bg-white rounded-2xl border border-border shadow-sm p-6">
      <SectionTitle icon={FileText} title="Emergency Contact" tone="danger" />
      <div className="grid grid-cols-1 gap-3">
        <Field icon={User} label="Name" value={patient.emergency_contact.name} />
        <Field icon={UsersIcon} label="Relationship:" value={patient.emergency_contact.relationship} />
        <Field icon={Phone} label="Phone number:" value={patient.emergency_contact.phone} />
      </div>
    </section>
  );
}