"use client";

import { useEffect } from "react";
import { useStore } from "@/store/useStore";

export default function ClientInit() {
  const sync = useStore((s) => s.sync);

  useEffect(() => {
    sync();
  }, [sync]);

  return null;
}
