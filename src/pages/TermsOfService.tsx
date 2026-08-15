import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";

const TermsOfServicePage = () => {
  const navigate = useNavigate();
  return (
    <section className="min-h-dvh overflow-x-hidden bg-[radial-gradient(circle_at_top,#141826_0%,#070b12_48%,#03050a_100%)] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 shadow-[0_24px_48px_rgba(0,0,0,0.28)] sm:p-7 lg:p-10 relative">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Close terms"
            className="absolute right-4 top-4 inline-flex items-center justify-center h-9 w-9 rounded-full bg-white/10 hover:bg-white/20"
          >
            <X className="h-4 w-4 text-white/90" />
          </button>
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b7ff4a]">Terms and Conditions</p>
            <h1 className="mt-3 text-[2.1rem] font-semibold tracking-tight sm:text-[2.7rem]">Terms and Conditions for Shevify LLC</h1>
            <p className="mt-4 text-sm leading-7 text-white/75 sm:text-[1rem]">
              This section defines the project, what is included, and how changes are managed.
            </p>
          </div>

          <div className="mt-8 space-y-6 text-sm leading-7 text-white/78 sm:text-[1rem]">
            <section>
              <h2 className="text-lg font-semibold text-white">Scope of Work and Agreement</h2>
              <p className="mt-2">
                The specific editing services to be provided will be outlined in a separate Project Proposal or Statement of
                Work (SOW), which, upon acceptance, forms part of this agreement.
              </p>
              <p className="mt-2">Any services not explicitly mentioned in the SOW are excluded.</p>
              <p className="mt-2 font-semibold text-white/90">Client Responsibilities:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>The client is responsible for providing all necessary footage, audio, graphics, and other assets in the agreed-upon format and by the agreed-upon deadline. Delays in providing assets may impact the project timeline.</li>
                <li>The client warrants they have the necessary rights and permissions for all provided materials.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">Revisions:</p>
              <p className="mt-2">
                The SOW will specify a set number of revision rounds (e.g., two major rounds and one minor round) included in
                the initial price.
              </p>
              <p className="mt-2">
                Any revisions requested beyond the specified limit or any significant changes to the scope of work after project
                commencement will be considered “Change Orders” and may incur additional fees, subject to a revised SOW.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">Payment and Fees</h2>
              <p className="mt-2 font-semibold text-white/90">Pricing:</p>
              <p className="mt-1">
                All project fees and costs (e.g., stock footage licenses, voiceovers) will be detailed in the SOW.
              </p>
              <p className="mt-2">Prices are quoted exclusive of any applicable taxes, which will be added to the final invoice.</p>
              <p className="mt-3 font-semibold text-white/90">Payment Schedule</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>A non-refundable 50% deposit on big projects is required upfront to commence work.</li>
                <li>The remaining balance is due upon final client approval of the video and before the final, high-resolution files are delivered.</li>
                <li>Please note that this does not apply on subscription packages.</li>
              </ul>
              <p className="mt-3 font-semibold text-white/90">Cancellation Policy:</p>
              <p className="mt-2">
                If the client cancels the project after the deposit has been paid, the deposit will be retained by the company to
                cover time and costs incurred. If the project is substantially complete, the client may be liable for a percentage
                of the remaining balance corresponding to the work completed up to the date of cancellation.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">Delivery and Ownership</h2>
              <p className="mt-2 font-semibold text-white/90">Delivery:</p>
              <p className="mt-1">The final video will be delivered in the format(s) specified in the SOW (e.g., MP4, MOV).</p>
              <p className="mt-3 font-semibold text-white/90">Client Ownership (License):</p>
              <p className="mt-1">
                Upon full and final payment of all invoices, the client is granted a full, perpetual, non-exclusive license to
                use the final delivered video for the purposes outlined in the SOW.
              </p>
              <p className="mt-3 font-semibold text-white/90">Source Files</p>
              <p className="mt-1">
                The company retains ownership of all project source files. If the client requires the source files, this must be
                explicitly requested and agreed upon in the SOW and will incur an additional fee.
              </p>
              <p className="mt-3 font-semibold text-white/90">Company Portfolio Rights:</p>
              <p className="mt-1">
                The company reserves the right to use the completed video for promotional purposes, including displaying it on
                the company’s website, social media, and in portfolio materials, unless a prior written Non-Disclosure Agreement
                (NDA) is in place.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">Standard of Work</h2>
              <p className="mt-2">
                The company warrants that the editing services will be performed in a professional manner and in accordance with
                industry standards.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">Limitation and Indemnity</h2>
              <p className="mt-2 font-semibold text-white/90">Limitation of Liability:</p>
              <p className="mt-1">
                The company’s liability for any and all claims arising out of this agreement shall not exceed the total fees paid
                by the client for the specific project in question. The company is not liable for indirect, incidental, or
                consequential damages.
              </p>
              <p className="mt-3 font-semibold text-white/90">Indemnification:</p>
              <p className="mt-1">
                The client agrees to defend, indemnify, and hold harmless the company from any and all claims, damages,
                liabilities, costs, and expenses (including reasonable attorney’s fees) arising from the client’s use of the
                delivered video, or any breach of the warranties regarding the assets they provided (e.g., copyright
                infringement).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-white">Governing Law</h2>
              <p className="mt-2">
                This agreement shall be governed by and construed in accordance with the laws.
              </p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TermsOfServicePage;