// Qyzylorda Digital Twin - Data Definitions
// All data is synthetic demonstration data unless explicitly labeled otherwise

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface GeoFeature {
  id: string;
  name: string;
  nameKz?: string;
  category: string;
  coordinates: Coordinate;
  properties: Record<string, unknown>;
  source: 'verified' | 'synthetic' | 'model-generated';
  confidence: 'high' | 'medium' | 'low';
}

export interface District {
  id: string;
  name: string;
  nameKz: string;
  center: Coordinate;
  bounds: [Coordinate, Coordinate]; // [southwest, northeast]
  population: number;
  areaKm2: number;
  source: 'verified' | 'synthetic' | 'model-generated';
}

// Kyzylorda center coordinates
export const KYZYLORDA_CENTER: Coordinate = { lat: 44.8039, lng: 65.5079 };

// Administrative districts (synthetic illustrative boundaries)
export const DISTRICTS: District[] = [
  {
    id: 'center',
    name: 'Central District',
    nameKz: 'Орталық аудан',
    center: { lat: 44.8039, lng: 65.5079 },
    bounds: [
      { lat: 44.78, lng: 65.47 },
      { lat: 44.83, lng: 65.55 }
    ],
    population: 85000,
    areaKm2: 45,
    source: 'synthetic'
  },
  {
    id: 'north',
    name: 'Northern District',
    nameKz: 'Солтүстік аудан',
    center: { lat: 44.83, lng: 65.51 },
    bounds: [
      { lat: 44.81, lng: 65.47 },
      { lat: 44.86, lng: 65.55 }
    ],
    population: 42000,
    areaKm2: 38,
    source: 'synthetic'
  },
  {
    id: 'south',
    name: 'Southern District',
    nameKz: 'Оңтүстік аудан',
    center: { lat: 44.77, lng: 65.51 },
    bounds: [
      { lat: 44.74, lng: 65.47 },
      { lat: 44.80, lng: 65.55 }
    ],
    population: 38000,
    areaKm2: 42,
    source: 'synthetic'
  },
  {
    id: 'east',
    name: 'Eastern District',
    nameKz: 'Шығыс аудан',
    center: { lat: 44.80, lng: 65.55 },
    bounds: [
      { lat: 44.77, lng: 65.52 },
      { lat: 44.83, lng: 65.59 }
    ],
    population: 31000,
    areaKm2: 35,
    source: 'synthetic'
  },
  {
    id: 'west',
    name: 'Western District',
    nameKz: 'Батыс аудан',
    center: { lat: 44.80, lng: 65.46 },
    bounds: [
      { lat: 44.77, lng: 65.42 },
      { lat: 44.83, lng: 65.50 }
    ],
    population: 29000,
    areaKm2: 40,
    source: 'synthetic'
  }
];

// Transportation infrastructure (synthetic demonstration data)
export const TRANSPORT_INFRASTRUCTURE: GeoFeature[] = [
  {
    id: 'road-main-north-south',
    name: 'Main North-South Arterial',
    nameKz: 'Негізгі Солтүстік-Оңтүстік магистраль',
    category: 'road',
    coordinates: { lat: 44.8039, lng: 65.5079 },
    properties: {
      type: 'arterial',
      lengthKm: 12.5,
      lanes: 4,
      dailyTraffic: 45000,
      capacity: 60000,
      congestionLevel: 0.75
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'road-main-east-west',
    name: 'Main East-West Arterial',
    nameKz: 'Негізгі Шығыс-Батыс магистраль',
    category: 'road',
    coordinates: { lat: 44.8039, lng: 65.5079 },
    properties: {
      type: 'arterial',
      lengthKm: 10.2,
      lanes: 4,
      dailyTraffic: 38000,
      capacity: 55000,
      congestionLevel: 0.69
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'bridge-syrdarya',
    name: 'Syr Darya River Bridge',
    nameKz: 'Сырдарья көпірі',
    category: 'bridge',
    coordinates: { lat: 44.795, lng: 65.525 },
    properties: {
      type: 'river_crossing',
      lengthM: 850,
      lanes: 4,
      dailyTraffic: 32000,
      capacity: 40000,
      congestionLevel: 0.80
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Public transport routes (synthetic)
export const PUBLIC_TRANSPORT_ROUTES: GeoFeature[] = [
  {
    id: 'bus-1',
    name: 'Route 1: Center - North District',
    nameKz: '1-маршрут: Орталық - Солтүстік аудан',
    category: 'bus_route',
    coordinates: { lat: 44.815, lng: 65.51 },
    properties: {
      routeNumber: '1',
      type: 'bus',
      lengthKm: 15.2,
      stops: 24,
      frequencyMin: 10,
      dailyRidership: 8500,
      vehicles: 12
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'bus-2',
    name: 'Route 2: Center - South District',
    nameKz: '2-маршрут: Орталық - Оңтүстік аудан',
    category: 'bus_route',
    coordinates: { lat: 44.785, lng: 65.51 },
    properties: {
      routeNumber: '2',
      type: 'bus',
      lengthKm: 13.8,
      stops: 21,
      frequencyMin: 12,
      dailyRidership: 7200,
      vehicles: 10
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'bus-3',
    name: 'Route 3: East - West Cross-town',
    nameKz: '3-маршрут: Шығыс - Батыс транзит',
    category: 'bus_route',
    coordinates: { lat: 44.80, lng: 65.505 },
    properties: {
      routeNumber: '3',
      type: 'bus',
      lengthKm: 18.5,
      stops: 28,
      frequencyMin: 15,
      dailyRidership: 6100,
      vehicles: 9
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'bus-4',
    name: 'Route 4: Industrial Zone - Center',
    nameKz: '4-маршрут: Индустриалды зона - Орталық',
    category: 'bus_route',
    coordinates: { lat: 44.80, lng: 65.47 },
    properties: {
      routeNumber: '4',
      type: 'bus',
      lengthKm: 11.3,
      stops: 16,
      frequencyMin: 20,
      dailyRidership: 4800,
      vehicles: 7
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Water infrastructure (synthetic demonstration data)
export const WATER_INFRASTRUCTURE: GeoFeature[] = [
  {
    id: 'water-intake-syrdarya',
    name: 'Syr Darya Water Intake Station',
    nameKz: 'Сырдарья су қабылдау станциясы',
    category: 'water_intake',
    coordinates: { lat: 44.79, lng: 65.53 },
    properties: {
      type: 'surface_water_intake',
      capacityM3Day: 120000,
      currentProductionM3Day: 95000,
      treatmentStages: 4,
      sourceWater: 'Syr Darya River'
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'water-treatment-main',
    name: 'Main Water Treatment Plant',
    nameKz: 'Басты су арнау жөнелтеу заводи',
    category: 'water_treatment',
    coordinates: { lat: 44.795, lng: 65.515 },
    properties: {
      type: 'conventional_treatment',
      capacityM3Day: 110000,
      currentThroughputM3Day: 88000,
      processes: ['coagulation', 'sedimentation', 'filtration', 'disinfection']
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'pump-station-center',
    name: 'Central Pumping Station',
    nameKz: 'Орталық насос станциясы',
    category: 'pump_station',
    coordinates: { lat: 44.805, lng: 65.51 },
    properties: {
      type: 'distribution_pump',
      pumps: 6,
      totalPowerKw: 1200,
      pressureBar: 4.5,
      flowRateM3H: 4500
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'pump-station-north',
    name: 'Northern Pumping Station',
    nameKz: 'Солтүстік насос станциясы',
    category: 'pump_station',
    coordinates: { lat: 44.835, lng: 65.51 },
    properties: {
      type: 'distribution_pump',
      pumps: 4,
      totalPowerKw: 800,
      pressureBar: 4.0,
      flowRateM3H: 2800
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'reservoir-center',
    name: 'Central Reservoir',
    nameKz: 'Орталық су жинағы',
    category: 'reservoir',
    coordinates: { lat: 44.81, lng: 65.50 },
    properties: {
      type: 'ground_reservoir',
      capacityM3: 50000,
      currentLevelM3: 38000,
      elevationM: 85
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'reservoir-north',
    name: 'Northern Reservoir',
    nameKz: 'Солтүстік су жинағы',
    category: 'reservoir',
    coordinates: { lat: 44.84, lng: 65.51 },
    properties: {
      type: 'elevated_tank',
      capacityM3: 15000,
      currentLevelM3: 12000,
      elevationM: 120
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Water distribution zones (synthetic)
export const WATER_ZONES: GeoFeature[] = [
  {
    id: 'water-zone-center',
    name: 'Central Distribution Zone',
    nameKz: 'Орталық тарату учаскесі',
    category: 'water_zone',
    coordinates: { lat: 44.8039, lng: 65.5079 },
    properties: {
      populationServed: 85000,
      demandM3Day: 18500,
      supplyM3Day: 19200,
      networkLengthKm: 45,
      pipeAgeYears: 25,
      lossesPercent: 12
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'water-zone-north',
    name: 'Northern Distribution Zone',
    nameKz: 'Солтүстік тарату учаскесі',
    category: 'water_zone',
    coordinates: { lat: 44.83, lng: 65.51 },
    properties: {
      populationServed: 42000,
      demandM3Day: 9200,
      supplyM3Day: 9800,
      networkLengthKm: 32,
      pipeAgeYears: 18,
      lossesPercent: 10
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'water-zone-south',
    name: 'Southern Distribution Zone',
    nameKz: 'Оңтүстік тарату учаскесі',
    category: 'water_zone',
    coordinates: { lat: 44.77, lng: 65.51 },
    properties: {
      populationServed: 38000,
      demandM3Day: 8500,
      supplyM3Day: 9000,
      networkLengthKm: 28,
      pipeAgeYears: 30,
      lossesPercent: 15
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'water-zone-east',
    name: 'Eastern Distribution Zone',
    nameKz: 'Шығыс тарату учаскесі',
    category: 'water_zone',
    coordinates: { lat: 44.80, lng: 65.55 },
    properties: {
      populationServed: 31000,
      demandM3Day: 6800,
      supplyM3Day: 7200,
      networkLengthKm: 22,
      pipeAgeYears: 22,
      lossesPercent: 11
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'water-zone-west',
    name: 'Western Distribution Zone',
    nameKz: 'Батыс тарату учаскесі',
    category: 'water_zone',
    coordinates: { lat: 44.80, lng: 65.46 },
    properties: {
      populationServed: 29000,
      demandM3Day: 6200,
      supplyM3Day: 6600,
      networkLengthKm: 25,
      pipeAgeYears: 28,
      lossesPercent: 14
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Energy infrastructure (synthetic demonstration data)
export const ENERGY_INFRASTRUCTURE: GeoFeature[] = [
  {
    id: 'substation-main',
    name: 'Main Substation 220/110/10 kV',
    nameKz: 'Басты 220/110/10 кВ қосымшасы',
    category: 'substation',
    coordinates: { lat: 44.81, lng: 65.49 },
    properties: {
      voltageLevels: ['220', '110', '10'],
      transformers: 4,
      totalCapacityMVA: 400,
      currentLoadMVA: 285,
      loadPercent: 71
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'substation-north',
    name: 'Northern Substation 110/10 kV',
    nameKz: 'Солтүстік 110/10 кВ қосымшасы',
    category: 'substation',
    coordinates: { lat: 44.835, lng: 65.51 },
    properties: {
      voltageLevels: ['110', '10'],
      transformers: 2,
      totalCapacityMVA: 125,
      currentLoadMVA: 78,
      loadPercent: 62
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'substation-south',
    name: 'Southern Substation 110/10 kV',
    nameKz: 'Оңтүстік 110/10 кВ қосымшасы',
    category: 'substation',
    coordinates: { lat: 44.775, lng: 65.51 },
    properties: {
      voltageLevels: ['110', '10'],
      transformers: 2,
      totalCapacityMVA: 100,
      currentLoadMVA: 65,
      loadPercent: 65
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'substation-east',
    name: 'Eastern Substation 110/10 kV',
    nameKz: 'Шығыс 110/10 кВ қосымшасы',
    category: 'substation',
    coordinates: { lat: 44.80, lng: 65.555 },
    properties: {
      voltageLevels: ['110', '10'],
      transformers: 2,
      totalCapacityMVA: 80,
      currentLoadMVA: 52,
      loadPercent: 65
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'chp-plant',
    name: 'CHP Plant (Combined Heat & Power)',
    nameKz: 'ТЭЦ (Көмекші жылу және электр станциясы)',
    category: 'power_plant',
    coordinates: { lat: 44.78, lng: 65.48 },
    properties: {
      type: 'combined_cycle_gas',
      electricalCapacityMW: 240,
      thermalCapacityMW: 350,
      currentElectricalMW: 165,
      currentThermalMW: 220,
      fuelType: 'natural_gas'
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Energy distribution zones (synthetic)
export const ENERGY_ZONES: GeoFeature[] = [
  {
    id: 'energy-zone-center',
    name: 'Central Energy Zone',
    nameKz: 'Орталық энергетикалық учаскесі',
    category: 'energy_zone',
    coordinates: { lat: 44.8039, lng: 65.5079 },
    properties: {
      populationServed: 85000,
      demandMWhDay: 1850,
      supplyMWhDay: 1920,
      peakDemandMW: 95,
      networkLengthKm: 52,
      transformerCount: 180,
      lossesPercent: 8
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'energy-zone-north',
    name: 'Northern Energy Zone',
    nameKz: 'Солтүстік энергетикалық учаскесі',
    category: 'energy_zone',
    coordinates: { lat: 44.83, lng: 65.51 },
    properties: {
      populationServed: 42000,
      demandMWhDay: 820,
      supplyMWhDay: 860,
      peakDemandMW: 42,
      networkLengthKm: 35,
      transformerCount: 95,
      lossesPercent: 7
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'energy-zone-south',
    name: 'Southern Energy Zone',
    nameKz: 'Оңтүстік энергетикалық учаскесі',
    category: 'energy_zone',
    coordinates: { lat: 44.77, lng: 65.51 },
    properties: {
      populationServed: 38000,
      demandMWhDay: 720,
      supplyMWhDay: 760,
      peakDemandMW: 38,
      networkLengthKm: 30,
      transformerCount: 85,
      lossesPercent: 9
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'energy-zone-east',
    name: 'Eastern Energy Zone',
    nameKz: 'Шығыс энергетикалық учаскесі',
    category: 'energy_zone',
    coordinates: { lat: 44.80, lng: 65.55 },
    properties: {
      populationServed: 31000,
      demandMWhDay: 580,
      supplyMWhDay: 620,
      peakDemandMW: 30,
      networkLengthKm: 24,
      transformerCount: 68,
      lossesPercent: 8
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'energy-zone-west',
    name: 'Western Energy Zone',
    nameKz: 'Батыс энергетикалық учаскесі',
    category: 'energy_zone',
    coordinates: { lat: 44.80, lng: 65.46 },
    properties: {
      populationServed: 29000,
      demandMWhDay: 520,
      supplyMWhDay: 550,
      peakDemandMW: 28,
      networkLengthKm: 26,
      transformerCount: 62,
      lossesPercent: 10
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Residential and public facilities (synthetic)
export const FACILITIES: GeoFeature[] = [
  {
    id: 'hospital-main',
    name: 'Regional Clinical Hospital',
    nameKz: 'Облыстык клиникалық аурухана',
    category: 'hospital',
    coordinates: { lat: 44.808, lng: 65.512 },
    properties: {
      beds: 850,
      staff: 1200,
      dailyPatients: 650,
      waterConsumptionM3Day: 450,
      energyConsumptionMWhDay: 18
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'university-main',
    name: 'Korkyt Ata University',
    nameKz: 'Қорқыт Ата атындағы Университет',
    category: 'university',
    coordinates: { lat: 44.815, lng: 65.505 },
    properties: {
      students: 12000,
      staff: 1800,
      campusAreaHa: 45,
      waterConsumptionM3Day: 320,
      energyConsumptionMWhDay: 22
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'market-center',
    name: 'Central Market',
    nameKz: 'Орталық базар',
    category: 'market',
    coordinates: { lat: 44.802, lng: 65.508 },
    properties: {
      vendors: 800,
      dailyVisitors: 15000,
      areaM2: 25000,
      waterConsumptionM3Day: 180,
      energyConsumptionMWhDay: 8
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'industrial-zone',
    name: 'Industrial Zone',
    nameKz: 'Индустриалды зона',
    category: 'industrial',
    coordinates: { lat: 44.785, lng: 65.475 },
    properties: {
      enterprises: 45,
      employees: 8500,
      areaHa: 180,
      waterConsumptionM3Day: 5200,
      energyConsumptionMWhDay: 280
    },
    source: 'synthetic',
    confidence: 'medium'
  }
];

// Development zones (synthetic)
export const DEVELOPMENT_ZONES: GeoFeature[] = [
  {
    id: 'dev-new-residential-north',
    name: 'New Residential Development - North',
    nameKz: 'Жаңа тұрмыстық кешен - Солтүстік',
    category: 'development_zone',
    coordinates: { lat: 44.845, lng: 65.515 },
    properties: {
      status: 'planned',
      plannedHectares: 120,
      plannedPopulation: 15000,
      plannedUnits: 4500,
      estimatedWaterDemandM3Day: 3200,
      estimatedEnergyDemandMWhDay: 280,
      estimatedTrafficTripsDay: 12000
    },
    source: 'synthetic',
    confidence: 'low'
  },
  {
    id: 'dev-industrial-expansion',
    name: 'Industrial Expansion Zone',
    nameKz: 'Индустриалды кеңейту зоны',
    category: 'development_zone',
    coordinates: { lat: 44.775, lng: 65.465 },
    properties: {
      status: 'under_construction',
      plannedHectares: 80,
      plannedEnterprises: 12,
      estimatedEmployees: 3500,
      estimatedWaterDemandM3Day: 2800,
      estimatedEnergyDemandMWhDay: 180,
      estimatedTrafficTripsDay: 6500
    },
    source: 'synthetic',
    confidence: 'medium'
  },
  {
    id: 'dev-commercial-center',
    name: 'New Commercial Center',
    nameKz: 'Жаңа коммерциялық орталық',
    category: 'development_zone',
    coordinates: { lat: 44.815, lng: 65.545 },
    properties: {
      status: 'planned',
      plannedHectares: 35,
      plannedRetailM2: 85000,
      estimatedDailyVisitors: 25000,
      estimatedWaterDemandM3Day: 650,
      estimatedEnergyDemandMWhDay: 95,
      estimatedTrafficTripsDay: 18000
    },
    source: 'synthetic',
    confidence: 'low'
  }
];

// All layers combined for easy iteration
export const ALL_LAYERS = {
  districts: DISTRICTS,
  transport: TRANSPORT_INFRASTRUCTURE,
  publicTransport: PUBLIC_TRANSPORT_ROUTES,
  water: WATER_INFRASTRUCTURE,
  waterZones: WATER_ZONES,
  energy: ENERGY_INFRASTRUCTURE,
  energyZones: ENERGY_ZONES,
  facilities: FACILITIES,
  development: DEVELOPMENT_ZONES
};

export type LayerKey = keyof typeof ALL_LAYERS;

export const LAYER_METADATA: Record<LayerKey, { label: string; color: string; icon: string }> = {
  districts: { label: 'Administrative Districts', color: '#3b82f6', icon: 'map' },
  transport: { label: 'Road Network', color: '#ef4444', icon: 'road' },
  publicTransport: { label: 'Public Transport Routes', color: '#22c55e', icon: 'bus' },
  water: { label: 'Water Infrastructure', color: '#06b6d4', icon: 'droplet' },
  waterZones: { label: 'Water Distribution Zones', color: '#0ea5e9', icon: 'map-pin' },
  energy: { label: 'Energy Infrastructure', color: '#f59e0b', icon: 'zap' },
  energyZones: { label: 'Energy Distribution Zones', color: '#eab308', icon: 'map-pin' },
  facilities: { label: 'Key Facilities', color: '#a855f7', icon: 'building' },
  development: { label: 'Development Zones', color: '#ec4899', icon: 'construction' }
};

// Baseline city metrics (model-generated from synthetic data)
export const BASELINE_METRICS = {
  totalPopulation: DISTRICTS.reduce((sum, d) => sum + d.population, 0),
  totalAreaKm2: DISTRICTS.reduce((sum, d) => sum + d.areaKm2, 0),
  transport: {
    totalRoadLengthKm: TRANSPORT_INFRASTRUCTURE.reduce((sum, r) => sum + (r.properties.lengthKm as number), 0),
    totalDailyTraffic: TRANSPORT_INFRASTRUCTURE.reduce((sum, r) => sum + (r.properties.dailyTraffic as number), 0),
    totalCapacity: TRANSPORT_INFRASTRUCTURE.reduce((sum, r) => sum + (r.properties.capacity as number), 0),
    publicTransportRidership: PUBLIC_TRANSPORT_ROUTES.reduce((sum, r) => sum + (r.properties.dailyRidership as number), 0),
    publicTransportRoutes: PUBLIC_TRANSPORT_ROUTES.length
  },
  water: {
    totalProductionM3Day: WATER_INFRASTRUCTURE
      .filter(w => w.category === 'water_intake' || w.category === 'water_treatment')
      .reduce((sum, w) => sum + (w.properties.currentProductionM3Day as number || w.properties.currentThroughputM3Day as number || 0), 0),
    totalCapacityM3Day: WATER_INFRASTRUCTURE
      .filter(w => w.category === 'water_intake' || w.category === 'water_treatment')
      .reduce((sum, w) => sum + (w.properties.capacityM3Day as number || 0), 0),
    totalDemandM3Day: WATER_ZONES.reduce((sum, z) => sum + (z.properties.demandM3Day as number), 0),
    totalSupplyM3Day: WATER_ZONES.reduce((sum, z) => sum + (z.properties.supplyM3Day as number), 0),
    totalNetworkKm: WATER_ZONES.reduce((sum, z) => sum + (z.properties.networkLengthKm as number), 0),
    avgLossesPercent: WATER_ZONES.reduce((sum, z) => sum + (z.properties.lossesPercent as number), 0) / WATER_ZONES.length,
    reservoirCapacityM3: WATER_INFRASTRUCTURE
      .filter(w => w.category === 'reservoir')
      .reduce((sum, w) => sum + (w.properties.capacityM3 as number), 0),
    reservoirCurrentM3: WATER_INFRASTRUCTURE
      .filter(w => w.category === 'reservoir')
      .reduce((sum, w) => sum + (w.properties.currentLevelM3 as number), 0)
  },
  energy: {
    totalGenerationCapacityMW: ENERGY_INFRASTRUCTURE
      .filter(e => e.category === 'power_plant')
      .reduce((sum, e) => sum + (e.properties.electricalCapacityMW as number), 0),
    totalCurrentGenerationMW: ENERGY_INFRASTRUCTURE
      .filter(e => e.category === 'power_plant')
      .reduce((sum, e) => sum + (e.properties.currentElectricalMW as number), 0),
    totalSubstationCapacityMVA: ENERGY_INFRASTRUCTURE
      .filter(e => e.category === 'substation')
      .reduce((sum, e) => sum + (e.properties.totalCapacityMVA as number), 0),
    totalCurrentLoadMVA: ENERGY_INFRASTRUCTURE
      .filter(e => e.category === 'substation')
      .reduce((sum, e) => sum + (e.properties.currentLoadMVA as number), 0),
    totalDemandMWhDay: ENERGY_ZONES.reduce((sum, z) => sum + (z.properties.demandMWhDay as number), 0),
    totalSupplyMWhDay: ENERGY_ZONES.reduce((sum, z) => sum + (z.properties.supplyMWhDay as number), 0),
    totalPeakDemandMW: ENERGY_ZONES.reduce((sum, z) => sum + (z.properties.peakDemandMW as number), 0),
    totalNetworkKm: ENERGY_ZONES.reduce((sum, z) => sum + (z.properties.networkLengthKm as number), 0),
    avgLossesPercent: ENERGY_ZONES.reduce((sum, z) => sum + (z.properties.lossesPercent as number), 0) / ENERGY_ZONES.length
  }
};