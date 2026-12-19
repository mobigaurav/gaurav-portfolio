import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Mind Pulse+ App",
  description: "Terms and conditions for using the Mind Pulse+ wellness app.",
};

export default function TermsOfService() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Terms of Service – Mind Pulse+ App</h1>
      <p className="text-sm text-gray-500 mb-6">
        <strong>Effective Date:</strong> 07/22/2025 &nbsp;&nbsp;|&nbsp;&nbsp;
        <strong>Last Updated:</strong> 12/17/2026
      </p>

      <div className="space-y-6 text-gray-800">
        <section>
          <h2 className="font-semibold text-lg mb-1">1. Acceptance of Terms</h2>
          <p>
            By downloading or using Mind Pulse+ on iPhone, Apple Watch, or Android, you agree to these Terms of
            Service. If you do not agree, please do not use the app.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">2. Health Disclaimer</h2>
          <p>
            Mind Pulse+ is not a medical device. Stress scores, heart-rate estimates, and pulse scans are for
            general wellness information only. They are not a diagnosis and are not a substitute for advice
            from a qualified healthcare professional. Do not use Mind Pulse+ in an emergency.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">3. App Usage</h2>
          <p>
            You agree to use the app only for lawful purposes. If you have a heart condition, are pregnant, or
            have been told to monitor a medical issue, follow your clinician.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">4. Your Content</h2>
          <p>
            Journal entries and other input you provide stay on your device. We do not access or share that
            content.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">5. Modifications</h2>
          <p>
            We may update the app and these terms from time to time. Continued use of the app after any
            changes indicates your acceptance of the updated terms.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">6. Contact</h2>
          <p>
            Questions or concerns? Contact us through the{" "}
            <Link href="/apps/pulsemind/support" className="text-blue-600 underline">
              Mind Pulse+ support page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
