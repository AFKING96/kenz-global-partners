import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, EyeOff, FileCheck2, Loader2, Send, Shield } from "lucide-react";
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

const CONTACT_INPUT_CLASS =
  "border-[#0B1426]/18 bg-white text-[#0B1426] placeholder:text-[#0B1426]/40 focus-visible:border-[#C6A15B] focus-visible:ring-[#C6A15B]/30";

export function ContactPage() {
  usePageMeta(
    "Discuss a Search | KENZ Global Partners",
    "Confidential enquiries for football executive search.",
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
      {/* Navy Editorial Header */}
      <section className="relative overflow-hidden border-b border-[#C6A15B]/20 bg-[#070E1C] py-16 text-[#F5F2EA] sm:py-20">
        <div className="kenz-pitch-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative z-10 mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9BC80]">
            <span className="h-[1.5px] w-7 bg-[#C6A15B]" />
            <span>CONFIDENTIAL ENQUIRY</span>
          </div>

          <h1 className="mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Discuss a Search
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#F5F2EA]/78 sm:text-[17px]">
            Tell us about your requirements. Every enquiry is handled with
            discretion.
          </p>
        </div>
      </section>

      {/* Cream Surface & Form Container */}
      <section className="bg-[#F5F2EA] py-16 sm:py-20">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            {/* Discretion & Context Column */}
            <aside className="space-y-5 lg:col-span-5">
              <div className="rounded-md border border-[#C6A15B]/30 bg-[#0B1426] p-7 text-[#F5F2EA] shadow-executive">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9BC80]">
                  CLUBS &amp; EXECUTIVES
                </p>
                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight">
                  Handled directly and in confidence
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#F5F2EA]/75">
                  Whether initiating a retained football leadership mandate,
                  planning confidential succession, or introducing yourself to
                  our executive network, your details remain private.
                </p>

                <div className="mt-7 space-y-4 border-t border-[#C6A15B]/20 pt-6">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#101C35] text-[#C6A15B]">
                      <EyeOff className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F5F2EA]">
                        Strict confidentiality
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#F5F2EA]/68">
                        Information is reviewed directly and never shared with
                        third parties without consent.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#101C35] text-[#C6A15B]">
                      <FileCheck2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F5F2EA]">
                        Evidence-led brief review
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#F5F2EA]/68">
                        Initial discussions focus on club governance, mandate
                        scope and timeline alignment.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-[#101C35] text-[#C2FF47]">
                      <Shield className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-[#F5F2EA]">
                        Senior appointments only
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#F5F2EA]/68">
                        Sporting Directors, Technical Directors, Recruitment &amp;
                        Academy leadership.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Preserved Contact Form inside Elevated Editorial Card */}
            <div className="lg:col-span-7">
              <Card className="relative overflow-hidden rounded-md border border-[#0B1426]/14 bg-white shadow-executive">
                <span className="absolute inset-x-0 top-0 h-[3px] bg-[#C6A15B]" />

                <CardHeader className="border-b border-[#0B1426]/8 pb-5 pt-7">
                  <CardTitle className="font-display text-2xl text-[#0B1426]">
                    Confidential Enquiry
                  </CardTitle>
                  <CardDescription className="text-[#0B1426]/68">
                    Share your contact details below and we will respond directly.
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-6">
                  {submitSuccess && (
                    <div
                      role="status"
                      className="mb-6 flex items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                      <div>
                        <p className="font-semibold">
                          Message sent successfully
                        </p>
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
                      className="mb-6 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-900"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                      <div>
                        <p className="font-semibold">Submission failed</p>
                        <p className="mt-0.5 text-red-800">{submitError}</p>
                      </div>
                    </div>
                  )}

                  {!isFirebaseConfigured && !submitError && (
                    <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                      Firebase environment variables (<code>VITE_FIREBASE_*</code>)
                      are not configured for this deployment. Add them in{" "}
                      <strong>Vercel → Settings → Environment Variables</strong> (or{" "}
                      <code>.env</code> locally) to save submissions to Cloud
                      Firestore.
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-semibold text-[#0B1426]"
                      >
                        Full Name <span className="text-red-600">*</span>
                      </label>
                      <Input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        placeholder="Your full name (e.g., Ahmed Mohamed)"
                        className={CONTACT_INPUT_CLASS}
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
                        className="block text-sm font-semibold text-[#0B1426]"
                      >
                        Company{" "}
                        <span className="text-xs font-normal text-[#0B1426]/55">
                          (Optional)
                        </span>
                      </label>
                      <Input
                        id="contact-company"
                        name="company"
                        type="text"
                        placeholder="Club, ownership group, or organization"
                        className={CONTACT_INPUT_CLASS}
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        disabled={submitting}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-semibold text-[#0B1426]"
                      >
                        Email <span className="text-red-600">*</span>
                      </label>
                      <Input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        placeholder="you@club.com"
                        className={CONTACT_INPUT_CLASS}
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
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
                        className="block text-sm font-semibold text-[#0B1426]"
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
                          className="block text-sm font-semibold text-[#0B1426]"
                        >
                          Message{" "}
                          <span className="text-xs font-normal text-[#0B1426]/55">
                            (Optional)
                          </span>
                        </label>
                        {message.length > 4000 && (
                          <span className="text-xs text-[#0B1426]/60">
                            {message.length}/{MESSAGE_MAX_LENGTH}
                          </span>
                        )}
                      </div>
                      <Textarea
                        id="contact-message"
                        name="message"
                        maxLength={MESSAGE_MAX_LENGTH}
                        placeholder="Share brief context on your search or executive inquiry..."
                        className={CONTACT_INPUT_CLASS}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message) {
                            setErrors((prev) => ({
                              ...prev,
                              message: undefined,
                            }));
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
                      variant="kenzNavy"
                      size="lg"
                      className="w-full rounded-sm text-xs uppercase tracking-[0.14em]"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[#C6A15B]" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 text-[#C6A15B]" />
                          <span>Send message</span>
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
