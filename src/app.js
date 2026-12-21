import {
  calculateProjection,
  calculateScenario,
  calculateScenarios,
  calculateSensitivity,
  classifyViability,
  DEFAULT_INPUT,
  getSitePreset,
} from './calculator.js';

const form = document.querySelector('#simulatorForm');
const presetSelect = document.querySelector('#presetSelect');
const presetDescription = document.querySelector('#presetDescription');
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const percent = (value) => value === null ? '—' : `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
const money = (value) => currency.format(value || 0);

function fillForm(values) {
  Object.entries(values).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) field.value = value;
  });
}

function readForm() {
  return Object.fromEntries(
    [...form.elements]
      .filter((field) => field.name)
      .map((field) => [field.name, Number(field.value)]),
  );
}

function table(headers, rows) {
  return `<table><thead><tr>${headers.map((header) => `<th>${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function drawChart(projection) {
  const canvas = document.querySelector('#projectionChart');
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const padding = 48;
  const values = [projection[0] ? projection[0].cumulative - projection[0].annualResult : 0, ...projection.map((item) => item.cumulative)];
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const range = max - min || 1;
  const x = (index) => padding + (index / Math.max(1, values.length - 1)) * (width - padding * 2);
  const y = (value) => height - padding - ((value - min) / range) * (height - padding * 2);

  context.clearRect(0, 0, width, height);
  context.strokeStyle = '#cbd5e1';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(padding, y(0));
  context.lineTo(width - padding, y(0));
  context.stroke();

  context.strokeStyle = '#0f766e';
  context.lineWidth = 4;
  context.lineJoin = 'round';
  context.beginPath();
  values.forEach((value, index) => index === 0 ? context.moveTo(x(index), y(value)) : context.lineTo(x(index), y(value)));
  context.stroke();

  context.fillStyle = '#0f766e';
  values.forEach((value, index) => {
    context.beginPath();
    context.arc(x(index), y(value), 5, 0, Math.PI * 2);
    context.fill();
  });

  context.fillStyle = '#475569';
  context.font = '14px system-ui, sans-serif';
  context.fillText('Início', x(0) - 14, height - 16);
  projection.forEach((item, index) => context.fillText(`Ano ${item.year}`, x(index + 1) - 22, height - 16));
}

function render() {
  const input = readForm();
  const result = calculateScenario(input);
  const scenarios = calculateScenarios(input);
  const projection = calculateProjection(input);
  const sensitivity = calculateSensitivity(input);
  const verdict = classifyViability(result);

  const verdictElement = document.querySelector('#verdict');
  verdictElement.className = `panel verdict ${verdict.level}`;
  verdictElement.innerHTML = `<p class="eyebrow">Leitura inicial</p><h2>${verdict.title}</h2><p>${verdict.message}</p>`;

  document.querySelector('#energySold').textContent = `${number.format(result.energySoldKwh)} kWh`;
  document.querySelector('#grossRevenue').textContent = money(result.grossRevenue);
  document.querySelector('#monthlyResult').textContent = money(result.monthlyResult);
  document.querySelector('#operatingMargin').textContent = percent(result.operatingMarginPercent);
  document.querySelector('#payback').textContent = result.paybackMonths === null
    ? 'Sem payback'
    : `${result.paybackMonths.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} meses`;
  document.querySelector('#breakEven').textContent = result.breakEvenOccupancyPercent === null
    ? 'Não calculável'
    : percent(result.breakEvenOccupancyPercent);

  document.querySelector('#monthlyBreakdown').innerHTML = table(
    ['Item', 'Valor mensal'],
    [
      ['Receita bruta', money(result.grossRevenue)],
      ['Custo da energia', `− ${money(result.energyCost)}`],
      ['Plataforma e pagamentos', `− ${money(result.platformFees)}`],
      ['Impostos estimados', `− ${money(result.taxes)}`],
      ['Custos fixos', `− ${money(result.fixedMonthlyCosts)}`],
      ['<strong>Resultado operacional</strong>', `<strong>${money(result.monthlyResult)}</strong>`],
    ],
  );

  const scenarioRow = (label, scenario) => [
    label,
    percent(scenario.input.occupancyPercent),
    `${number.format(scenario.energySoldKwh)} kWh`,
    money(scenario.monthlyResult),
    scenario.paybackMonths === null ? 'Sem payback' : `${scenario.paybackMonths.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} meses`,
  ];
  document.querySelector('#scenarioTable').innerHTML = table(
    ['Cenário', 'Ocupação', 'Energia/mês', 'Resultado/mês', 'Payback'],
    [
      scenarioRow('Pessimista', scenarios.pessimistic),
      scenarioRow('Base', scenarios.base),
      scenarioRow('Otimista', scenarios.optimistic),
    ],
  );

  document.querySelector('#projectionTable').innerHTML = table(
    ['Ano', 'Ocupação', 'Receita anual', 'Resultado anual', 'Fluxo acumulado'],
    projection.map((item) => [
      item.year,
      percent(item.occupancyPercent),
      money(item.grossRevenue),
      money(item.annualResult),
      money(item.cumulative),
    ]),
  );
  drawChart(projection);

  document.querySelector('#sensitivityTable').innerHTML = table(
    ['Variável', '−10%', 'Base', '+10%'],
    sensitivity.map((item) => [item.label, money(item.minus10Percent), money(item.base), money(item.plus10Percent)]),
  );
}

fillForm(DEFAULT_INPUT);
presetSelect.addEventListener('change', () => {
  const preset = getSitePreset(presetSelect.value);
  if (!preset) return;
  fillForm(preset.input);
  presetDescription.textContent = `${preset.description} Valores de partida editáveis — confira investimento, tarifa e ocupação do local real.`;
  render();
});
form.addEventListener('input', (event) => {
  if (event.target !== presetSelect) presetSelect.value = '';
  render();
});
document.querySelector('#resetButton').addEventListener('click', () => { presetSelect.value = ''; fillForm(DEFAULT_INPUT); render(); });
document.querySelector('#printButton').addEventListener('click', () => window.print());
render();
