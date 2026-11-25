"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AppShell } from "@/components/AppShell";
import { StorefrontView } from "@/components/StorefrontView";
import { PosView } from "@/components/PosView";
import { GroomingView } from "@/components/GroomingView";
import { InventoryView } from "@/components/InventoryView";
import { CrmView } from "@/components/CrmView";
import { DashboardView } from "@/components/DashboardView";
import { MptiControlView } from "@/components/MptiControlView";
import { usePawCare } from "@/context/PawCareContext";

export default function HomePage() {
  const { activeTab } = usePawCare();

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === "storefront" && <StorefrontView />}
          {activeTab === "pos" && <PosView />}
          {activeTab === "grooming" && <GroomingView />}
          {activeTab === "inventory" && <InventoryView />}
          {activeTab === "crm" && <CrmView />}
          {activeTab === "dashboard" && <DashboardView />}
          {activeTab === "mpti" && <MptiControlView />}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
