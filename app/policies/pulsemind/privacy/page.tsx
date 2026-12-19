import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Mind Pulse+ App",
  description: "Privacy policy outlining how Mind Pulse+ protects user data and health information.",
};

export default function PrivacyPolicy() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy – Mind Pulse+ App</h1>
      <p className="text-sm text-gray-500 mb-6">
        <strong>Effective Date:</strong> 07/22/2025 &nbsp;&nbsp;|&nbsp;&nbsp;
        <strong>Last Updated:</strong> 12/17/2026
      </p>

      <div className="space-y-6 text-gray-800">
        <section>
          <h2 className="font-semibold text-lg mb-1">1. Introduction</h2>
          <p>
            Mind Pulse+ (“we”, “our”, or “us”) is a personal wellness app for iPhone, Apple Watch, and Android.
            This Privacy Policy explains how we handle information when you use Mind Pulse+. Mind Pulse+ 3.0 does
            not require an account.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">2. Data We Use</h2>
          <ul className="list-disc ml-6">
            <li>
              <strong>Health data:</strong> If you connect Apple Health or Health Connect, Mind Pulse+ reads
              heart rate, HRV, resting heart rate, respiratory rate, blood oxygen, sleep, and steps to estimate
              stress against your own baseline. We do not write to your health store.
            </li>
            <li>
              <strong>Camera:</strong> Fingertip and face pulse scans use the camera, and the flash for fingertip
              scans, only while a scan is running. Frames are processed on the device. We do not save photos or
              video, and we do not upload camera frames.
            </li>
            <li>
              <strong>User input:</strong> Journal entries, scan results, breathing preferences, and reminder
              settings are stored on your device.
            </li>
            <li>
              <strong>Notifications:</strong> If you turn on a daily reminder, the time stays on the device and
              a local notification is scheduled. We do not use a push server for that reminder.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">3. How We Use Your Data</h2>
          <ul className="list-disc ml-6">
            <li>To show wellness estimates, including a stress score compared with your recent baseline.</li>
            <li>To run pulse scans, journaling, reminders, and breathing exercises.</li>
            <li>To keep the app working on your device.</li>
          </ul>
          <p className="mt-2">
            Mind Pulse+ is not a medical device and does not diagnose or treat any condition.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">4. Data Storage and Security</h2>
          <p>
            Health metrics, journal entries, scan results, and settings stay on your device. Mind Pulse+ 3.0 does
            not send this information to our servers. We do not sell personal data.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">5. Third-Party Services</h2>
          <ul className="list-disc ml-6">
            <li>
              <strong>Apple HealthKit:</strong> Used only to read health data you allow.
            </li>
            <li>
              <strong>Health Connect:</strong> Used only to read health data you allow on Android.
            </li>
            <li>
              <strong>Local notifications:</strong> Used only if you enable a reminder.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">6. Your Choices</h2>
          <ul className="list-disc ml-6">
            <li>You can revoke Apple Health or Health Connect access in system settings at any time.</li>
            <li>You can deny camera access. Pulse scans will not run without it.</li>
            <li>You can delete on-device data with Reset all data in Settings.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">7. Children’s Privacy</h2>
          <p>
            Mind Pulse+ is not directed to children under 13, or the minimum age required where you live. We do
            not knowingly collect data from children.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-lg mb-1">8. Contact Us</h2>
          <p>
            If you have any questions about this policy, contact us through the{" "}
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
