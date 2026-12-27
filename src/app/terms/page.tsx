export const metadata = {
  title: "Terms & Conditions | PixelMart",
  description: "Read the terms and conditions for using PixelMart.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-200">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold text-white">
          Terms & Conditions
        </h1>
        <p className="mb-10 text-sm text-slate-400">
          Last updated: December 27, 2026
        </p>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing or using PixelMart, you agree to these Terms and
              Conditions. If you do not agree, please do not use the platform.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">2. Platform Overview</h2>
            <p>
              PixelMart is a digital marketplace that allows buyers to purchase
              digital products and sellers to list and manage their products.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">3. User Accounts</h2>
            <p>
              Users are responsible for maintaining the confidentiality of
              their account credentials and for all activities performed
              through their accounts. You must provide accurate information
              when registering.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">4. Buyer Responsibilities</h2>
            <p>
              Buyers must provide accurate order information and use purchased
              digital products according to the applicable product license
              and seller terms.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">5. Seller Responsibilities</h2>
            <p>
              Sellers must have the necessary rights to distribute their
              products. Listings must be accurate and must not contain
              unauthorized, misleading, or prohibited content.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">6. Payments and Orders</h2>
            <p>
              Payments are handled through supported payment providers.
              Orders and digital product access are subject to successful
              payment verification and platform processing.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">7. Refunds</h2>
            <p>
              Refund eligibility may depend on the product, seller policy,
              applicable consumer protection laws, and the circumstances of
              the purchase. Contact PixelMart support for assistance.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">8. Prohibited Activities</h2>
            <p>
              Users must not engage in fraud, unauthorized distribution,
              intellectual property infringement, security attacks, or any
              activity that disrupts the platform.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">9. Limitation of Liability</h2>
            <p>
              PixelMart is provided on an as-available basis. To the extent
              permitted by applicable law, PixelMart is not liable for
              indirect or consequential losses arising from platform use.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">10. Changes to These Terms</h2>
            <p>
              PixelMart may update these Terms when necessary. Continued use
              of the platform after changes are published indicates acceptance
              of the updated Terms.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-white">11. Contact</h2>
            <p>
              For questions regarding these Terms, contact the PixelMart
              support team through the available contact options on the platform.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}