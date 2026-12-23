"use client";

import WalletTopupView from "./WalletTopupView";

// Query params (?amount=, ?order_id=) are read inside the view on mount: this is a static export, and an
// async client component (the previous version) is not supported by React.
export default function WalletTopup() {
  return (
    <main className="h-full overflow-y-auto">
      <WalletTopupView />
    </main>
  );
}
