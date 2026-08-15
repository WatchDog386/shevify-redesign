const PrivacyPolicyPage = () => {
  return (
    <section className="min-h-dvh overflow-x-hidden bg-[radial-gradient(circle_at_top,#101827_0%,#070b12_48%,#03050a_100%)] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-[0_24px_48px_rgba(0,0,0,0.28)] sm:p-7 lg:p-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b7ff4a]">Privacy Policy</p>
            <h1 className="mt-3 text-[2.1rem] font-semibold tracking-tight sm:text-[2.7rem]">Privacy Policy</h1>
            <p className="mt-4 text-sm leading-7 text-white/75 sm:text-[1rem]">
              SHEVIFY LLC is committed to protecting your privacy. This Privacy Policy explains how we collect, use,
              disclose, and safeguard your information when you visit our website www.shevify.com and use our subscription
              video editing services.
            </p>
            <p className="mt-4 text-sm leading-7 text-white/75 sm:text-[1rem]">
              We operate globally, with specific focus on clients in the United States, United Kingdom, Canada, and
              Australia. We are committed to complying with the regulations in these jurisdictions, including the UK GDPR,
              PIPEDA, the Australian Privacy Act 1988, and US state-level privacy laws (such as the CCPA).
            </p>
          </div>

          <div className="mt-8 space-y-6 text-sm leading-7 text-white/78 sm:text-[1rem]">
            <section>
              <h2 className="text-lg font-semibold text-white">1. Information We Collect</h2>
              <p className="mt-2">
                We collect information that allows us to provide professional editing services and manage your subscription.
              </p>
              <p className="mt-3 font-semibold text-white/90">A. Personal Information</p>
              <p className="mt-1">We may collect personally identifiable information, such as:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Identity Data: Your name, company name, and job title.</li>
                <li>Contact Data: Email address, billing address, and phone number.</li>
                <li>Account Data: Username, password, and subscription tier preferences.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">B. Payment Information</p>
              <p className="mt-1">
                We do not store full credit card details on our servers. All payments are processed by third-party payment
                processors. We retain only the information necessary to manage your subscription, such as the payment method
                type and the last four digits of your card.
              </p>
              <p className="mt-3 font-semibold text-white/90">C. Client Content (Video Footage)</p>
              <p className="mt-1">
                To fulfill our service, you will upload raw video footage, audio files, scripts, and brand assets ("Content").
                We treat this Content as strictly confidential. It is used solely for the purpose of editing and delivering
                your final project.
              </p>
              <p className="mt-3 font-semibold text-white/90">D. Technical Data</p>
              <p className="mt-1">We automatically collect certain information when you visit our site, including:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>IP address</li>
                <li>Browser type and version</li>
                <li>Time zone setting</li>
                <li>Operating system and platform</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">2. How We Use Your Information</h2>
              <p className="mt-2">We use the information we collect for the following purposes:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Service Delivery: To access your raw footage, perform editing services, and deliver final video files.</li>
                <li>Subscription Management: To process monthly or annual payments and manage invoices.</li>
                <li>Communication: To send you project updates, customer support responses, and administrative emails.</li>
                <li>Improvement: To analyze how users interact with our website to improve our user experience.</li>
                <li>Marketing: With your consent, we may send newsletters or promotional offers (you may opt-out at any time).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">3. How We Share Your Information</h2>
              <p className="mt-2">
                We do not sell, trade, or rent your personal information or Content to others. We may share data only in the
                following specific circumstances:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Service Providers: We use trusted third-party service providers to help us operate.</li>
                <li>Legal Compliance: We may disclose information if required to do so by law or in response to valid requests.</li>
                <li>Business Transfers: If we are involved in a merger, acquisition, or sale of all or a portion of our assets, your information may be transferred.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">4. International Data Transfers</h2>
              <p className="mt-2">
                As we serve clients in the UK, USA, Canada, and Australia, your information may be transferred to—and maintained
                on—computers located outside of your state, province, or country.
              </p>
              <p className="mt-2">
                If you are located in the UK or EEA, we ensure that any transfer of your personal data to countries outside the
                UK/EEA is protected by appropriate safeguards, such as the Standard Contractual Clauses (SCCs) approved by the
                European Commission or the UK Information Commissioner’s Office.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">5. Your Rights (By Region)</h2>
              <p className="mt-2 font-semibold text-white/90">United Kingdom (UK GDPR)</p>
              <p className="mt-1">If you are a resident of the UK, you have the right to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Access the personal data we hold about you.</li>
                <li>Request correction of inaccurate data.</li>
                <li>Request erasure of your data.</li>
                <li>Object to processing of your personal data.</li>
                <li>Request the transfer of your data to another party.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">United States (CCPA/CPRA)</p>
              <p className="mt-1">Residents of California and other states with similar laws have the right to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Know what personal data is being collected about them.</li>
                <li>Know whether their personal data is sold or disclosed and to whom.</li>
                <li>Say no to the sale of personal data (Note: We do not sell your data).</li>
                <li>Access their personal data.</li>
                <li>Request deletion of their personal information.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">Canada (PIPEDA)</p>
              <p className="mt-1">Canadian residents have the right to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Access their personal information held by us.</li>
                <li>Challenge the accuracy and completeness of the information and have it amended.</li>
                <li>Withdraw consent for the use of personal information at any time.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">Australia (Privacy Act 1988)</p>
              <p className="mt-1">Australian residents have the right to:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Access personal information we hold about you.</li>
                <li>Request corrections to your personal information.</li>
                <li>Lodge a complaint if you believe we have breached the Australian Privacy Principles (APPs).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">6. Data Retention</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Account Data: We retain your account and billing information for as long as your subscription is active and as required by tax and accounting laws.</li>
                <li>Raw Footage &amp; Project Files: Unless otherwise agreed, we retain your raw footage and project files for a given period of time depending on your subscription, after the final video is delivered to facilitate revisions.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">7. Security</h2>
              <p className="mt-2">
                We implement commercially reasonable security measures to protect your personal information and Content from unauthorized access, alteration, disclosure, or destruction.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">8. Cookies</h2>
              <p className="mt-2">
                We use cookies to enhance your experience on our website. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our service (such as the client login portal).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">9. Contact Us</h2>
              <p className="mt-2">If you have questions about this Privacy Policy or wish to exercise your data rights, please contact us at:</p>
              <p className="mt-2">Website: www.shevify.com</p>
              <p className="mt-1">Email: support@shevify.com</p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrivacyPolicyPage;
