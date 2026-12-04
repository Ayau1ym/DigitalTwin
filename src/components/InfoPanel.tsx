// Qyzylorda Digital Twin - Info Panel Component
// Displays detailed information when a map feature is selected

import type { GeoFeature, District } from '../data/kyzylorda-data';
import type { ScenarioResult } from '../data/scenario-engine';
import { formatNumber } from '../data/scenario-engine';

interface InfoPanelProps {
  feature: GeoFeature | District | null;
  scenario?: ScenarioResult;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  road: 'Road Infrastructure',
  bridge: 'Bridge',
  bus_route: 'Public Transport Route',
  water_intake: 'Water Intake Station',
  water_treatment: 'Water Treatment Plant',
  pump_station: 'Pumping Station',
  reservoir: 'Water Reservoir',
  water_zone: 'Water Distribution Zone',
  substation: 'Electrical Substation',
  power_plant: 'Power Plant',
  energy_zone: 'Energy Distribution Zone',
  hospital: 'Hospital',
  university: 'University',
  market: 'Market',
  industrial: 'Industrial Zone',
  development_zone: 'Development Zone',
  district: 'Administrative District'
};

const CATEGORY_ICONS: Record<string, string> = {
  road: '🛣️',
  bridge: '🌉',
  bus_route: '🚌',
  water_intake: '💧',
  water_treatment: '🏭',
  pump_station: '⚙️',
  reservoir: '🏞️',
  water_zone: '📍',
  substation: '⚡',
  power_plant: '🏭',
  energy_zone: '📍',
  hospital: '🏥',
  university: '🎓',
  market: '🏪',
  industrial: '🏭',
  development_zone: '🚧',
  district: '🏘️'
};

const SOURCE_COLORS: Record<string, string> = {
  verified: 'text-green-400 bg-green-900/30',
  synthetic: 'text-amber-400 bg-amber-900/30',
  'model-generated': 'text-blue-400 bg-blue-900/30'
};

function PropertyRow({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-slate-700/50 last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-slate-100 font-mono text-sm text-right max-w-[60%] truncate ml-2">
        {value}{unit ? ` ${unit}` : ''}
      </span>
    </div>
  );
}

function PropertyGrid({ properties, exclude = [] }: { properties: Record<string, unknown>; exclude?: string[] }) {
  const entries = Object.entries(properties).filter(([key]) => !exclude.includes(key));
  if (entries.length === 0) return null;

  return (
    <div className="space-y-0">
      {entries.map(([key, value]) => {
        const label = key
          .replace(/([A-Z])/g, ' $1')
          .replace(/_/g, ' ')
          .replace(/^\w/, c => c.toUpperCase());
        let displayValue: string | number = '';
        let unit = '';
        if (typeof value === 'number') {
          displayValue = value;
          if (key.includes('M3Day') || key.includes('M3') || key.includes('m3')) {
            displayValue = formatNumber(value);
            unit = 'm3/day';
          } else if (key.includes('MWhDay') || key.includes('MWh')) {
            displayValue = formatNumber(value, 1);
            unit = 'MWh/day';
          } else if (key.includes('MW') || key.includes('MVA') || key.includes('Kw') || key.includes('kW')) {
            displayValue = formatNumber(value);
            unit = key.includes('MVA') ? 'MVA' : 'MW';
          } else if (key.includes('Km') || key.includes('km') || key.includes('Length')) {
            displayValue = formatNumber(value, 1);
            unit = 'km';
          } else if (key.includes('Percent') || key.includes('percent') || key.includes('Ratio')) {
            displayValue = value.toFixed(1);
            unit = '%';
          } else if (key.includes('Bar') || key.includes('Pressure')) {
            displayValue = value.toFixed(1);
            unit = 'bar';
          } else if (key.includes('Hectares') || key.includes('hectares') || key.includes('Area')) {
            displayValue = formatNumber(value);
            unit = 'ha';
          } else if (key.includes('Population') || key.includes('population') || key.includes('Ridership') || key.includes('Visitors') || key.includes('Employees') || key.includes('Staff') || key.includes('Beds') || key.includes('Students') || key.includes('Vendors') || key.includes('Enterprises')) {
            displayValue = formatNumber(value);
          } else {
            displayValue = formatNumber(value);
          }
        } else if (Array.isArray(value)) {
          displayValue = value.join(', ');
        }
        return (
          <PropertyRow key={key} label={label} value={displayValue} unit={unit} />
        );
      })}
    </div>
  );
}

export function InfoPanel({ feature, scenario, onClose }: InfoPanelProps) {
  if (!feature) return null;

  const isDistrict = 'nameKz' in feature && 'bounds' in feature;
  const category = isDistrict ? 'district' : feature.category;
  const categoryLabel = CATEGORY_LABELS[category] || category;
  const categoryIcon = CATEGORY_ICONS[category] || '📍';
  const sourceClass = SOURCE_COLORS[feature.source] || 'text-slate-400 bg-slate-900/30';

  // Get scenario-specific data for this feature
  const scenarioData = scenario && !isDistrict ? getScenarioDataForFeature(feature, scenario) : null;

  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col h-[85vh] ml-auto mr-4 mt-4 mb-4 animate-slide-in">
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-slate-700 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-2xl">
              {categoryIcon}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">{feature.name}</h3>
              {'nameKz' in feature && feature.nameKz && (
                <p className="text-xs text-slate-400">{feature.nameKz}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {categoryLabel}
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${sourceClass}`}>
                  {feature.source} • {'confidence' in feature ? feature.confidence : 'N/A'} confidence
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-100"
            aria-label="Close panel"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Coordinates */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
            <h4 className="font-medium text-slate-300 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Coordinates
            </h4>
            <div className="font-mono text-sm text-slate-100 flex items-center gap-3">
              <span>Lat: <span className="text-cyan-400">{'coordinates' in feature ? feature.coordinates.lat.toFixed(6) : feature.center.lat.toFixed(6)}</span></span>
              <span>Lng: <span className="text-cyan-400">{'coordinates' in feature ? feature.coordinates.lng.toFixed(6) : feature.center.lng.toFixed(6)}</span></span>
            </div>
          </div>

          {/* Key Indicators */}
          {scenarioData && (
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
              <h4 className="font-medium text-slate-300 mb-2 flex items-center gap-2">
                <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Scenario Indicators
              </h4>
              <PropertyGrid properties={scenarioData} />
            </div>
          )}

          {/* All Properties */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
            <h4 className="font-medium text-slate-300 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Properties
            </h4>
            <PropertyGrid
              properties={isDistrict ? {
                population: feature.population,
                areaKm2: feature.areaKm2,
                centerLat: feature.center.lat,
                centerLng: feature.center.lng
              } : feature.properties}
            />
          </div>

          {/* Connected Systems */}
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
            <h4 className="font-medium text-slate-300 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Connected Systems
            </h4>
            <div className="flex flex-wrap gap-2">
              {getConnectedSystems(category).map(sys => (
                <span
                  key={sys}
                  className="px-2.5 py-1 text-xs rounded-full border font-medium"
                  style={{
                    backgroundColor: getSystemColor(sys) + '20',
                    borderColor: getSystemColor(sys) + '60',
                    color: getSystemColor(sys)
                  }}
                >
                  {sys}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-700 bg-slate-950/50 text-center">
          <p className="text-[10px] text-slate-500">
            Click outside or press ESC to close
          </p>
        </div>
      </div>
    </div>
  );
}

function getScenarioDataForFeature(feature: GeoFeature, scenario: ScenarioResult): Record<string, unknown> | null {
  const data: Record<string, unknown> = {};

  if (feature.category === 'road' || feature.category === 'bridge') {
    const roadResult = scenario.transport.byRoad.find(r => r.id === feature.id);
    if (roadResult) {
      data.baselineTraffic = roadResult.baselineTraffic;
      data.projectedTraffic = roadResult.projectedTraffic;
      data.capacity = roadResult.capacity;
      data.baselineCongestion = (roadResult.baselineCongestion * 100).toFixed(1) + '%';
      data.projectedCongestion = (roadResult.projectedCongestion * 100).toFixed(1) + '%';
      data.trafficChange = roadResult.projectedTraffic - roadResult.baselineTraffic;
    }
  } else if (feature.category === 'bus_route') {
    // Route-level projections would need more granular model
    data.baselineRidership = feature.properties.dailyRidership;
    const factor = scenario.transport.projected.publicTransportRidership / scenario.transport.baseline.publicTransportRidership;
    data.projectedRidership = Math.round((feature.properties.dailyRidership as number) * factor);
  } else if (feature.category === 'water_zone') {
    const zoneResult = scenario.water.byZone.find(z => z.id === feature.id);
    if (zoneResult) {
      data.baselineDemand = zoneResult.baselineDemand;
      data.projectedDemand = zoneResult.projectedDemand;
      data.capacity = zoneResult.capacity;
      data.baselineUtilization = zoneResult.baselineUtilization.toFixed(1) + '%';
      data.projectedUtilization = zoneResult.projectedUtilization.toFixed(1) + '%';
    }
  } else if (feature.category === 'energy_zone') {
    const zoneResult = scenario.energy.byZone.find(z => z.id === feature.id);
    if (zoneResult) {
      data.baselineDemand = zoneResult.baselineDemand;
      data.projectedDemand = zoneResult.projectedDemand;
      data.substationCapacity = zoneResult.substationCapacity;
      data.baselineLoad = zoneResult.baselineLoad;
      data.projectedLoad = zoneResult.projectedLoad;
      data.baselineUtilization = zoneResult.baselineUtilization.toFixed(1) + '%';
      data.projectedUtilization = zoneResult.projectedUtilization.toFixed(1) + '%';
    }
  } else if (['water_intake', 'water_treatment', 'pump_station', 'reservoir'].includes(feature.category)) {
    // System-level water indicators
    data.systemDemand = scenario.water.projected.totalDemandM3Day;
    data.systemCapacity = scenario.water.projected.totalCapacityM3Day;
    data.systemUtilization = scenario.water.projected.utilizationPercent.toFixed(1) + '%';
    data.reservoirLevel = scenario.water.projected.reservoirLevelPercent.toFixed(1) + '%';
  } else if (['substation', 'power_plant'].includes(feature.category)) {
    data.systemDemand = scenario.energy.projected.totalDemandMWhDay;
    data.systemGeneration = scenario.energy.projected.totalCurrentGenerationMW;
    data.systemCapacity = scenario.energy.projected.totalGenerationCapacityMW;
    data.substationLoad = scenario.energy.projected.totalCurrentLoadMVA;
    data.substationCapacity = scenario.energy.projected.totalSubstationCapacityMVA;
    data.peakDemand = scenario.energy.projected.peakDemandMW;
  }

  return Object.keys(data).length > 0 ? data : null;
}

function getConnectedSystems(category: string): string[] {
  const connections: Record<string, string[]> = {
    road: ['Transportation', 'Land Use', 'Emergency Services'],
    bridge: ['Transportation', 'Water Crossing', 'Evacuation Routes'],
    bus_route: ['Transportation', 'Transit-Oriented Development', 'Social Equity'],
    water_intake: ['Water Supply', 'Environment', 'Energy (pumping)'],
    water_treatment: ['Water Supply', 'Public Health', 'Energy', 'Environment'],
    pump_station: ['Water Supply', 'Energy', 'Pressure Management'],
    reservoir: ['Water Supply', 'Flood Control', 'Recreation', 'Energy'],
    water_zone: ['Water Supply', 'Urban Planning', 'Public Health'],
    substation: ['Energy', 'Transportation (signals)', 'Water (pumps)', 'Communications'],
    power_plant: ['Energy', 'Water (cooling)', 'Environment', 'Economy'],
    energy_zone: ['Energy', 'Urban Planning', 'Economic Development'],
    hospital: ['Healthcare', 'Energy', 'Water', 'Transportation', 'Emergency Services'],
    university: ['Education', 'Energy', 'Water', 'Transportation', 'Research'],
    market: ['Commerce', 'Transportation', 'Water', 'Energy', 'Food Security'],
    industrial: ['Economy', 'Energy', 'Water', 'Transportation', 'Environment', 'Employment'],
    development_zone: ['Urban Planning', 'All Infrastructure Systems', 'Housing', 'Economy'],
    district: ['All Urban Systems', 'Governance', 'Planning', 'Services']
  };
  return connections[category] || ['Urban Systems'];
}

function getSystemColor(system: string): string {
  const colors: Record<string, string> = {
    Transportation: '#ef4444',
    'Water Supply': '#06b6d4',
    Energy: '#f59e0b',
    Environment: '#22c55e',
    'Public Health': '#ec4899',
    'Urban Planning': '#a855f7',
    Economy: '#eab308',
    Healthcare: '#ef4444',
    Education: '#3b82f6',
    Commerce: '#f97316',
    'All Urban Systems': '#6366f1',
    Governance: '#64748b',
    Planning: '#8b5cf6',
    Services: '#06b6d4',
    Housing: '#f43f5e',
    'Land Use': '#84cc16',
    'Emergency Services': '#ef4444',
    'Water Crossing': '#06b6d4',
    'Evacuation Routes': '#ef4444',
    'Transit-Oriented Development': '#22c55e',
    'Social Equity': '#a855f7',
    'Pressure Management': '#0ea5e9',
    'Flood Control': '#0ea5e9',
    Recreation: '#22c55e',
    Communications: '#6366f1',
    'Water (cooling)': '#06b6d4',
    'Water (pumps)': '#06b6d4',
    'Water (pumping)': '#06b6d4',
    Employment: '#eab308',
    FoodSecurity: '#f97316',
    Research: '#a855f7',
    'Economic Development': '#eab308'
  };
  return colors[system] || '#64748b';
}