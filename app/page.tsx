'use client';

import React from 'react';

type Trend = "Up" | "Flat" | "Down";
type ValidatorBehavior = "Adding" | "Mixed" | "Exiting";
type Emissions = "Strong" | "Neutral" | "Weak";
type Rotation = "Yes" | "No";
type Decision = "Keep" | "Reduce" | "Exit";

type State = {
  subnet: string;
  stakeTrend: Trend;
  validatorBehavior: ValidatorBehavior;
  emissions: Emissions;
  rotation: Rotation;
};

const scoreMap = {
  stakeTrend: { Up: 2, Flat: 0, Down: -2 },
  validatorBehavior: { Adding: 2, Mixed: 0, Exiting: -3 },
  emissions: { Strong: 2, Neutral: 0, Weak: -2 },
  rotation: { Yes: -1, No: 1 },
} as const;

function evaluate(state: State) {
  const total =
    scoreMap.stakeTrend[state.stakeTrend] +
    scoreMap.validatorBehavior[state.validatorBehavior] +
    scoreMap.emissions[state.emissions] +
    scoreMap.rotation[state.rotation];

  let decision: Decision = "Keep";
  if (total <= -4) decision = "Exit";
  else if (total <= 1) decision = "Reduce";

  const reasons: string[] = [];

  if (state.stakeTrend === "Up") reasons.push("Stake trend is improving.");
  if (state.stakeTrend === "Down") reasons.push("Stake trend is weakening.");

  if (state.validatorBehavior === "Adding") reasons.push("Validators are adding stake.");
  if (state.validatorBehavior === "Exiting") reasons.push("Validators appear to be exiting.");

  if (state.emissions === "Strong") reasons.push("Emissions are supportive.");
  if (state.emissions === "Weak") reasons.push("Emissions look weak.");

  if (state.rotation === "Yes") reasons.push("Capital rotation risk is present.");
  if (state.rotation === "No") reasons.push("No obvious rotation pressure.");

  if (reasons.length === 0) reasons.push("Signals are mixed and not decisive.");

  return { total, decision, reasons };
}

function PillGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="text-lg font-semibold text-slate-200">{label}</div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              className={[
                "rounded-2xl border px-5 py-4 text-left text-lg font-medium transition",
                active
                  ? "border-white bg-white text-slate-900 shadow-lg"
                  : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500",
              ].join(" ")}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DecisionPanel({
  decision,
  total,
  reasons,
  subnet,
}: {
  decision: Decision;
  total: number;
  reasons: string[];
  subnet: string;
}) {
  const styles = {
    Keep: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
    Reduce: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    Exit: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  };

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Decision</div>
          <div className="mt-2 text-3xl font-bold text-white">{subnet || "Subnet"}</div>
        </div>
        <div className={`rounded-2xl border px-5 py-3 text-2xl font-bold ${styles[decision]}`}>
          {decision}
        </div>
      </div>

      <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-lg text-slate-300">
        Score: <span className="font-bold text-white">{total}</span>
      </div>

      <div>
        <div className="mb-3 text-lg font-semibold text-white">Why</div>
        <ul className="space-y-3">
          {reasons.map((reason) => (
            <li
              key={reason}
              className="rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-lg text-slate-200"
            >
              • {reason}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ReferenceLinks() {
  const links = [
    { label: "TaoStats", href: "https://taostats.io/" },
    { label: "Tao.app", href: "https://tao.app/" },
    { label: "Subnet Dashboard", href: "https://subnetalpha.ai/" },
    { label: "Bittensor Docs", href: "https://docs.bittensor.com/" },
  ];

  return (
    <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
      <h2 className="text-2xl font-bold text-white">Reference Links</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-lg text-slate-200 hover:border-slate-500"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [form, setForm] = React.useState<State>({
    subnet: "SN62",
    stakeTrend: "Flat",
    validatorBehavior: "Mixed",
    emissions: "Neutral",
    rotation: "No",
  });

  const result = evaluate(form);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Bittensor Decision Engine
          </h1>
          <p className="mt-3 text-lg text-slate-400">
            Fast subnet triage for Keep / Reduce / Exit.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
            <div className="space-y-3">
              <label className="block text-lg font-semibold text-slate-200">Subnet</label>
              <input
                value={form.subnet}
                onChange={(e) => setForm({ ...form, subnet: e.target.value.toUpperCase() })}
                placeholder="SN62"
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-5 py-4 text-2xl font-semibold text-white outline-none placeholder:text-slate-500 focus:border-slate-500"
              />
            </div>

            <PillGroup
              label="Stake Trend"
              value={form.stakeTrend}
              options={["Up", "Flat", "Down"]}
              onChange={(v) => setForm({ ...form, stakeTrend: v })}
            />

            <PillGroup
              label="Validator Behavior"
              value={form.validatorBehavior}
              options={["Adding", "Mixed", "Exiting"]}
              onChange={(v) => setForm({ ...form, validatorBehavior: v })}
            />

            <PillGroup
              label="Emissions"
              value={form.emissions}
              options={["Strong", "Neutral", "Weak"]}
              onChange={(v) => setForm({ ...form, emissions: v })}
            />

            <PillGroup
              label="Rotation"
              value={form.rotation}
              options={["Yes", "No"]}
              onChange={(v) => setForm({ ...form, rotation: v })}
            />
          </div>

          <DecisionPanel
            subnet={form.subnet}
            decision={result.decision}
            total={result.total}
            reasons={result.reasons}
          />
        </div>

        <ReferenceLinks />
      </div>
    </div>
  );
}