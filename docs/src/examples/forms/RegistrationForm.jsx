import { useState } from "react";
import { z } from "zod";
import { Card } from "narasphere-ui";
import {
  Form,
  FormCheckbox,
  FormCurrencyInput,
  FormDatePicker,
  FormInput,
  FormMultiSelect,
  FormPasswordInput,
  FormPhoneInput,
  FormRadioGroup,
  FormReset,
  FormSearchSelect,
  FormSubmit,
  FormTextarea,
} from "narasphere-ui/form";

const cities = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Yogyakarta",
  "Medan",
  "Denpasar",
  "Makassar",
].map((c) => ({ value: c, label: c }));
const skills = [
  "React",
  "Vue",
  "Node.js",
  "Go",
  "Python",
  "UI/UX",
  "DevOps",
].map((s) => ({ value: s, label: s }));
const workTypes = [
  { value: "onsite", label: "On-site" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
];

const schema = z.object({
  fullName: z.string().min(3, "Full name is required"),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
  phone: z.string().regex(/^\+\d{9,15}$/, "Enter a valid phone number"),
  birthDate: z.date({ error: "Birth date is required" }),
  city: z.string({ error: "Select your city" }),
  workType: z.enum(["onsite", "remote", "hybrid"], {
    error: "Choose a work type",
  }),
  skills: z.array(z.string()).min(1, "Pick at least one skill"),
  salary: z
    .number({ error: "Expected salary is required" })
    .min(1000000, "Minimum Rp 1,000,000"),
  about: z.string().max(300).optional(),
  terms: z.literal(true, { error: "You must accept the terms" }),
});

const defaultValues = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  birthDate: null,
  city: null,
  workType: null,
  skills: [],
  salary: null,
  about: "",
  terms: false,
};

export default function RegistrationForm() {
  const [result, setResult] = useState(null);

  async function onSubmit(data) {
    await new Promise((r) => setTimeout(r, 600)); // simulate an API call
    setResult(data);
  }

  return (
    <Form
      schema={schema}
      defaultValues={defaultValues}
      onSubmit={onSubmit}
      className="w-full max-w-2xl"
    >
      <Card
        title="Job application"
        description="Every field below is validated with a single Zod schema."
        footer={
          <>
            <FormReset onClick={() => setResult(null)} />
            <FormSubmit loadingText="Submitting…">
              Submit application
            </FormSubmit>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput name="fullName" label="Full name" required />
          <FormInput name="email" label="Email" type="email" required />
          <FormPasswordInput name="password" label="Password" required />
          <FormPhoneInput name="phone" label="Phone" required />
          <FormDatePicker
            name="birthDate"
            label="Birth date"
            required
            max={new Date()}
          />
          <FormSearchSelect
            name="city"
            label="City"
            required
            options={cities}
          />
          <FormMultiSelect
            name="skills"
            label="Skills"
            required
            options={skills}
          />
          <FormCurrencyInput name="salary" label="Expected salary" required />
        </div>
        <FormRadioGroup
          name="workType"
          label="Work type"
          required
          orientation="horizontal"
          options={workTypes}
        />
        <FormTextarea
          name="about"
          label="About you"
          maxLength={300}
          showCount
          autoResize
        />
        <FormCheckbox
          name="terms"
          label="I agree to the terms and privacy policy"
        />

        {result && (
          <pre className="m-0 max-h-64 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </Card>
    </Form>
  );
}
