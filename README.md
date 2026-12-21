# Simulador de Viabilidade de Eletroposto

Projeto próprio de Gustavo Zuza para avaliar, com premissas transparentes e editáveis, se um ponto de recarga para veículos elétricos pode fechar financeiramente.

A ferramenta estima energia vendida, receita, custos, resultado operacional, margem, ponto de equilíbrio, presets editáveis por tipo de ponto (condomínio, comércio, rodovia, centro automotivo e frota), cenários de ocupação, sensibilidade, projeção anual e payback simples.

> Os valores iniciais são exemplos de planejamento. Eles não representam preços de mercado garantidos nem promessa de rentabilidade.

## Como executar

Não há dependências externas. Na raiz do projeto:

```bash
npm start
```

Depois abra `http://localhost:8000`.

Alternativamente:

```bash
python3 -m http.server 8000
```

## Testes

```bash
npm test
```

Os testes cobrem o cenário padrão, ausência de payback em operação negativa, ponto de equilíbrio, ordenação dos cenários, projeção, sensibilidade e os presets por tipo de ponto.

## Estrutura

```text
.
├── index.html
├── src/
│   ├── app.js          # interface e renderização
│   ├── calculator.js   # regras financeiras puras e testáveis
│   └── styles.css
├── tests/
│   └── calculator.test.js
└── docs/
    └── ROADMAP.md
```

## Modelo de cálculo

```text
energia vendida/mês =
  carregadores × potência média × horas/dia × dias/mês × ocupação

resultado mensal =
  receita bruta
  − custo da energia
  − plataforma e meios de pagamento
  − impostos estimados
  − custos fixos

payback simples =
  investimento inicial ÷ resultado operacional mensal
```

O ponto de equilíbrio é calculado a partir da contribuição por kWh depois de energia, taxas e impostos.

## Limitações importantes

Antes de uma decisão de investimento, é necessário validar:

- demanda real do local e perfil dos usuários;
- capacidade da rede, demanda contratada e custo da obra elétrica;
- licenças, contrato do ponto e responsabilidades de manutenção;
- disponibilidade e vida útil dos carregadores;
- tarifas de energia, bandeiras, impostos e taxas comerciais aplicáveis;
- sazonalidade, concorrência e crescimento da frota elétrica na região.

## Direção do produto

A versão inicial é uma ferramenta de decisão. Evoluções naturais incluem comparação de locais, relatórios compartilháveis, histórico de simulações, dados públicos de tarifas, alertas de oportunidades e uma camada recorrente para instaladores e operadores. Veja `docs/ROADMAP.md`.
