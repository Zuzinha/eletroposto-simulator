const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const nonNegative = (value) => Math.max(0, Number(value) || 0);

export const DEFAULT_INPUT = Object.freeze({
  investment: 120000,
  chargers: 2,
  powerKw: 60,
  hoursPerDay: 14,
  daysPerMonth: 30,
  occupancyPercent: 12,
  pricePerKwh: 2.2,
  energyCostPerKwh: 0.85,
  platformFeePercent: 8,
  taxPercent: 6,
  fixedMonthlyCosts: 3500,
  annualDemandGrowthPercent: 15,
  annualPriceAdjustmentPercent: 5,
  annualCostAdjustmentPercent: 5,
  horizonYears: 5,
});

// Editable starting points by site type. These are synthetic planning
// examples, not market quotes: every value stays visible and editable.
export const SITE_PRESETS = Object.freeze({
  condominium: Object.freeze({
    label: 'Condomínio residencial',
    description: 'Recarga mais lenta e longa permanência; ocupação inicial menor.',
    input: Object.freeze({ investment: 60000, chargers: 2, powerKw: 22, hoursPerDay: 24, daysPerMonth: 30, occupancyPercent: 8, pricePerKwh: 1.9, energyCostPerKwh: 0.8, fixedMonthlyCosts: 1500 }),
  }),
  commerce: Object.freeze({
    label: 'Comércio / shopping',
    description: 'Fluxo durante o horário comercial, com recarga rápida.',
    input: Object.freeze({ investment: 120000, chargers: 2, powerKw: 60, hoursPerDay: 14, daysPerMonth: 30, occupancyPercent: 12, pricePerKwh: 2.2, energyCostPerKwh: 0.85, fixedMonthlyCosts: 3500 }),
  }),
  highway: Object.freeze({
    label: 'Rodovia / posto de estrada',
    description: 'Alta potência e operação contínua; investimento e custos maiores.',
    input: Object.freeze({ investment: 700000, chargers: 4, powerKw: 120, hoursPerDay: 24, daysPerMonth: 30, occupancyPercent: 7, pricePerKwh: 2.6, energyCostPerKwh: 0.9, fixedMonthlyCosts: 10000 }),
  }),
  autoCenter: Object.freeze({
    label: 'Centro automotivo / oficina',
    description: 'Um carregador rápido aproveitando estrutura e clientes existentes.',
    input: Object.freeze({ investment: 70000, chargers: 1, powerKw: 60, hoursPerDay: 10, daysPerMonth: 26, occupancyPercent: 10, pricePerKwh: 2.2, energyCostPerKwh: 0.85, fixedMonthlyCosts: 2000 }),
  }),
  fleet: Object.freeze({
    label: 'Frota / uso cativo',
    description: 'Uso previsível em dias úteis; preço interno menor e ocupação maior.',
    input: Object.freeze({ investment: 300000, chargers: 6, powerKw: 60, hoursPerDay: 12, daysPerMonth: 26, occupancyPercent: 25, pricePerKwh: 1.6, energyCostPerKwh: 0.8, fixedMonthlyCosts: 6000 }),
  }),
});

export function getSitePreset(key) {
  const preset = SITE_PRESETS[key];
  if (!preset) return null;
  return { label: preset.label, description: preset.description, input: { ...DEFAULT_INPUT, ...preset.input } };
}

export function normalizeInput(input = {}) {
  const merged = { ...DEFAULT_INPUT, ...input };
  return {
    investment: nonNegative(merged.investment),
    chargers: Math.max(1, Math.round(nonNegative(merged.chargers) || 1)),
    powerKw: nonNegative(merged.powerKw),
    hoursPerDay: clamp(nonNegative(merged.hoursPerDay), 0, 24),
    daysPerMonth: clamp(nonNegative(merged.daysPerMonth), 0, 31),
    occupancyPercent: clamp(nonNegative(merged.occupancyPercent), 0, 100),
    pricePerKwh: nonNegative(merged.pricePerKwh),
    energyCostPerKwh: nonNegative(merged.energyCostPerKwh),
    platformFeePercent: clamp(nonNegative(merged.platformFeePercent), 0, 100),
    taxPercent: clamp(nonNegative(merged.taxPercent), 0, 100),
    fixedMonthlyCosts: nonNegative(merged.fixedMonthlyCosts),
    annualDemandGrowthPercent: Number(merged.annualDemandGrowthPercent) || 0,
    annualPriceAdjustmentPercent: Number(merged.annualPriceAdjustmentPercent) || 0,
    annualCostAdjustmentPercent: Number(merged.annualCostAdjustmentPercent) || 0,
    horizonYears: clamp(Math.round(nonNegative(merged.horizonYears) || 1), 1, 20),
  };
}

export function calculateScenario(rawInput = {}) {
  const input = normalizeInput(rawInput);
  const capacityKwh = input.chargers * input.powerKw * input.hoursPerDay * input.daysPerMonth;
  const energySoldKwh = capacityKwh * (input.occupancyPercent / 100);
  const grossRevenue = energySoldKwh * input.pricePerKwh;
  const energyCost = energySoldKwh * input.energyCostPerKwh;
  const platformFees = grossRevenue * (input.platformFeePercent / 100);
  const taxes = grossRevenue * (input.taxPercent / 100);
  const totalCosts = energyCost + platformFees + taxes + input.fixedMonthlyCosts;
  const monthlyResult = grossRevenue - totalCosts;
  const annualResult = monthlyResult * 12;
  const operatingMarginPercent = grossRevenue > 0 ? (monthlyResult / grossRevenue) * 100 : null;
  const paybackMonths = monthlyResult > 0 ? input.investment / monthlyResult : null;

  const contributionPerKwh =
    input.pricePerKwh * (1 - input.platformFeePercent / 100 - input.taxPercent / 100) -
    input.energyCostPerKwh;
  const breakEvenKwh =
    contributionPerKwh > 0 ? input.fixedMonthlyCosts / contributionPerKwh : null;
  const breakEvenOccupancyPercent =
    breakEvenKwh !== null && capacityKwh > 0 ? (breakEvenKwh / capacityKwh) * 100 : null;

  return {
    input,
    capacityKwh,
    energySoldKwh,
    grossRevenue,
    energyCost,
    platformFees,
    taxes,
    fixedMonthlyCosts: input.fixedMonthlyCosts,
    totalCosts,
    monthlyResult,
    annualResult,
    operatingMarginPercent,
    paybackMonths,
    paybackYears: paybackMonths === null ? null : paybackMonths / 12,
    contributionPerKwh,
    breakEvenKwh,
    breakEvenOccupancyPercent,
  };
}

export function calculateScenarios(rawInput = {}) {
  const input = normalizeInput(rawInput);
  return {
    pessimistic: calculateScenario({
      ...input,
      occupancyPercent: clamp(input.occupancyPercent * 0.7, 0, 100),
    }),
    base: calculateScenario(input),
    optimistic: calculateScenario({
      ...input,
      occupancyPercent: clamp(input.occupancyPercent * 1.3, 0, 100),
    }),
  };
}

export function calculateProjection(rawInput = {}) {
  const input = normalizeInput(rawInput);
  const years = [];
  let cumulative = -input.investment;

  for (let year = 1; year <= input.horizonYears; year += 1) {
    const elapsed = year - 1;
    const demandFactor = Math.pow(1 + input.annualDemandGrowthPercent / 100, elapsed);
    const priceFactor = Math.pow(1 + input.annualPriceAdjustmentPercent / 100, elapsed);
    const costFactor = Math.pow(1 + input.annualCostAdjustmentPercent / 100, elapsed);
    const scenario = calculateScenario({
      ...input,
      occupancyPercent: clamp(input.occupancyPercent * demandFactor, 0, 100),
      pricePerKwh: input.pricePerKwh * priceFactor,
      energyCostPerKwh: input.energyCostPerKwh * costFactor,
      fixedMonthlyCosts: input.fixedMonthlyCosts * costFactor,
    });
    cumulative += scenario.annualResult;
    years.push({
      year,
      occupancyPercent: scenario.input.occupancyPercent,
      energySoldKwh: scenario.energySoldKwh * 12,
      grossRevenue: scenario.grossRevenue * 12,
      totalCosts: scenario.totalCosts * 12,
      annualResult: scenario.annualResult,
      cumulative,
    });
  }

  return years;
}

export function calculateSensitivity(rawInput = {}) {
  const input = normalizeInput(rawInput);
  const base = calculateScenario(input).monthlyResult;
  const variations = [
    {
      key: 'occupancy',
      label: 'Ocupação',
      down: { occupancyPercent: clamp(input.occupancyPercent * 0.9, 0, 100) },
      up: { occupancyPercent: clamp(input.occupancyPercent * 1.1, 0, 100) },
    },
    {
      key: 'price',
      label: 'Preço por kWh',
      down: { pricePerKwh: input.pricePerKwh * 0.9 },
      up: { pricePerKwh: input.pricePerKwh * 1.1 },
    },
    {
      key: 'energyCost',
      label: 'Custo da energia',
      down: { energyCostPerKwh: input.energyCostPerKwh * 0.9 },
      up: { energyCostPerKwh: input.energyCostPerKwh * 1.1 },
    },
  ];

  return variations.map((variation) => ({
    key: variation.key,
    label: variation.label,
    base,
    minus10Percent: calculateScenario({ ...input, ...variation.down }).monthlyResult,
    plus10Percent: calculateScenario({ ...input, ...variation.up }).monthlyResult,
  }));
}

export function classifyViability(result) {
  if (result.monthlyResult <= 0) {
    return {
      level: 'negative',
      title: 'Não fecha nas premissas atuais',
      message: 'A operação não cobre os custos. Revise ocupação, preço, investimento e custos fixos antes de avançar.',
    };
  }
  if (result.paybackMonths !== null && result.paybackMonths <= 36 && result.operatingMarginPercent >= 20) {
    return {
      level: 'strong',
      title: 'Premissas fortes, com validação pendente',
      message: 'Margem e payback parecem saudáveis, mas a decisão ainda depende de demanda local, obra elétrica, licenças e disponibilidade.',
    };
  }
  if (result.paybackMonths !== null && result.paybackMonths <= 60) {
    return {
      level: 'moderate',
      title: 'Pode fechar, mas é sensível à ocupação',
      message: 'Teste o cenário pessimista e confirme demanda, tarifa, demanda contratada e custos de instalação.',
    };
  }
  return {
    level: 'weak',
    title: 'Payback longo nas premissas atuais',
    message: 'O resultado é positivo, mas o retorno demora. Um investimento menor ou ocupação maior mudaria bastante o desenho.',
  };
}
