// Qyzylorda Digital Twin - Warning Panel Component
// Displays infrastructure capacity warnings from scenario analysis

import type { Warning } from '../data/scenario-engine';
import { getSeverityClass } from '../data/scenario-engine';

interface WarningPanelProps {
  warnings: Warning[];
  onDismiss?: (id: string) => void;
}

const SEVERITY_ICONS: Record<Warning['severity'], string> = {
  critical: '🔴',
  warning: '🟠',
  info: '🔵'
};

const SEVERITY_LABELS: Record<Warning['severity'], string> = {
  critical: 'CRITICAL',
  warning: 'WARNING',
  info: 'INFO'
};

export function WarningPanel({ warnings, onDismiss }: WarningPanelProps) {
  if (warnings.length === 0) {
    return (
      <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-green-400">All Systems Nominal</p>
            <p className="text-xs text-slate-400">No infrastructure capacity warnings at current scenario levels.</p>
          </div>
        </div>
      </div>
    );
  }

  // Group warnings by severity
  const criticalWarnings = warnings.filter(w => w.severity === 'critical');
  const warningWarnings = warnings.filter(w => w.severity === 'warning');
  const infoWarnings = warnings.filter(w => w.severity === 'info');

  const totalCount = warnings.length;
  const criticalCount = criticalWarnings.length;
  const warningCount = warningWarnings.length;

  return (
    <div className="bg-slate-900/95 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-950/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center text-xl">
            ⚠️
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">Infrastructure Warnings</h3>
            <p className="text-xs text-slate-400">
              {totalCount} alert{totalCount !== 1 ? 's' : ''} •
              {criticalCount > 0 && <span className="text-red-400 mr-1">{criticalCount} critical</span>}
              {warningCount > 0 && <span className="text-amber-400 mr-1">{warningCount} warning</span>}
              {infoWarnings.length > 0 && <span className="text-cyan-400">{infoWarnings.length} info</span>}
            </p>
          </div>
        </div>
        <span className="text-xs text-slate-500 px-2 py-1 bg-slate-800 rounded">
          Auto-updated
        </span>
      </div>

      {/* Warnings List */}
      <div className="max-h-96 overflow-y-auto">
        {[
          { severity: 'critical' as const, items: criticalWarnings, label: 'Critical' },
          { severity: 'warning' as const, items: warningWarnings, label: 'Warnings' },
          { severity: 'info' as const, items: infoWarnings, label: 'Information' }
        ].map(group => group.items.length > 0 && (
          <div key={group.severity} className="border-b border-slate-700/50 last:border-0">
            <div className="px-4 py-2 bg-slate-950/50 flex items-center gap-2">
              <span className="text-[10px] font-medium uppercase tracking-wider" style={{ color: getSeverityColor(group.severity) }}>
                {group.label} ({group.items.length})
              </span>
            </div>
            {group.items.map(warning => (
              <div
                key={warning.id}
                className="p-4 border-b border-slate-700/30 last:border-0 hover:bg-slate-800/30 transition-colors"
                style={{ borderLeft: `3px solid ${getSeverityColor(group.severity)}` }}
              >
                <div className="flex items-start gap-3">
                  <span className="text-lg mt-0.5">{SEVERITY_ICONS[group.severity]}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-medium text-slate-100">{warning.message}</h4>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-medium rounded ${getSeverityClass(group.severity)}`}
                      >
                        {SEVERITY_LABELS[group.severity]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mt-1">{warning.details}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-400 border border-slate-700">
                        {warning.system.toUpperCase()}
                      </span>
                      {onDismiss && (
                        <button
                          onClick={() => onDismiss(warning.id)}
                          className="text-[10px] text-slate-500 hover:text-slate-300 px-2 py-0.5 rounded hover:bg-slate-800 transition-colors"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-slate-700 bg-slate-950/50 text-center">
        <p className="text-[10px] text-slate-500">
          Warnings generated from deterministic scenario model.
          Not official municipal alerts.
        </p>
      </div>
    </div>
  );
}

function getSeverityColor(severity: Warning['severity']): string {
  switch (severity) {
    case 'critical': return '#ef4444';
    case 'warning': return '#f59e0b';
    case 'info': return '#06b6d4';
  }
}