"use client";

import { useEffect, useRef } from "react";
import { trackPurchaseSuccess } from "@/lib/analytics";

type Props = {
  orderId: string;
  productId: string;
};

export function PurchaseSuccessTracker({ orderId, productId }: Props) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackPurchaseSuccess(orderId, productId);
  }, [orderId, productId]);
  return null;
}
