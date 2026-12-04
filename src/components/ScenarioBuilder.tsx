// Qyzylorda Digital Twin - Scenario Builder Component
// Interactive scenario configuration with real-time calculations

import { useState, useEffect, useCallback } from 'react';
import type { ScenarioParameters, ScenarioResult } from '../data/scenario-engine';
import { DEFAULT_PARAMETERS, PRESET_SCENARIOS, calculateScenario, formatNumber } from '../data/scenario-engine';

interface ScenarioBuilderProps {
  currentScenario: ScenarioResult;
  onScenarioChange: (scenario: ScenarioResult) => void;
  onReset: () => void;
  onSaveScenario: (name: string, params: ScenarioParameters) => void;
  savedScenarios: Record<string, ScenarioParameters>;
}

export function ScenarioBuilder({
  currentScenario,
  onScenarioChange,
  onReset,
  onSaveScenario,
  savedScenarios
}: ScenarioBuilderProps) {
  const [params, setParams] = useState<ScenarioParameters>(DEFAULT_PARAMETERS);
  const [activePreset, setActivePreset] = useState<string>('baseline');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState('');

  // Update params when currentScenario changes (e.g., from preset selection)
  useEffect(() => {
    if (currentScenario.parameters) {
      setParams(currentScenario.parameters);
      // Find matching preset
      const presetKey = Object.entries(PRESET_SCENARIOS).find(
        ([, v]) => JSON.stringify(v) === JSON.stringify(currentScenario.parameters)
      )?.[0];
      setActivePreset(presetKey || 'custom');
    }
  }, [currentScenario]);

  // Recalculate scenario when params change
  useEffect(() => {
    const scenario = calculateScenario(params);
    onScenarioChange(scenario);
  }, [params, onScenarioChange]);

  const handleParamChange = useCallback((key: keyof ScenarioParameters, value: number | boolean) => {
    setParams(prev => ({ ...prev, [key]: value }));
    setActivePreset('custom');
  }, []);

  const handlePresetSelect = useCallback((presetKey: string) => {
    if (PRESET_SCENARIOS[presetKey]) {
      setParams(PRESET_SCENARIOS[presetKey]);
      setActivePreset(presetKey);
    }
  }, []);

  const handleReset = useCallback(() => {
    setParams(DEFAULT_PARAMETERS);
    setActivePreset('baseline');
    onReset();
  }, [onReset]);

  const handleSave = useCallback(() => {
    if (saveName.trim()) {
      onSaveScenario(saveName.trim(), params);
      setShowSaveDialog(false);
      setSaveName('');
    }
  }, [saveName, params, onSaveScenario]);

  return (
    <div className="bg-slate-900/95 border border-slate-700 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-xl">
            🧪
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">Scenario Builder</h3>
            <p className="text-xs text-slate-400">Configure urban development parameters</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
        >
          Reset to Baseline
        </button>
      </div>

      {/* Preset Scenarios */}
      <div className="space-y-2">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Quick Scenarios</h4>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(PRESET_SCENARIOS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => handlePresetSelect(key)}
              className={`px-3 py-2 rounded-lg text-left text-sm border transition-all ${
                activePreset === key
                  ? 'border-blue-500 bg-blue-500/10 text-slate-100'
                  : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
              }`}
            >
              <div className="font-medium">{getPresetLabel(key)}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{getPresetDescription(key)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Parameter Controls */}
      <div className="space-y-4 border-t border-slate-700 pt-4">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Parameters</h4>

        {/* Population Growth */}
        <ParameterSlider
          label="Population Growth"
          description="Percentage change in total city population"
          value={params.populationGrowthPercent}
          min={-20}
          max={50}
          step={1}
          unit="%"
          onChange={(v) => handleParamChange('populationGrowthPercent', v)}
          color="#3b82f6"
        />

        {/* New Residential Development */}
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-medium text-slate-100">New Residential Development</p>
              <p className="text-xs text-slate-400">Planned housing areas and population</p>
            </div>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-900/20 px-2 py-0.5 rounded">
              +{formatNumber(params.newResidentialPopulation)} people
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ParameterInput
              label="Area (hectares)"
              value={params.newResidentialHectares}
              min={0}
              max={500}
              step={1}
              onChange={(v) => handleParamChange('newResidentialHectares', v)}
            />
            <ParameterInput
              label="Population"
              value={params.newResidentialPopulation}
              min={0}
              max={50000}
              step={100}
              onChange={(v) => handleParamChange('newResidentialPopulation', v)}
            />
          </div>
        </div>

        {/* Demand Multipliers */}
        <div className="grid grid-cols-3 gap-3">
          <ParameterSlider
            label="Transport Demand"
            description="Mobility demand multiplier"
            value={params.transportDemandMultiplier}
            min={0.5}
            max={2.0}
            step={0.05}
            unit="×"
            onChange={(v) => handleParamChange('transportDemandMultiplier', v)}
            color="#ef4444"
          />
          <ParameterSlider
            label="Water Demand"
            description="Water consumption multiplier"
            value={params.waterDemandMultiplier}
            min={0.5}
            max={2.0}
            step={0.05}
            unit="×"
            onChange={(v) => handleParamChange('waterDemandMultiplier', v)}
            color="#06b6d4"
          />
          <ParameterSlider
            label="Energy Demand"
            description="Energy consumption multiplier"
            value={params.energyDemandMultiplier}
            min={0.5}
            max={2.0}
            step={0.05}
            unit="×"
            onChange={(v) => handleParamChange('energyDemandMultiplier', v)}
            color="#f59e0b"
          />
        </div>

        {/* Development Toggles */}
        <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
          <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Major Development Projects</h4>
          <div className="grid grid-cols-2 gap-3">
            <ToggleOption
              label="Industrial Expansion Zone"
              description="+3,500 jobs, +2,800 m³/day water, +180 MWh/day energy"
              checked={params.industrialExpansion}
              onChange={(v) => handleParamChange('industrialExpansion', v)}
              color="#6b7280"
            />
            <ToggleOption
              label="Commercial Center"
              description="+25,000 daily visitors, +650 m³/day water, +95 MWh/day energy"
              checked={params.commercialCenter}
              onChange={(v) => handleParamChange('commercialCenter', v)}
              color="#f43f5e"
            />
          </div>
        </div>
      </div>

      {/* Save Scenario */}
      <div className="border-t border-slate-700 pt-4 space-y-3">
        <button
          onClick={() => setShowSaveDialog(true)}
          className="w-full px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 text-white font-medium rounded-lg hover:from-violet-700 hover:to-blue-700 transition-all"
        >
          Save Current Scenario
        </button>
        {Object.keys(savedScenarios).length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-slate-400">Saved Scenarios</p>
            {Object.entries(savedScenarios).map(([name, savedParams]) => (
              <button
                key={name}
                onClick={() => { handlePresetSelect('custom'); onSaveScenario(name, savedParams); }}
                className="w-full px-3 py-2 text-left text-sm bg-slate-800/50 border border-slate-700 rounded-lg hover:border-slate-600 transition-colors flex items-center justify-between"
              >
                <span className="text-slate-100">{name}</span>
                <span className="text-[10px] text-slate-500">Custom</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Save Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowSaveDialog(false)}>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <h4 className="font-semibold text-slate-100 mb-4">Save Scenario</h4>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Enter scenario name..."
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none mb-4"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="px-4 py-2 text-slate-300 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!saveName.trim()}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ParameterSlider({
  label,
  description,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  color
}: {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  color: string;
}) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="font-medium text-slate-100">{label}</p>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
        <span className="text-sm font-mono text-slate-100 px-2 py-0.5 rounded bg-slate-900 border border-slate-700"
              style={{ borderColor: color + '60' }}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 appearance-none bg-slate-700 rounded-lg accent-[inherit]"
        style={{ accentColor: color }}
      />
      <div className="flex justify-between text-[10px] text-slate-500 mt-1">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function ParameterInput({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">{label}</label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none text-sm"
      />
    </div>
  );
}

function ToggleOption({
  label,
  description,
  checked,
  onChange,
  color
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  color: string;
}) {
  return (
    <label className="relative flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer"
         style={{
           borderColor: checked ? color : 'transparent',
           backgroundColor: checked ? color + '10' : 'rgba(15,23,42,0.5)'
         }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 mt-0.5 accent-[inherit] cursor-pointer"
        style={{ accentColor: color }}
      />
      <div className="flex-1">
        <p className="font-medium text-sm text-slate-100">{label}</p>
        <p className="text-[10px] text-slate-400 mt-0.5">{description}</p>
      </div>
    </label>
  );
}

function getPresetLabel(key: string): string {
  const labels: Record<string, string> = {
    baseline: 'Current City',
    populationGrowth: 'Population Growth',
    newResidential: 'New Residential',
    fullDevelopment: 'Full Development'
  };
  return labels[key] || key;
}

function getPresetDescription(key: string): string {
  const descriptions: Record<string, string> = {
    baseline: 'Baseline modeled city',
    populationGrowth: '+15% population',
    newResidential: '+15K residents, 120 ha',
    fullDevelopment: '+25% pop, all projects'
  };
  return descriptions[key] || '';
}