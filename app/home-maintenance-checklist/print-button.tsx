"use client";

export function PrintChecklistButton({ className }: { className?: string }) {
  return (
    <button className={className} type="button" data-the-action="print" onClick={() => window.print()}>
      Print or save as PDF
    </button>
  );
}
