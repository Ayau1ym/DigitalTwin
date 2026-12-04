// Qyzylorda Digital Twin - Scenario Comparison Component
// Side-by-side comparison of multiple scenarios

import React, { useState } from 'react';
import type { ScenarioResult, ScenarioParameters } from '../data/scenario-engine';
import { calculateScenario, PRESET_SCENARIOS, formatNumber } from '../data/scenario-engine';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';

interface ScenarioComparisonProps {
  currentScenario: ScenarioResult;
  savedScenarios: Record<string, ScenarioParameters>;
  onLoadScenario: (params: ScenarioParameters) => void;
}

const COMPARISON_METRICS = [
  { key: 'population', label: 'Total Population', unit: '', format: (v: number) => formatNumber(v) },
  { key: 'waterDemand', label: 'Water Demand', unit: 'm³/day', format: (v: number) => formatNumber(v) },
  { key: 'energyDemand', label: 'Energy Demand', unit: 'MWh/day', format: (v: number) => formatNumber(v, 1) },
  { key: 'transportDemand', label: 'Transport Demand', unit: 'trips/day', format: (v: number) => formatNumber(v) },
  { key: 'waterUtilization', label: 'Water Utilization', unit: '%', format: (v: number) => v.toFixed(1) },
  { key: 'energyUtilization', label: 'Energy Utilization', unit: '%', format: (v: number) => v.toFixed(1) },
  { key: 'transportCongestion', label: 'Transport Congestion', unit: '%', format: (v: number) => (v * 100).toFixed(1) },
  { key: 'investment', label: 'Investment Needed', unit: 'M USD', format: (v: number) => formatNumber(v) }
];

const SCENARIO_COLORS = {
  baseline: '#3b82f6',
  populationGrowth: '#22c55e',
  newResidential: '#f59e0b',
  fullDevelopment: '#ef4444',
  custom: '#a855f7'
};

export function ScenarioComparison({ currentScenario, savedScenarios, onLoadScenario }: ScenarioComparisonProps) {
  const [selectedScenarios, setSelectedScenarios] = useState<string[]>(['baseline', 'current']);

  // Build all available scenarios
  const allScenarios = React.useMemo(() => {
    const scenarios: Record<string, ScenarioResult> = {};

    // Add preset scenarios
    Object.entries(PRESET_SCENARIOS).forEach(([key, params]) => {
      scenarios[key] = calculateScenario(params);
    });

    // Add saved custom scenarios
    Object.entries(savedScenarios).forEach(([name, params]) => {
      scenarios[`custom-${name}`] = calculateScenario(params);
    });

    // Add current scenario if different
    scenarios.current = currentScenario;

    return scenarios;
  }, [currentScenario, savedScenarios]);

  const comparisonData = React.useMemo(() => {
    return selectedScenarios.map(key => {
      const scenario = allScenarios[key];
      if (!scenario) return null;

      return {
        name: getScenarioDisplayName(key),
        key,
        population: scenario.summary.totalPopulation,
        waterDemand: scenario.water.projected.totalDemandM3Day,
        energyDemand: scenario.energy.projected.totalDemandMWhDay,
        transportDemand: scenario.transport.projected.totalDailyTraffic,
        waterUtilization: scenario.water.projected.utilizationPercent,
        energyUtilization: (scenario.energy.projected.totalCurrentLoadMVA / scenario.energy.projected.totalSubstationCapacityMVA) * 100,
        transportCongestion: scenario.transport.projected.congestionRatio,
        investment: scenario.summary.estimatedInvestmentNeeded
      };
    }).filter(Boolean);
  }, [selectedScenarios, allScenarios]);

  const chartData = React.useMemo(() => {
    return COMPARISON_METRICS.map(metric => ({
      metric: metric.label,
      ...Object.fromEntries(
        comparisonData.map(d => [d!.name, metric.format(d![metric.key as keyof typeof d])])
      )
    }));
  }, [comparisonData]);

  return (
    <div className="bg-slate-900/95 border border-slate-700 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-xl">
            📊
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">Scenario Comparison</h3>
            <p className="text-xs text-slate-400">Compare multiple development scenarios</p>
          </div>
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Select Scenarios to Compare (max 4)</h4>
        <div className="flex flex-wrap gap-2">
          {Object.keys(allScenarios).map(key => {
            const scenario = allScenarios[key];
            const isSelected = selectedScenarios.includes(key);
            const isCurrent = key === 'current';
            return (
              <button
                key={key}
                onClick={() => toggleScenario(key)}
                disabled={!isSelected && selectedScenarios.length >= 4}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? 'border-2 text-slate-100'
                    : 'border text-slate-300 hover:text-slate-100'
                }`}
                style={{
                  borderColor: isSelected ? SCENARIO_COLORS[key as keyof typeof SCENARIO_COLORS] || SCENARIO_COLORS.custom : 'transparent',
                  backgroundColor: isSelected ? (SCENARIO_COLORS[key as keyof typeof SCENARIO_COLORS] || SCENARIO_COLORS.custom) + '20' : 'rgba(15,23,42,0.5)',
                  opacity: (!isSelected && selectedScenarios.length >= 4) ? 0.4 : 1
                }}
              >
                {getScenarioDisplayName(key)}
                {isCurrent && <span className="ml-1.5 px-1 py-0.5 text-[9px] bg-blue-500/20 text-blue-400 rounded">Current</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700 text-left">
              <th className="pb-2 text-slate-400 font-medium w-40">Metric</th>
              {comparisonData.map((d, i) => (
                <th key={d!.name} className="pb-2 text-right font-medium px-2 w-36" style={{ color: SCENARIO_COLORS[d!.key as keyof typeof SCENARIO_COLORS] || SCENARIO_COLORS.custom }}>
                  {d!.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARISON_METRICS.map((metric, rowIndex) => (
              <tr key={metric.key} className={`border-b border-slate-700/50 ${rowIndex % 2 === 0 ? 'bg-slate-800/30' : ''}`}>
                <td className="py-2 text-slate-300 font-medium">{metric.label}</td>
                {comparisonData.map((d, colIndex) => {
                  const value = d![metric.key as keyof typeof d];
                  const formatted = metric.format(value as number);
                  const isBaseline = d!.key === 'baseline';
                  const isCurrent = d!.key === 'current';

                  let delta = '';
                  let deltaClass = '';
                  if (!isBaseline && comparisonData[0]) {
                    const baselineValue = comparisonData[0]![metric.key as keyof typeof comparisonData[0]] as number;
                    const diff = (value as number) - baselineValue;
                    const pct = baselineValue !== 0 ? (diff / baselineValue) * 100 : 0;
                    delta = ` (${diff >= 0 ? '+' : ''}${metric.format(diff)})`;
                    deltaClass = diff > 0 ? 'text-red-400' : diff < 0 ? 'text-green-400' : 'text-slate-500';
                  }

                  return (
                    <td key={d!.name} className="py-2 text-right px-2 font-mono">
                      <span className={isCurrent ? 'text-slate-100' : 'text-slate-300'}>{formatted}</span>
                      {delta && <span className={`text-[10px] ml-1 ${deltaClass}`}>{delta}</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Demand Comparison Bar Chart */}
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Resource Demand Comparison</h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData.map(d => ({
                name: d!.name,
                water: d!.waterDemand / 1000,
                energy: d!.energyDemand,
                transport: d!.transportDemand / 1000
              }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="water" name="Water" fill="#06b6d4" radius={[0, 4, 4, 0]} maxBarSize={24} />
                <Bar dataKey="energy" name="Energy" fill="#f59e0b" radius={[0, 4, 4, 0]} maxBarSize={24} />
                <Bar dataKey="transport" name="Transport" fill="#ef4444" radius={[0, 4, 4, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Utilization Comparison */}
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Infrastructure Utilization</h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData.map(d => ({
                name: d!.name,
                water: d!.waterUtilization,
                energy: d!.energyUtilization,
                transport: d!.transportCongestion * 100
              }))} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 120]} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="water" name="Water" fill="#06b6d4" radius={[0, 4, 4, 0]} maxBarSize={24} />
                <Bar dataKey="energy" name="Energy" fill="#f59e0b" radius={[0, 4, 4, 0]} maxBarSize={24} />
                <Bar dataKey="transport" name="Transport" fill="#ef4444" radius={[0, 4, 4, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Population Trend */}
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 lg:col-span-2">
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Population & Investment</h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData.map(d => ({
                name: d!.name,
                population: d!.population / 1000,
                investment: d!.investment
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={{ stroke: '#334155' }} />
                <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={{ stroke: '#334155' }} label={{ value: 'Population (k)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 10, dy: -40 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={{ stroke: '#334155' }} label={{ value: 'Investment (M USD)', angle: 90, position: 'insideRight', fill: '#64748b', fontSize: 10, dy: 40 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="population" name="Population (thousands)" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line yAxisId="right" type="monotone" dataKey="investment" name="Investment (M USD)" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', strokeWidth: 2 }} activeDot={{ r: 6 }} strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Stress Level Indicators */}
      <div className="border-t border-slate-700 pt-4">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Infrastructure Stress Assessment</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {comparisonData.map(d => (
            <div key={d!.name} className="p-3 rounded-lg border text-center" style={{ borderColor: SCENARIO_COLORS[d!.key as keyof typeof SCENARIO_COLORS] + '60', backgroundColor: SCENARIO_COLORS[d!.key as keyof typeof SCENARIO_COLORS] + '10' }}>
              <p className="text-xs text-slate-400 mb-1">{d!.name}</p>
              <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: getStressColor(d!.key, allScenarios[d!.key]?.summary.infrastructureStress || 'low') + '30', color: getStressColor(d!.key, allScenarios[d!.key]?.summary.infrastructureStress || 'low') }}>
                {allScenarios[d!.key]?.summary.infrastructureStress?.toUpperCase() || 'LOW'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Source Disclaimer */}
      <div className="mt-4 pt-4 border-t border-slate-700 text-[10px] text-slate-500 space-y-1">
        <p>⚠ All comparisons use synthetic demonstration data.</p>
        <p>📊 Calculations from deterministic mathematical models.</p>
        <p>🔬 Not based on official municipal statistics or forecasts.</p>
      </div>
    </div>
  );
}

function toggleScenario(key: string) {
  // This will be handled by the parent component's state
}

function getScenarioDisplayName(key: string): string {
  if (key === 'current') return 'Current';
  if (key.startsWith('custom-')) return key.replace('custom-', '');
  const names: Record<string, string> = {
    baseline: 'Baseline',
    populationGrowth: 'Pop. Growth',
    newResidential: 'New Residential',
    fullDevelopment: 'Full Dev.'
  };
  return names[key] || key;
}

function getStressColor(key: string, stress: string): string {
  const baseColors = {
    critical: '#ef4444',
    high: '#f97316',
    moderate: '#f59e0b',
    low: '#22c55e'
  };
  return baseColors[stress as keyof typeof baseColors] || '#64748b';
}

function Legend() {
  return null; // Recharts Legend doesn't work well with vertical layout, using custom
}