// Qyzylorda Digital Twin - System Indicators Panel
// Displays key metrics for transport, water, and energy systems

import { BASELINE_METRICS, TRANSPORT_INFRASTRUCTURE, PUBLIC_TRANSPORT_ROUTES, WATER_INFRASTRUCTURE, WATER_ZONES, ENERGY_INFRASTRUCTURE, ENERGY_ZONES, FACILITIES, DEVELOPMENT_ZONES } from '../data/kyzylorda-data';
import type { ScenarioResult } from '../data/scenario-engine';
import { formatNumber, formatPercent } from '../data/scenario-engine';

interface SystemIndicatorsProps {
  baseline: typeof BASELINE_METRICS;
  scenario?: ScenarioResult;
  showComparison?: boolean;
}

const METRIC_GROUPS = [
  {
    id: 'transport',
    label: 'Transportation',
    icon: '🚌',
    color: '#ef4444',
    metrics: [
      { key: 'totalDailyTraffic', label: 'Daily Vehicle Trips', unit: '' },
      { key: 'totalCapacity', label: 'Network Capacity', unit: '' },
      { key: 'congestionRatio', label: 'Congestion Ratio', unit: '', format: (v: number) => (v * 100).toFixed(1) + '%' },
      { key: 'publicTransportRidership', label: 'PT Daily Ridership', unit: '' },
      { key: 'publicTransportRoutes', label: 'Active Bus Routes', unit: '' }
    ]
  },
  {
    id: 'water',
    label: 'Water Supply',
    icon: '💧',
    color: '#06b6d4',
    metrics: [
      { key: 'totalProductionM3Day', label: 'Daily Production', unit: 'm³/day' },
      { key: 'totalCapacityM3Day', label: 'Treatment Capacity', unit: 'm³/day' },
      { key: 'totalDemandM3Day', label: 'Daily Demand', unit: 'm³/day' },
      { key: 'totalSupplyM3Day', label: 'Daily Supply', unit: 'm³/day' },
      { key: 'utilizationPercent', label: 'Capacity Utilization', unit: '', format: (v: number) => v.toFixed(1) + '%' },
      { key: 'reservoirLevelPercent', label: 'Reservoir Level', unit: '', format: (v: number) => v.toFixed(1) + '%' },
      { key: 'avgLossesPercent', label: 'Network Losses', unit: '', format: (v: number) => v.toFixed(1) + '%' },
      { key: 'totalNetworkKm', label: 'Pipeline Network', unit: 'km' }
    ]
  },
  {
    id: 'energy',
    label: 'Energy',
    icon: '⚡',
    color: '#f59e0b',
    metrics: [
      { key: 'totalDemandMWhDay', label: 'Daily Demand', unit: 'MWh/day' },
      { key: 'totalSupplyMWhDay', label: 'Daily Supply', unit: 'MWh/day' },
      { key: 'totalGenerationCapacityMW', label: 'Generation Capacity', unit: 'MW' },
      { key: 'totalCurrentGenerationMW', label: 'Current Generation', unit: 'MW' },
      { key: 'totalSubstationCapacityMVA', label: 'Substation Capacity', unit: 'MVA' },
      { key: 'totalCurrentLoadMVA', label: 'Current Load', unit: 'MVA' },
      { key: 'peakDemandMW', label: 'Peak Demand', unit: 'MW' },
      { key: 'avgLossesPercent', label: 'Network Losses', unit: '', format: (v: number) => v.toFixed(1) + '%' },
      { key: 'totalNetworkKm', label: 'Grid Network', unit: 'km' }
    ]
  }
];

function MetricCard({
  label,
  value,
  unit,
  delta,
  color,
  isProjected
}: {
  label: string;
  value: string | number;
  unit?: string;
  delta?: { value: number; percent: number };
  color: string;
  isProjected?: boolean;
}) {
  const deltaColor = delta && delta.value > 0 ? '#ef4444' : delta && delta.value < 0 ? '#22c55e' : '#64748b';

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider mb-1">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-mono font-semibold text-slate-100">{value}</span>
            {unit && <span className="text-xs text-slate-500">{unit}</span>}
          </div>
          {delta && (
            <div className="flex items-center gap-1 mt-1">
              <span
                className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded"
                style={{ color: deltaColor, backgroundColor: deltaColor + '20' }}
              >
                {delta.value >= 0 ? '+' : ''}{formatNumber(delta.value, 1)}{unit === '%' || label.includes('%') ? '' : unit ? ' ' + unit : ''}
                <span className="ml-1 text-[9px] opacity-80">({delta.percent >= 0 ? '+' : ''}{delta.percent.toFixed(1)}%)</span>
              </span>
              {isProjected && (
                <span className="text-[9px] text-amber-400 px-1.5 py-0.5 rounded bg-amber-900/20">
                  Projected
                </span>
              )}
            </div>
          )}
        </div>
        <div className="w-2 h-2 rounded-full flex-shrink-0 mt-2" style={{ backgroundColor: color }}></div>
      </div>
    </div>
  );
}

export function SystemIndicators({ baseline, scenario, showComparison = true }: SystemIndicatorsProps) {
  const getBaselineValue = (groupId: string, key: string) => {
    return (baseline as any)[groupId]?.[key] ?? 0;
  };

  const getProjectedValue = (groupId: string, key: string) => {
    return (scenario as any)?.[groupId]?.projected?.[key] ?? 0;
  };

  const getBaselineDelta = (groupId: string, key: string) => {
    if (!scenario) return undefined;
    const baselineVal = getBaselineValue(groupId, key);
    const projectedVal = getProjectedValue(groupId, key);
    const change = projectedVal - baselineVal;
    const percent = baselineVal !== 0 ? (change / baselineVal) * 100 : 0;
    return { value: change, percent };
  };

  return (
    <div className="space-y-4">
      {/* City Overview */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-xl">
            🏙️
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">Qyzylorda Digital Twin</h3>
            <p className="text-xs text-slate-400">Kazakhstan • 44.80°N, 65.51°E</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-slate-900/50 rounded p-3">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Population</p>
            <p className="font-mono font-semibold text-slate-100">{formatNumber(scenario?.summary.totalPopulation ?? baseline.totalPopulation)}</p>
            {scenario && (
              <p className="text-[10px] text-amber-400 mt-1">
                {formatPercent(scenario.summary.populationChangePercent)} from baseline
              </p>
            )}
          </div>
          <div className="bg-slate-900/50 rounded p-3">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">City Area</p>
            <p className="font-mono font-semibold text-slate-100">{formatNumber(baseline.totalAreaKm2)} km²</p>
          </div>
          <div className="bg-slate-900/50 rounded p-3">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Districts</p>
            <p className="font-mono font-semibold text-slate-100">5</p>
          </div>
          <div className="bg-slate-900/50 rounded p-3">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Infrastructure Assets</p>
            <p className="font-mono font-semibold text-slate-100">
              {TRANSPORT_INFRASTRUCTURE.length + PUBLIC_TRANSPORT_ROUTES.length +
                WATER_INFRASTRUCTURE.length + WATER_ZONES.length +
                ENERGY_INFRASTRUCTURE.length + ENERGY_ZONES.length +
                FACILITIES.length + DEVELOPMENT_ZONES.length}
            </p>
          </div>
        </div>
        {scenario && (
          <div className="mt-3 pt-3 border-t border-slate-700">
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: getStressColor(scenario.summary.infrastructureStress) + '30', color: getStressColor(scenario.summary.infrastructureStress) }}>
                Infrastructure Stress: {scenario.summary.infrastructureStress.toUpperCase()}
              </span>
              <span className="text-xs text-slate-400 ml-auto">
                Est. Investment: ${formatNumber(scenario.summary.estimatedInvestmentNeeded)}M
              </span>
            </div>
          </div>
        )}
      </div>

      {/* System Metrics */}
      {METRIC_GROUPS.map(group => (
        <div key={group.id} className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{group.icon}</span>
            <h4 className="font-semibold text-slate-100">{group.label}</h4>
            <div className="w-px h-4 bg-slate-600 ml-2"></div>
            <span className="text-xs text-slate-400 uppercase tracking-wider" style={{ color: group.color }}>
              {scenario ? 'Scenario View' : 'Baseline'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {group.metrics.map(metric => {
              const baselineVal = getBaselineValue(group.id, metric.key);
              const projectedVal = getProjectedValue(group.id, metric.key);
              const displayVal = scenario && showComparison ? projectedVal : baselineVal;
              const formatFn = metric.format || ((v: number) => formatNumber(v));
              const delta = scenario && showComparison ? getBaselineDelta(group.id, metric.key) : undefined;

              return (
                <MetricCard
                  key={metric.key}
                  label={metric.label}
                  value={formatFn(displayVal)}
                  unit={metric.unit}
                  delta={delta}
                  color={group.color}
                  isProjected={scenario && showComparison}
                />
              );
            })}
          </div>
        </div>
      ))}

      {/* Data Source Disclaimer */}
      <div className="mt-4 pt-4 border-t border-slate-700 text-[10px] text-slate-500 space-y-1">
        <p>⚠ All metrics are synthetic demonstration data.</p>
        <p>📊 Calculated from illustrative infrastructure models.</p>
        <p>🔬 Not based on official municipal statistics.</p>
        <p>📍 Coordinates are geographically plausible approximations.</p>
      </div>
    </div>
  );
}

function getStressColor(stress: string): string {
  switch (stress) {
    case 'critical': return '#ef4444';
    case 'high': return '#f97316';
    case 'moderate': return '#f59e0b';
    case 'low': return '#22c55e';
    default: return '#64748b';
  }
}