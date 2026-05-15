import React, { useState } from "react";
import MembersTab from "./MembersTab";
import PodsTab from "./PodsTab";
import MerchantsTab from "./MerchantsTab";
import StatusesTab from "./StatusesTab";
import SprintsTab from "./SprintsTab";
import ChecklistTab from "./ChecklistTab";

const SettingsView = ({
  members, leads, reloadUsers, pods, reloadPods,
  statuses, reloadStatuses, sprints, reloadSprints,
  merchants, reloadMerchants, currentUser,
}) => {
  const [tab, setTab] = useState("members");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
          <em className="italic font-normal">Lead</em> settings
        </h1>
        <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>Manage members, pods, statuses and sprints.</p>
      </div>

      <div className="inline-flex rounded-lg border p-0.5 overflow-x-auto" style={{ borderColor: "var(--line-2)", background: "var(--surface)" }}>
        {[
          { id: "members",   label: "Members" },
          { id: "pods",      label: "Pods" },
          { id: "merchants", label: "Merchants" },
          { id: "statuses",  label: "Statuses" },
          { id: "sprints",   label: "Sprints" },
          { id: "checklist", label: "Checklist" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap"
            style={{ background: tab === t.id ? "var(--ink)" : "transparent", color: tab === t.id ? "white" : "var(--ink-2)" }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "members"   && <MembersTab members={members} leads={leads} reloadUsers={reloadUsers} currentUser={currentUser} />}
      {tab === "pods"      && <PodsTab pods={pods} reloadPods={reloadPods} />}
      {tab === "merchants" && <MerchantsTab merchants={merchants} reloadMerchants={reloadMerchants} />}
      {tab === "statuses"  && <StatusesTab statuses={statuses} reloadStatuses={reloadStatuses} />}
      {tab === "sprints"   && <SprintsTab sprints={sprints} reloadSprints={reloadSprints} />}
      {tab === "checklist" && <ChecklistTab />}
    </div>
  );
};

export default SettingsView;
