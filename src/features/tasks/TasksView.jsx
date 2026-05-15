import React, { useMemo } from "react";
import { Inbox } from "lucide-react";
import FilterBar from "./FilterBar";
import TaskRow from "./TaskRow";
import TaskCard from "./TaskCard";
import { isStale } from "../../utils/helpers";

const TasksView = (props) => {
  const {
    tasks, statuses, members, leads, pods, sprints, currentSprintId,
    currentUser, isAdmin, query, setQuery, filters, setFilters, myOnly, setMyOnly,
    onOpen, onChangeStatus, onAdd,
  } = props;

  const allPeople = [...leads, ...members];
  const peopleByEmail = Object.fromEntries(allPeople.map((p) => [p.email, p]));

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (t.sprintId !== currentSprintId) return false;
      if (myOnly && !t.owners.includes(currentUser.email)) return false;
      if (filters.pods.length && !filters.pods.includes(t.pod)) return false;
      if (filters.statuses.length && !filters.statuses.includes(t.statusId)) return false;
      if (filters.priorities.length && !filters.priorities.includes(t.priority)) return false;
      if (filters.owners.length && !t.owners.some((o) => filters.owners.includes(o))) return false;
      if (query) {
        const q = query.toLowerCase();
        const inJira = t.jira.some((j) => j.toLowerCase().includes(q));
        const inRemarks = t.remarks?.toLowerCase().includes(q);
        const inOwner = t.owners.some((e) => peopleByEmail[e]?.name?.toLowerCase().includes(q));
        const inPod = t.pod.toLowerCase().includes(q);
        if (!(inJira || inRemarks || inOwner || inPod)) return false;
      }
      return true;
    });
  }, [tasks, currentSprintId, myOnly, currentUser, filters, query, peopleByEmail]);

  const grouped = useMemo(() => {
    const map = {};
    filtered.forEach((t) => {
      if (!map[t.statusId]) map[t.statusId] = [];
      map[t.statusId].push(t);
    });
    return statuses.map((s) => ({ status: s, items: map[s.id] || [] })).filter((g) => g.items.length > 0);
  }, [filtered, statuses]);

  const showMyToggle = !isAdmin || true; // both admins and members get the toggle
  const sprint = sprints.find((s) => s.id === currentSprintId);
  const totals = { total: filtered.length, done: filtered.filter((t) => statuses.find((s) => s.id === t.statusId)?.isDone).length };

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: "var(--ink)" }}>
            {myOnly && !isAdmin ? <><em className="italic font-normal">My</em> tasks</> : <>Tasks <em className="italic font-normal">·</em> {sprint?.label}</>}
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--muted)" }}>
            {totals.total} task{totals.total !== 1 ? "s" : ""} · {totals.done} live · {filtered.filter((t) => isStale(t, statuses)).length} stale
          </p>
        </div>
      </div>

      <FilterBar
        query={query} setQuery={setQuery}
        filters={filters} setFilters={setFilters}
        members={members} pods={pods} statuses={statuses}
        isAdmin={isAdmin}
        showMyToggle={showMyToggle} myOnly={myOnly} setMyOnly={setMyOnly}
        onAdd={onAdd}
      />

      {/* DESKTOP TABLE */}
      <div className="hidden lg:block rounded-xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--line)" }}>
        <table className="w-full">
          <thead>
            <tr className="text-left text-[10.5px] uppercase tracking-widest" style={{ color: "var(--muted)" }}>
              <th className="pl-3 pr-2 py-2.5 font-medium">ID</th>
              <th className="px-2 py-2.5 font-medium">Pod</th>
              <th className="px-2 py-2.5 font-medium">Owners</th>
              <th className="px-2 py-2.5 font-medium">Jira</th>
              <th className="px-2 py-2.5 font-medium">Status</th>
              <th className="px-2 py-2.5 font-medium">Pri</th>
              <th className="px-2 py-2.5 font-medium">ETA</th>
              <th className="px-2 py-2.5 font-medium">Updated</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {grouped.length === 0 && (
              <tr><td colSpan={9} className="py-16 text-center text-sm" style={{ color: "var(--muted)" }}>
                <Inbox size={20} className="mx-auto mb-2 opacity-50" />
                No tasks match the current filters.
              </td></tr>
            )}
            {grouped.map((g) => (
              <React.Fragment key={g.status.id}>
                <tr style={{ background: "var(--surface-2)" }}>
                  <td colSpan={9} className="px-3 py-2 text-[11px] uppercase tracking-widest font-semibold" style={{ color: g.status.fg }}>
                    <span className="inline-flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: g.status.bg, color: g.status.fg }}>{g.status.name}</span>
                      <span style={{ color: "var(--muted)" }}>{g.items.length}</span>
                    </span>
                  </td>
                </tr>
                {g.items.map((t) => (
                  <TaskRow
                    key={t.id} task={t} statuses={statuses} peopleByEmail={peopleByEmail}
                    currentUser={currentUser} isAdmin={isAdmin}
                    onOpen={onOpen} onChangeStatus={onChangeStatus}
                  />
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="lg:hidden space-y-4">
        {grouped.length === 0 && (
          <div className="rounded-xl border p-10 text-center text-sm" style={{ background: "var(--surface)", borderColor: "var(--line)", color: "var(--muted)" }}>
            <Inbox size={20} className="mx-auto mb-2 opacity-50" />
            No tasks match the current filters.
          </div>
        )}
        {grouped.map((g) => (
          <div key={g.status.id} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium" style={{ background: g.status.bg, color: g.status.fg }}>{g.status.name}</span>
              <span className="text-[11px]" style={{ color: "var(--muted)" }}>{g.items.length}</span>
            </div>
            <div className="space-y-2">
              {g.items.map((t) => (
                <TaskCard key={t.id} task={t} statuses={statuses} peopleByEmail={peopleByEmail}
                  currentUser={currentUser} isAdmin={isAdmin}
                  onOpen={onOpen} onChangeStatus={onChangeStatus} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TasksView;
