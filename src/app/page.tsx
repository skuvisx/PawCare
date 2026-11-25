"use client";

import React from "react";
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
      {activeTab === "storefront" && <StorefrontView />}
      {activeTab === "pos" && <PosView />}
      {activeTab === "grooming" && <GroomingView />}
      {activeTab === "inventory" && <InventoryView />}
      {activeTab === "crm" && <CrmView />}
      {activeTab === "dashboard" && <DashboardView />}
      {activeTab === "mpti" && <MptiControlView />}
    </AppShell>
  );
}
