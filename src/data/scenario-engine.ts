// Qyzylorda Digital Twin - Scenario Simulation Engine
// Deterministic calculations based on transparent mathematical models

import { BASELINE_METRICS, DISTRICTS, DEVELOPMENT_ZONES, WATER_ZONES, ENERGY_ZONES, TRANSPORT_INFRASTRUCTURE, PUBLIC_TRANSPORT_ROUTES } from './kyzylorda-data';

export interface ScenarioParameters {
  populationGrowthPercent: number;
  newResidentialHectares: number;
  newResidentialPopulation: number;
  transportDemandMultiplier: number;
  waterDemandMultiplier: number;
  energyDemandMultiplier: number;
  industrialExpansion: boolean;
  commercialCenter: boolean;
}

export interface ScenarioResult {
  parameters: ScenarioParameters;
  transport: TransportResult;
  water: WaterResult;
  energy: EnergyResult;
  warnings: Warning[];
  summary: ScenarioSummary;
}

export interface TransportResult {
  baseline: {
    totalDailyTraffic: number;
    totalCapacity: number;
    congestionRatio: number;
    publicTransportRidership: number;
  };
  projected: {
    totalDailyTraffic: number;
    totalCapacity: number;
    congestionRatio: number;
    publicTransportRidership: number;
  };
  delta: {
    dailyTrafficChange: number;
    dailyTrafficChangePercent: number;
    congestionChange: number;
    ridershipChange: number;
    ridershipChangePercent: number;
  };
  byRoad: Array<{
    id: string;
    name: string;
    baselineTraffic: number;
    projectedTraffic: number;
    capacity: number;
    baselineCongestion: number;
    projectedCongestion: number;
  }>;
}

export interface WaterResult {
  baseline: {
    totalDemandM3Day: number;
    totalSupplyM3Day: number;
    totalCapacityM3Day: number;
    utilizationPercent: number;
    reservoirLevelPercent: number;
    avgLossesPercent: number;
  };
  projected: {
    totalDemandM3Day: number;
    totalSupplyM3Day: number;
    totalCapacityM3Day: number;
    utilizationPercent: number;
    reservoirLevelPercent: number;
    avgLossesPercent: number;
  };
  delta: {
    demandChangeM3Day: number;
    demandChangePercent: number;
    supplyChangeM3Day: number;
    utilizationChange: number;
  };
  byZone: Array<{
    id: string;
    name: string;
    baselineDemand: number;
    projectedDemand: number;
    capacity: number;
    baselineUtilization: number;
    projectedUtilization: number;
  }>;
}

export interface EnergyResult {
  baseline: {
    totalDemandMWhDay: number;
    totalSupplyMWhDay: number;
    totalGenerationCapacityMW: number;
    totalCurrentGenerationMW: number;
    totalSubstationCapacityMVA: number;
    totalCurrentLoadMVA: number;
    peakDemandMW: number;
    avgLossesPercent: number;
  };
  projected: {
    totalDemandMWhDay: number;
    totalSupplyMWhDay: number;
    totalGenerationCapacityMW: number;
    totalCurrentGenerationMW: number;
    totalSubstationCapacityMVA: number;
    totalCurrentLoadMVA: number;
    peakDemandMW: number;
    avgLossesPercent: number;
  };
  delta: {
    demandChangeMWhDay: number;
    demandChangePercent: number;
    generationChangeMW: number;
    loadChangeMVA: number;
    peakDemandChangeMW: number;
  };
  byZone: Array<{
    id: string;
    name: string;
    baselineDemand: number;
    projectedDemand: number;
    substationCapacity: number;
    baselineLoad: number;
    projectedLoad: number;
    baselineUtilization: number;
    projectedUtilization: number;
  }>;
}

export interface Warning {
  id: string;
  system: 'transport' | 'water' | 'energy';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  details: string;
}

export interface ScenarioSummary {
  totalPopulation: number;
  populationChange: number;
  populationChangePercent: number;
  infrastructureStress: 'low' | 'moderate' | 'high' | 'critical';
  estimatedInvestmentNeeded: number;
}

export const DEFAULT_PARAMETERS: ScenarioParameters = {
  populationGrowthPercent: 0,
  newResidentialHectares: 0,
  newResidentialPopulation: 0,
  transportDemandMultiplier: 1.0,
  waterDemandMultiplier: 1.0,
  energyDemandMultiplier: 1.0,
  industrialExpansion: false,
  commercialCenter: false
};

export const PRESET_SCENARIOS: Record<string, ScenarioParameters> = {
  baseline: { ...DEFAULT_PARAMETERS },
  populationGrowth: {
    ...DEFAULT_PARAMETERS,
    populationGrowthPercent: 15,
    transportDemandMultiplier: 1.15,
    waterDemandMultiplier: 1.15,
    energyDemandMultiplier: 1.15
  },
  newResidential: {
    ...DEFAULT_PARAMETERS,
    populationGrowthPercent: 8,
    newResidentialHectares: 120,
    newResidentialPopulation: 15000,
    transportDemandMultiplier: 1.18,
    waterDemandMultiplier: 1.12,
    energyDemandMultiplier: 1.10
  },
  fullDevelopment: {
    ...DEFAULT_PARAMETERS,
    populationGrowthPercent: 25,
    newResidentialHectares: 120,
    newResidentialPopulation: 15000,
    transportDemandMultiplier: 1.35,
    waterDemandMultiplier: 1.25,
    energyDemandMultiplier: 1.22,
    industrialExpansion: true,
    commercialCenter: true
  }
};

function calculateTransport(params: ScenarioParameters): TransportResult {
  const baselineTraffic = BASELINE_METRICS.transport.totalDailyTraffic;
  const baselineCapacity = BASELINE_METRICS.transport.totalCapacity;
  const baselineRidership = BASELINE_METRICS.transport.publicTransportRidership;

  const popFactor = 1 + params.populationGrowthPercent / 100;
  const residentialTripFactor = params.newResidentialPopulation > 0
    ? 1 + (params.newResidentialPopulation * 0.8) / baselineTraffic
    : 1;
  const demandFactor = params.transportDemandMultiplier;
  const industrialFactor = params.industrialExpansion ? 1.08 : 1;
  const commercialFactor = params.commercialCenter ? 1.12 : 1;

  const combinedFactor = popFactor * residentialTripFactor * demandFactor * industrialFactor * commercialFactor;

  const projectedTraffic = Math.round(baselineTraffic * combinedFactor);
  const projectedRidership = Math.round(baselineRidership * combinedFactor * 0.85);
  const projectedCongestion = projectedTraffic / baselineCapacity;
  const baselineCongestion = baselineTraffic / baselineCapacity;

  const byRoad = TRANSPORT_INFRASTRUCTURE.map(road => {
    const baselineRoadTraffic = road.properties.dailyTraffic as number;
    const roadCapacity = road.properties.capacity as number;
    const roadProjectedTraffic = Math.round(baselineRoadTraffic * combinedFactor);
    return {
      id: road.id,
      name: road.name,
      baselineTraffic: baselineRoadTraffic,
      projectedTraffic: roadProjectedTraffic,
      capacity: roadCapacity,
      baselineCongestion: baselineRoadTraffic / roadCapacity,
      projectedCongestion: roadProjectedTraffic / roadCapacity
    };
  });

  return {
    baseline: {
      totalDailyTraffic: baselineTraffic,
      totalCapacity: baselineCapacity,
      congestionRatio: baselineCongestion,
      publicTransportRidership: baselineRidership
    },
    projected: {
      totalDailyTraffic: projectedTraffic,
      totalCapacity: baselineCapacity,
      congestionRatio: projectedCongestion,
      publicTransportRidership: projectedRidership
    },
    delta: {
      dailyTrafficChange: projectedTraffic - baselineTraffic,
      dailyTrafficChangePercent: ((projectedTraffic - baselineTraffic) / baselineTraffic) * 100,
      congestionChange: projectedCongestion - baselineCongestion,
      ridershipChange: projectedRidership - baselineRidership,
      ridershipChangePercent: ((projectedRidership - baselineRidership) / baselineRidership) * 100
    },
    byRoad
  };
}

function calculateWater(params: ScenarioParameters): WaterResult {
  const baselineDemand = BASELINE_METRICS.water.totalDemandM3Day;
  const baselineSupply = BASELINE_METRICS.water.totalSupplyM3Day;
  const baselineCapacity = BASELINE_METRICS.water.totalCapacityM3Day;
  const baselineReservoirCapacity = BASELINE_METRICS.water.reservoirCapacityM3;
  const baselineReservoirCurrent = BASELINE_METRICS.water.reservoirCurrentM3;
  const baselineLosses = BASELINE_METRICS.water.avgLossesPercent;

  const popFactor = 1 + params.populationGrowthPercent / 100;
  const residentialDemand = params.newResidentialPopulation * 180;
  const demandFactor = params.waterDemandMultiplier;
  const industrialDemand = params.industrialExpansion ? 2800 : 0;
  const commercialDemand = params.commercialCenter ? 650 : 0;

  const baseProjectedDemand = baselineDemand * popFactor * demandFactor;
  const projectedDemand = Math.round(baseProjectedDemand + residentialDemand + industrialDemand + commercialDemand);

  const projectedSupply = Math.min(projectedDemand * 1.05, baselineCapacity);
  const utilization = (projectedDemand / baselineCapacity) * 100;
  const baselineUtilization = (baselineDemand / baselineCapacity) * 100;

  const reservoirDrawdown = (projectedDemand - baselineDemand) * 2;
  const projectedReservoir = Math.max(baselineReservoirCurrent - reservoirDrawdown, baselineReservoirCapacity * 0.15);
  const projectedReservoirPercent = (projectedReservoir / baselineReservoirCapacity) * 100;
  const baselineReservoirPercent = (baselineReservoirCurrent / baselineReservoirCapacity) * 100;

  const projectedLosses = Math.min(baselineLosses + (utilization - baselineUtilization) * 0.05, 25);

  const byZone = WATER_ZONES.map(zone => {
    const zoneBaselineDemand = zone.properties.demandM3Day as number;
    const zoneCapacity = (zone.properties.supplyM3Day as number) * 1.2;
    const zonePopFactor = 1 + params.populationGrowthPercent / 100;
    const zoneProjectedDemand = Math.round(zoneBaselineDemand * zonePopFactor * demandFactor);
    return {
      id: zone.id,
      name: zone.name,
      baselineDemand: zoneBaselineDemand,
      projectedDemand: zoneProjectedDemand,
      capacity: Math.round(zoneCapacity),
      baselineUtilization: (zoneBaselineDemand / zoneCapacity) * 100,
      projectedUtilization: (zoneProjectedDemand / zoneCapacity) * 100
    };
  });

  return {
    baseline: {
      totalDemandM3Day: baselineDemand,
      totalSupplyM3Day: baselineSupply,
      totalCapacityM3Day: baselineCapacity,
      utilizationPercent: baselineUtilization,
      reservoirLevelPercent: baselineReservoirPercent,
      avgLossesPercent: baselineLosses
    },
    projected: {
      totalDemandM3Day: projectedDemand,
      totalSupplyM3Day: projectedSupply,
      totalCapacityM3Day: baselineCapacity,
      utilizationPercent: utilization,
      reservoirLevelPercent: projectedReservoirPercent,
      avgLossesPercent: projectedLosses
    },
    delta: {
      demandChangeM3Day: projectedDemand - baselineDemand,
      demandChangePercent: ((projectedDemand - baselineDemand) / baselineDemand) * 100,
      supplyChangeM3Day: projectedSupply - baselineSupply,
      utilizationChange: utilization - baselineUtilization
    },
    byZone
  };
}

function calculateEnergy(params: ScenarioParameters): EnergyResult {
  const baselineDemand = BASELINE_METRICS.energy.totalDemandMWhDay;
  const baselineSupply = BASELINE_METRICS.energy.totalSupplyMWhDay;
  const baselineGenCapacity = BASELINE_METRICS.energy.totalGenerationCapacityMW;
  const baselineGenCurrent = BASELINE_METRICS.energy.totalCurrentGenerationMW;
  const baselineSubCapacity = BASELINE_METRICS.energy.totalSubstationCapacityMVA;
  const baselineSubLoad = BASELINE_METRICS.energy.totalCurrentLoadMVA;
  const baselinePeak = BASELINE_METRICS.energy.totalPeakDemandMW;
  const baselineLosses = BASELINE_METRICS.energy.avgLossesPercent;

  const popFactor = 1 + params.populationGrowthPercent / 100;
  const residentialDemand = params.newResidentialPopulation * 0.018;
  const demandFactor = params.energyDemandMultiplier;
  const industrialDemand = params.industrialExpansion ? 180 : 0;
  const commercialDemand = params.commercialCenter ? 95 : 0;

  const baseProjectedDemand = baselineDemand * popFactor * demandFactor;
  const projectedDemand = Math.round(baseProjectedDemand + residentialDemand + industrialDemand + commercialDemand);

  const projectedGeneration = Math.min(projectedDemand / 24 * 1.15, baselineGenCapacity);
  const projectedSubLoad = Math.min((projectedDemand / 24) * 1.15 * 1.1, baselineSubCapacity);
  const projectedPeak = Math.round(projectedDemand / 24 * 1.3);

  const baselineUtilization = (baselineSubLoad / baselineSubCapacity) * 100;
  const projectedUtilization = (projectedSubLoad / baselineSubCapacity) * 100;

  const projectedLosses = Math.min(baselineLosses + (projectedUtilization - baselineUtilization) * 0.03, 15);

  const byZone = ENERGY_ZONES.map(zone => {
    const zoneBaselineDemand = zone.properties.demandMWhDay as number;
    const zoneSubCapacity = (zone.properties.peakDemandMW as number) * 2.5;
    const zoneBaselineLoad = zone.properties.peakDemandMW as number;
    const zonePopFactor = 1 + params.populationGrowthPercent / 100;
    const zoneProjectedDemand = Math.round(zoneBaselineDemand * zonePopFactor * demandFactor);
    const zoneProjectedLoad = Math.round(zoneBaselineLoad * zonePopFactor * demandFactor);
    return {
      id: zone.id,
      name: zone.name,
      baselineDemand: zoneBaselineDemand,
      projectedDemand: zoneProjectedDemand,
      substationCapacity: Math.round(zoneSubCapacity),
      baselineLoad: zoneBaselineLoad,
      projectedLoad: zoneProjectedLoad,
      baselineUtilization: (zoneBaselineLoad / zoneSubCapacity) * 100,
      projectedUtilization: (zoneProjectedLoad / zoneSubCapacity) * 100
    };
  });

  return {
    baseline: {
      totalDemandMWhDay: baselineDemand,
      totalSupplyMWhDay: baselineSupply,
      totalGenerationCapacityMW: baselineGenCapacity,
      totalCurrentGenerationMW: baselineGenCurrent,
      totalSubstationCapacityMVA: baselineSubCapacity,
      totalCurrentLoadMVA: baselineSubLoad,
      peakDemandMW: baselinePeak,
      avgLossesPercent: baselineLosses
    },
    projected: {
      totalDemandMWhDay: projectedDemand,
      totalSupplyMWhDay: projectedDemand * 1.03,
      totalGenerationCapacityMW: baselineGenCapacity,
      totalCurrentGenerationMW: projectedGeneration,
      totalSubstationCapacityMVA: baselineSubCapacity,
      totalCurrentLoadMVA: projectedSubLoad,
      peakDemandMW: projectedPeak,
      avgLossesPercent: projectedLosses
    },
    delta: {
      demandChangeMWhDay: projectedDemand - baselineDemand,
      demandChangePercent: ((projectedDemand - baselineDemand) / baselineDemand) * 100,
      generationChangeMW: projectedGeneration - baselineGenCurrent,
      loadChangeMVA: projectedSubLoad - baselineSubLoad,
      peakDemandChangeMW: projectedPeak - baselinePeak
    },
    byZone
  };
}

function generateWarnings(
  transport: TransportResult,
  water: WaterResult,
  energy: EnergyResult
): Warning[] {
  const warnings: Warning[] = [];

  if (transport.projected.congestionRatio > 1.0) {
    warnings.push({
      id: 'transport-capacity-critical',
      system: 'transport',
      severity: 'critical',
      message: 'Road network capacity exceeded',
      details: `Projected congestion ratio: ${transport.projected.congestionRatio.toFixed(2)}. Major arterials will experience severe congestion.`
    });
  } else if (transport.projected.congestionRatio > 0.9) {
    warnings.push({
      id: 'transport-capacity-warning',
      system: 'transport',
      severity: 'warning',
      message: 'Road network approaching capacity',
      details: `Projected congestion ratio: ${transport.projected.congestionRatio.toFixed(2)}. Consider capacity improvements or demand management.`
    });
  } else if (transport.projected.congestionRatio > 0.8) {
    warnings.push({
      id: 'transport-capacity-info',
      system: 'transport',
      severity: 'info',
      message: 'Elevated congestion levels expected',
      details: `Projected congestion ratio: ${transport.projected.congestionRatio.toFixed(2)}. Monitor key corridors.`
    });
  }

  transport.byRoad.forEach(road => {
    if (road.projectedCongestion > 1.0) {
      warnings.push({
        id: `transport-road-${road.id}`,
        system: 'transport',
        severity: 'critical',
        message: `${road.name} exceeds capacity`,
        details: `Projected congestion: ${(road.projectedCongestion * 100).toFixed(0)}%. Road requires urgent upgrade.`
      });
    } else if (road.projectedCongestion > 0.95) {
      warnings.push({
        id: `transport-road-${road.id}`,
        system: 'transport',
        severity: 'warning',
        message: `${road.name} near capacity`,
        details: `Projected congestion: ${(road.projectedCongestion * 100).toFixed(0)}%.`
      });
    }
  });

  if (water.projected.utilizationPercent > 95) {
    warnings.push({
      id: 'water-capacity-critical',
      system: 'water',
      severity: 'critical',
      message: 'Water supply capacity critically exceeded',
      details: `System utilization: ${water.projected.utilizationPercent.toFixed(1)}%. Demand exceeds treatment capacity.`
    });
  } else if (water.projected.utilizationPercent > 85) {
    warnings.push({
      id: 'water-capacity-warning',
      system: 'water',
      severity: 'warning',
      message: 'Water supply approaching capacity limit',
      details: `System utilization: ${water.projected.utilizationPercent.toFixed(1)}%. Consider expanding treatment capacity.`
    });
  }

  if (water.projected.reservoirLevelPercent < 20) {
    warnings.push({
      id: 'water-reservoir-critical',
      system: 'water',
      severity: 'critical',
      message: 'Reservoir levels critically low',
      details: `Reservoir at ${water.projected.reservoirLevelPercent.toFixed(1)}% capacity. Emergency measures may be needed.`
    });
  } else if (water.projected.reservoirLevelPercent < 35) {
    warnings.push({
      id: 'water-reservoir-warning',
      system: 'water',
      severity: 'warning',
      message: 'Reservoir levels below normal',
      details: `Reservoir at ${water.projected.reservoirLevelPercent.toFixed(1)}% capacity. Monitor closely.`
    });
  }

  water.byZone.forEach(zone => {
    if (zone.projectedUtilization > 95) {
      warnings.push({
        id: `water-zone-${zone.id}`,
        system: 'water',
        severity: 'critical',
        message: `${zone.name} demand exceeds supply capacity`,
        details: `Zone utilization: ${zone.projectedUtilization.toFixed(1)}%.`
      });
    } else if (zone.projectedUtilization > 85) {
      warnings.push({
        id: `water-zone-${zone.id}`,
        system: 'water',
        severity: 'warning',
        message: `${zone.name} approaching supply limit`,
        details: `Zone utilization: ${zone.projectedUtilization.toFixed(1)}%.`
      });
    }
  });

  if (energy.projected.totalCurrentGenerationMW >= energy.projected.totalGenerationCapacityMW * 0.95) {
    warnings.push({
      id: 'energy-generation-critical',
      system: 'energy',
      severity: 'critical',
      message: 'Power generation capacity critically constrained',
      details: `Generation at ${(energy.projected.totalCurrentGenerationMW / energy.projected.totalGenerationCapacityMW * 100).toFixed(1)}% of capacity.`
    });
  } else if (energy.projected.totalCurrentGenerationMW >= energy.projected.totalGenerationCapacityMW * 0.85) {
    warnings.push({
      id: 'energy-generation-warning',
      system: 'energy',
      severity: 'warning',
      message: 'Power generation approaching capacity',
      details: `Generation at ${(energy.projected.totalCurrentGenerationMW / energy.projected.totalGenerationCapacityMW * 100).toFixed(1)}% of capacity.`
    });
  }

  if (energy.projected.totalCurrentLoadMVA >= energy.projected.totalSubstationCapacityMVA * 0.95) {
    warnings.push({
      id: 'energy-substation-critical',
      system: 'energy',
      severity: 'critical',
      message: 'Substation capacity critically constrained',
      details: `Substation load at ${(energy.projected.totalCurrentLoadMVA / energy.projected.totalSubstationCapacityMVA * 100).toFixed(1)}% of capacity.`
    });
  } else if (energy.projected.totalCurrentLoadMVA >= energy.projected.totalSubstationCapacityMVA * 0.85) {
    warnings.push({
      id: 'energy-substation-warning',
      system: 'energy',
      severity: 'warning',
      message: 'Substation capacity approaching limit',
      details: `Substation load at ${(energy.projected.totalCurrentLoadMVA / energy.projected.totalSubstationCapacityMVA * 100).toFixed(1)}% of capacity.`
    });
  }

  energy.byZone.forEach(zone => {
    if (zone.projectedUtilization > 95) {
      warnings.push({
        id: `energy-zone-${zone.id}`,
        system: 'energy',
        severity: 'critical',
        message: `${zone.name} substation overloaded`,
        details: `Zone utilization: ${zone.projectedUtilization.toFixed(1)}%.`
      });
    } else if (zone.projectedUtilization > 85) {
      warnings.push({
        id: `energy-zone-${zone.id}`,
        system: 'energy',
        severity: 'warning',
        message: `${zone.name} substation near capacity`,
        details: `Zone utilization: ${zone.projectedUtilization.toFixed(1)}%.`
      });
    }
  });

  return warnings;
}

function calculateInfrastructureStress(
  transport: TransportResult,
  water: WaterResult,
  energy: EnergyResult
): 'low' | 'moderate' | 'high' | 'critical' {
  const transportStress = transport.projected.congestionRatio;
  const waterStress = water.projected.utilizationPercent / 100;
  const energyStress = energy.projected.totalCurrentLoadMVA / energy.projected.totalSubstationCapacityMVA;

  const maxStress = Math.max(transportStress, waterStress, energyStress);

  if (maxStress >= 1.0) return 'critical';
  if (maxStress >= 0.9) return 'high';
  if (maxStress >= 0.75) return 'moderate';
  return 'low';
}

function estimateInvestment(
  transport: TransportResult,
  water: WaterResult,
  energy: EnergyResult,
  params: ScenarioParameters
): number {
  let investment = 0;

  if (transport.projected.congestionRatio > 0.85) {
    investment += 45 * (transport.projected.congestionRatio - 0.85) * 10;
  }

  if (water.projected.utilizationPercent > 80) {
    investment += 30 * (water.projected.utilizationPercent - 80) / 5;
  }
  if (water.projected.reservoirLevelPercent < 40) {
    investment += 25 * (40 - water.projected.reservoirLevelPercent) / 5;
  }

  const genUtilization = energy.projected.totalCurrentGenerationMW / energy.projected.totalGenerationCapacityMW;
  if (genUtilization > 0.8) {
    investment += 80 * (genUtilization - 0.8) / 0.1;
  }
  const subUtilization = energy.projected.totalCurrentLoadMVA / energy.projected.totalSubstationCapacityMVA;
  if (subUtilization > 0.8) {
    investment += 40 * (subUtilization - 0.8) / 0.1;
  }

  if (params.newResidentialHectares > 0) {
    investment += params.newResidentialHectares * 0.8;
  }
  if (params.industrialExpansion) investment += 35;
  if (params.commercialCenter) investment += 22;

  return Math.round(investment);
}

export function calculateScenario(params: ScenarioParameters): ScenarioResult {
  const transport = calculateTransport(params);
  const water = calculateWater(params);
  const energy = calculateEnergy(params);
  const warnings = generateWarnings(transport, water, energy);

  const totalPopulation = Math.round(BASELINE_METRICS.totalPopulation * (1 + params.populationGrowthPercent / 100) + params.newResidentialPopulation);
  const populationChange = totalPopulation - BASELINE_METRICS.totalPopulation;
  const populationChangePercent = (populationChange / BASELINE_METRICS.totalPopulation) * 100;

  const infrastructureStress = calculateInfrastructureStress(transport, water, energy);
  const estimatedInvestmentNeeded = estimateInvestment(transport, water, energy, params);

  return {
    parameters: params,
    transport,
    water,
    energy,
    warnings,
    summary: {
      totalPopulation,
      populationChange,
      populationChangePercent,
      infrastructureStress,
      estimatedInvestmentNeeded
    }
  };
}

export function compareScenarios(
  baseline: ScenarioResult,
  modified: ScenarioResult
): ScenarioResult {
  return modified;
}

export function formatNumber(num: number, decimals: number = 0): string {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function formatPercent(num: number, decimals: number = 1): string {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(decimals)}%`;
}

export function getSeverityClass(severity: Warning['severity']): string {
  switch (severity) {
    case 'critical': return 'text-red-400 bg-red-900/30 border-red-700';
    case 'warning': return 'text-amber-400 bg-amber-900/30 border-amber-700';
    case 'info': return 'text-cyan-400 bg-cyan-900/30 border-cyan-700';
  }
}

export function getStressClass(stress: ScenarioSummary['infrastructureStress']): string {
  switch (stress) {
    case 'critical': return 'text-red-400 bg-red-900/30';
    case 'high': return 'text-orange-400 bg-orange-900/30';
    case 'moderate': return 'text-amber-400 bg-amber-900/30';
    case 'low': return 'text-green-400 bg-green-900/30';
  }
}