import { SiteHeader } from "@/components/site-header";
export default function BecomeSeller() {
  return (
    <>
      <SiteHeader />
      <main className="container-pm min-h-[70vh] py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-blue-500">
            Creator program
          </p>
          <h1 className="mt-3 text-4xl font-black">
            Bring your best work to PixelMart.
          </h1>
          <p className="mt-4 leading-7 pm-muted">
            Apply to become a seller. An administrator reviews each application
            before seller tools are enabled.
          </p>
          <div className="pm-card mt-8 p-7">
            <p className="font-bold">Seller application form</p>
            <p className="mt-2 text-sm pm-muted">
              The application API and authenticated form are the next
              implementation step.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
