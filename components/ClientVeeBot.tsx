"use client";

import dynamic from "next/dynamic";

const VeeBot = dynamic(() => import("@/components/VeeBot"), {
  ssr: false,
});

export default function ClientVeeBot() {
  return <VeeBot />;
}
