import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Index,
});

// The product is the phone app; this page only says so.
function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold text-foreground">Trappa ner</h1>
        <p className="mt-3 text-muted-foreground">
          Trappa ner is a phone app that helps you step down from snus and cigarettes. Open it on your phone to see
          your plan.
        </p>
      </div>
    </main>
  );
}
