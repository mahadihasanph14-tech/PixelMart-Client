export const metadata = {
  title: "Privacy Policy | PixelMart",
  description: "Learn how PixelMart collects, uses, and protects your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-200">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-white">
          Privacy Policy
        </h1>
        <p className="mb-10 text-sm text-slate-400">
          Last updated: December 27, 2026
        </p>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">1. Introduction</h2>
            <p>
              Welcome to PixelMart, a digital marketplace where users can
              discover, purchase, and sell digital products. This Privacy
              Policy explains how we collect, use, and protect your information.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">2. Information We Collect</h2>
            <p>
              We may collect your name, email address, account information,
              profile details, order history, and other information you provide
              when using PixelMart.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">3. How We Use Your Information</h2>
            <p>
              Your information may be used to manage your account, process
              orders, provide digital downloads, improve our services, and
              communicate important account or transaction updates.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">4. Payments</h2>
            <p>
              Payments are processed through third-party payment services such
              as Stripe. PixelMart does not intentionally store your complete
              payment card details on its servers.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">5. Data Protection</h2>
            <p>
              We take reasonable measures to protect your personal information
              from unauthorized access, alteration, or disclosure. However, no
              online service can guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">6. Third-Party Services</h2>
            <p>
              PixelMart may use third-party services for authentication,
              payments, hosting, and other platform features. Their privacy
              practices are governed by their respective policies.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">7. Your Rights</h2>
            <p>
              You may request access to, correction of, or deletion of your
              personal information, subject to applicable legal and operational
              requirements.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">8. Contact</h2>
            <p>
              If you have questions about this Privacy Policy, please contact
              the PixelMart support team through the available contact options
              on our platform.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}