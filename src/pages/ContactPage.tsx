import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  InternationalPhoneInput,
  type InternationalPhoneValue,
} from "@/components/ui/InternationalPhoneInput";
import { Textarea } from "@/components/ui/textarea";
import { isFirebaseConfigured } from "@/lib/firebase";
import { submitContactSubmission } from "@/lib/firestore";
import {
  DEFAULT_COUNTRY_ISO2,
  getCountryByIso2,
} from "@/lib/phoneCountries";
import { usePageMeta } from "@/lib/usePageMeta";
import {
  MESSAGE_MAX_LENGTH,
  validateEmail,
  validateFullName,
  validateMessage,
  validatePhoneForCountry,
} from "@/lib/validation";

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export function ContactPage() {
  usePageMeta(
    "Contact Us | KENZ Global Partners",
    "Get in touch with KENZ Global Partners to discuss hiring, remote workforce solutions, and business expansion.",
  );

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");
  const [phoneCountryIso2, setPhoneCountryIso2] = useState(
    DEFAULT_COUNTRY_ISO2,
  );
  const [message, setMessage] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handlePhoneChange = (next: InternationalPhoneValue) => {
    setPhoneRaw(next.raw);
    setPhoneCountryIso2(next.country.iso2);

    if (errors.phone) {
      setErrors((prev) => ({
        ...prev,
        phone: next.valid ? undefined : next.error,
      }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitSuccess(false);
    setSubmitError(null);

    const nameCheck = validateFullName(name);
    const emailCheck = validateEmail(email);
    const phoneCheck = validatePhoneForCountry(
      phoneRaw,
      getCountryByIso2(phoneCountryIso2),
    );
    const messageCheck = validateMessage(message);
    const nextErrors: FormErrors = {};

    if (!nameCheck.valid) {
      nextErrors.name = nameCheck.error;
    }
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.error;
    }
    if (!phoneCheck.valid) {
      nextErrors.phone = phoneCheck.error;
    }
    if (!messageCheck.valid) {
      nextErrors.message = messageCheck.error;
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      await submitContactSubmission({
        name: nameCheck.normalized,
        company,
        email: emailCheck.normalized,
        phone: phoneCheck.normalized,
        message: messageCheck.normalized,
      });

      setSubmitSuccess(true);
      setName("");
      setCompany("");
      setEmail("");
      setPhoneRaw("");
      setPhoneCountryIso2(DEFAULT_COUNTRY_ISO2);
      setMessage("");
      setErrors({});
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";

      if (code === "permission-denied") {
        setSubmitError(
          "Your Firestore Security Rules rejected this submission. Ensure the updated firestore.rules are published.",
        );
      } else if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError(
          "Unable to send your message right now. Please try again shortly.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-[#08172E] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
            KENZ Global Partners
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Contact us
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Tell us about your hiring needs, remote team goals, or plans to
            enter new markets.
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-[680px] px-5 sm:px-8">
          <Card className="border-slate-200/90 bg-white shadow-card">
            <CardHeader>
              <CardTitle className="font-display text-2xl text-[#0B1D3A]">
                Send us a message
              </CardTitle>
              <CardDescription>
                Fill in your details below and our team will follow up with you.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {submitSuccess && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">Message sent successfully</p>
                    <p className="mt-0.5 text-emerald-800">
                      Thank you for contacting KENZ Global Partners. We have
                      received your inquiry.
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  <div>
                    <p className="font-semibold">Submission failed</p>
                    <p className="mt-0.5 text-red-800">{submitError}</p>
                  </div>
                </div>
              )}

              {!isFirebaseConfigured && !submitError && (
                <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                  Firebase environment variables (<code>VITE_FIREBASE_*</code>)
                  are not configured for this deployment. Add them in{" "}
                  <strong>Vercel → Settings → Environment Variables</strong> (or{" "}
                  <code>.env</code> locally) to save submissions to Cloud
                  Firestore.
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <Input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    placeholder="Your full name (e.g., Ahmed Mohamed)"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "contact-name-error" : undefined
                    }
                    disabled={submitting}
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="text-xs font-medium text-red-600"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-company"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Company{" "}
                    <span className="text-xs font-normal text-slate-500">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    id="contact-company"
                    name="company"
                    type="text"
                    placeholder="Your company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Email <span className="text-red-600">*</span>
                  </label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "contact-email-error" : undefined
                    }
                    disabled={submitting}
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="text-xs font-medium text-red-600"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-phone"
                    className="block text-sm font-medium text-slate-800"
                  >
                    Phone Number <span className="text-red-600">*</span>
                  </label>
                  <InternationalPhoneInput
                    id="contact-phone"
                    value={phoneRaw}
                    countryIso2={phoneCountryIso2}
                    disabled={submitting}
                    error={errors.phone}
                    onChange={handlePhoneChange}
                  />
                  {errors.phone && (
                    <p
                      id="contact-phone-error"
                      className="text-xs font-medium text-red-600"
                    >
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Message{" "}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    {message.length > 4000 && (
                      <span className="text-xs text-slate-500">
                        {message.length}/{MESSAGE_MAX_LENGTH}
                      </span>
                    )}
                  </div>
                  <Textarea
                    id="contact-message"
                    name="message"
                    maxLength={MESSAGE_MAX_LENGTH}
                    placeholder="How can KENZ Global Partners help your business?"
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "contact-message-error" : undefined
                    }
                    disabled={submitting}
                  />
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="text-xs font-medium text-red-600"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send message</span>
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
