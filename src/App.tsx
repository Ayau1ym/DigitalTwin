// Qyzylorda Digital Twin - Main Application Component

import React, { useState, useCallback, useMemo } from 'react';
import { MapView } from './components/MapView';
import { SystemIndicators } from './components/SystemIndicators';
import { InfoPanel } from './components/InfoPanel';
import { ScenarioBuilder } from './components/ScenarioBuilder';
import { ScenarioComparison } from './components/ScenarioComparison';
import { WarningPanel } from './components/WarningPanel';
import type { GeoFeature, District, LayerKey } from './data/kyzylorda-data';
import { LAYER_METADATA, BASELINE_METRICS } from './data/kyzylorda-data';
import type { ScenarioResult, ScenarioParameters } from './data/scenario-engine';
import { DEFAULT_PARAMETERS, calculateScenario } from './data/scenario-engine';

function App() {
  // Map state
  const [activeLayers, setActiveLayers] = useState<Set<LayerKey>>(new Set(['districts', 'transport', 'publicTransport', 'water', 'energy', 'facilities']));
  const [selectedFeature, setSelectedFeature] = useState<GeoFeature | District | null>(null);

  // Scenario state
  const [currentScenario, setCurrentScenario] = useState<ScenarioResult>(() => calculateScenario(DEFAULT_PARAMETERS));
  const [savedScenarios, setSavedScenarios] = useState<Record<string, ScenarioParameters>>({});
  const [comparisonScenarios, setComparisonScenarios] = useState<string[]>(['baseline', 'current']);

  // UI state
  const [sidebarTab, setSidebarTab] = useState<'indicators' | 'scenario' | 'comparison'>('indicators');
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  // Handlers
  const handleFeatureClick = useCallback((feature: GeoFeature | District) => {
    setSelectedFeature(feature);
  }, []);

  const handleMapClick = useCallback(() => {
    setSelectedFeature(null);
  }, []);

  const handleLayerToggle = useCallback((layer: LayerKey) => {
    setActiveLayers(prev => {
      const next = new Set(prev);
      if (next.has(layer)) {
        next.delete(layer);
      } else {
        next.add(layer);
      }
      return next;
    });
  }, []);

  const handleScenarioChange = useCallback((scenario: ScenarioResult) => {
    setCurrentScenario(scenario);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentScenario(calculateScenario(DEFAULT_PARAMETERS));
  }, []);

  const handleSaveScenario = useCallback((name: string, params: ScenarioParameters) => {
    setSavedScenarios(prev => ({ ...prev, [name]: params }));
  }, []);

  const handleLoadScenario = useCallback((params: ScenarioParameters) => {
    setCurrentScenario(calculateScenario(params));
  }, []);

  // Keyboard shortcut to close panel
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedFeature(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Global Styles - Injected via useEffect in production, here using a style tag workaround */}
      <style dangerouslySetInnerHTML={{ __html: `
        .leaflet-popup-custom .leaflet-popup-content-wrapper {
          background: #0f172a !important;
          border-radius: 12px !important;
          box-shadow: 0 20px 40px rgba(0,0,0,0.5) !important;
          border: 1px solid #334155 !important;
          padding: 0 !important;
        }
        .leaflet-popup-custom .leaflet-popup-content {
          margin: 0 !important;
          width: auto !important;
        }
        .leaflet-popup-custom .leaflet-popup-tip {
          background: #0f172a !important;
          border: 1px solid #334155 !important;
        }
        .leaflet-container {
          background: #020617 !important;
        }
        .leaflet-tile-pane img {
          filter: brightness(0.9) contrast(1.1);
        }
        @keyframes slide-in {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-slide-in { animation: slide-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.15s ease-out; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #475569; }
      `}} />

      {/* Top Header Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-4 py-3">
        <div className="max-w-full mx-auto flex items-center justify-between gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-xl shadow-lg">
              🏙️
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-100 tracking-tight">QYZYLORDA DIGITAL TWIN</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider">Kazakhstan • Interactive Urban Systems Model</p>
            </div>
          </div>

          {/* System Status Badges */}
          <div className="flex items-center gap-2 hidden sm:flex">
            <StatusBadge
              label="Transport"
              value={`${(currentScenario.transport.projected.congestionRatio * 100).toFixed(0)}%`}
              color="#ef4444"
              status={currentScenario.transport.projected.congestionRatio > 0.9 ? 'critical' : currentScenario.transport.projected.congestionRatio > 0.8 ? 'warning' : 'ok'}
            />
            <StatusBadge
              label="Water"
              value={`${currentScenario.water.projected.utilizationPercent.toFixed(0)}%`}
              color="#06b6d4"
              status={currentScenario.water.projected.utilizationPercent > 90 ? 'critical' : currentScenario.water.projected.utilizationPercent > 80 ? 'warning' : 'ok'}
            />
            <StatusBadge
              label="Energy"
              value={`${((currentScenario.energy.projected.totalCurrentLoadMVA / currentScenario.energy.projected.totalSubstationCapacityMVA) * 100).toFixed(0)}%`}
              color="#f59e0b"
              status={(currentScenario.energy.projected.totalCurrentLoadMVA / currentScenario.energy.projected.totalSubstationCapacityMVA) > 0.9 ? 'critical' : (currentScenario.energy.projected.totalCurrentLoadMVA / currentScenario.energy.projected.totalSubstationCapacityMVA) > 0.8 ? 'warning' : 'ok'}
            />
          </div>

          {/* Right Panel Toggle */}
          <button
            onClick={() => setRightPanelOpen(!rightPanelOpen)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 transition-colors lg:hidden"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="pt-14 h-[calc(100vh-3.5rem)] flex overflow-hidden">
        {/* Left Sidebar - Collapsible */}
        <aside className={`fixed left-0 top-14 bottom-0 z-30 bg-slate-950/95 backdrop-blur-sm border-r border-slate-800 transition-all duration-300 flex flex-col ${rightPanelOpen ? 'w-80 lg:w-80' : 'w-16'}`}>
          {/* Tab Navigation */}
          <nav className="flex border-b border-slate-800 px-2 py-2" role="tablist">
            {[
              { id: 'indicators', label: 'Indicators', icon: '📊', short: '📊' },
              { id: 'scenario', label: 'Scenario', icon: '🧪', short: '🧪' },
              { id: 'comparison', label: 'Compare', icon: '📈', short: '📈' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSidebarTab(tab.id as typeof sidebarTab)}
                role="tab"
                aria-selected={sidebarTab === tab.id}
                className={`flex-1 flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-all ${sidebarTab === tab.id ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'}`}
              >
                <span className={rightPanelOpen ? 'hidden' : 'block'}>{tab.short}</span>
                <span className={rightPanelOpen ? 'block' : 'hidden'}>{tab.icon}</span>
                {rightPanelOpen && <span className="text-[10px] font-medium">{tab.label}</span>}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-3 space-y-4" style={{ minWidth: rightPanelOpen ? '280px' : '64px' }}>
            {sidebarTab === 'indicators' && (
              <SystemIndicators
                baseline={BASELINE_METRICS}
                scenario={currentScenario}
                showComparison={true}
              />
            )}
            {sidebarTab === 'scenario' && (
              <ScenarioBuilder
                currentScenario={currentScenario}
                onScenarioChange={handleScenarioChange}
                onReset={handleReset}
                onSaveScenario={handleSaveScenario}
                savedScenarios={savedScenarios}
              />
            )}
            {sidebarTab === 'comparison' && (
              <ScenarioComparison
                currentScenario={currentScenario}
                savedScenarios={savedScenarios}
                onLoadScenario={handleLoadScenario}
              />
            )}

            {/* Layer Controls - Always visible at bottom */}
            <div className="pt-4 border-t border-slate-800">
              <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">Map Layers</h4>
              <div className="space-y-1.5">
                {Object.entries(LAYER_METADATA).map(([key, meta]) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 cursor-pointer group"
                    style={{ opacity: rightPanelOpen ? 1 : 0, pointerEvents: rightPanelOpen ? 'auto' : 'none' }}
                  >
                    <input
                      type="checkbox"
                      checked={activeLayers.has(key as LayerKey)}
                      onChange={() => handleLayerToggle(key as LayerKey)}
                      className="w-4 h-4 accent-[inherit] rounded border-slate-600 bg-slate-800"
                      style={{ accentColor: meta.color }}
                    />
                    {rightPanelOpen && (
                      <>
                        <span className="w-3 h-3 rounded" style={{ backgroundColor: meta.color }}></span>
                        <span className="text-sm text-slate-300 group-hover:text-slate-100">{meta.label}</span>
                      </>
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Map Area */}
        <main className="flex-1 relative" style={{ marginLeft: rightPanelOpen ? '320px' : '64px' }}>
          <MapView
            activeLayers={activeLayers}
            selectedFeature={selectedFeature}
            onFeatureClick={handleFeatureClick}
            onMapClick={handleMapClick}
          />

          {/* Warning Panel - Bottom overlay on map */}
          <div className="absolute bottom-4 left-4 right-4 z-20 max-w-4xl mx-auto" style={{ left: rightPanelOpen ? '320px' : '64px', right: '4px' }}>
            <WarningPanel warnings={currentScenario.warnings} />
          </div>
        </main>

        {/* Right Panel - Info Panel */}
        {selectedFeature && (
          <InfoPanel
            feature={selectedFeature}
            scenario={currentScenario}
            onClose={() => setSelectedFeature(null)}
          />
        )}
      </div>

      {/* Footer Disclaimer */}
      <footer className="fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-sm border-t border-slate-800 px-4 py-2 text-[10px] text-slate-500" style={{ left: rightPanelOpen ? '320px' : '64px' }}>
        <div className="max-w-full mx-auto flex items-center justify-between gap-4 flex-wrap">
          <span>🏙️ Qyzylorda Digital Twin v1.0 — Prototype</span>
          <span>All data synthetic • Not for official use • Model-generated estimates</span>
          <span>44.8039°N, 65.5079°E</span>
        </div>
      </footer>
    </div>
  );
}

function StatusBadge({ label, value, color, status }: { label: string; value: string; color: string; status: 'ok' | 'warning' | 'critical' }) {
  const statusColors = {
    ok: 'bg-green-500/20 text-green-400 border-green-500/30',
    warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    critical: 'bg-red-500/20 text-red-400 border-red-500/30'
  };

  return (
    <div className={`px-2 py-1 rounded-lg border text-xs font-mono ${statusColors[status]}`}>
      <span className="text-[9px] text-slate-400 mr-1">{label}</span>
      <span>{value}</span>
    </div>
  );
}

export default App;