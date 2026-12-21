# EV Charging Station Feasibility Simulator

A personal software project by Gustavo Zuza for evaluating whether an electric-vehicle charging point can be financially viable under transparent, editable assumptions.

The simulator estimates energy sold, revenue, operating costs, monthly and annual results, operating margin, break-even occupancy, simple payback, sensitivity and multi-year cumulative cash flow.

> The initial values are planning examples. They are not guaranteed market prices or a promise of financial return.

## Why I built it

I study Software Engineering and work with electric-vehicle sales. Charging infrastructure is often discussed without a clear way to test the underlying financial assumptions. This project turns those assumptions into an explicit model and shows how sensitive the result is to occupancy, selling price and energy cost.

## Features

- Editable site presets for condominiums, retail, highways, automotive centers and fleets
- Editable investment, charger count and power, operating hours and occupancy
- Editable price per kWh, energy cost, platform fees, taxes and fixed costs
- Monthly revenue, cost breakdown, operating result and margin
- Break-even occupancy and simple payback
- Pessimistic, base and optimistic occupancy scenarios
- Multi-year projection with demand growth and price/cost adjustments
- Sensitivity analysis for occupancy, price and energy cost
- Print-friendly report view
- Financial engine separated from the interface and covered by automated tests

## Run locally

No external dependencies are required.

```bash
npm start
```

Then open `http://localhost:8000`.

## Run tests

```bash
npm test
```

## Project structure

```text
.
├── index.html
├── src/
│   ├── app.js          # interface and rendering
│   ├── calculator.js   # pure, testable financial rules
│   └── styles.css
├── tests/
│   └── calculator.test.js
└── docs/
    └── ROADMAP.md
```

## Calculation model

```text
energy sold per month =
  chargers × average power × hours/day × days/month × occupancy

monthly result =
  gross revenue
  − energy cost
  − platform and payment fees
  − estimated taxes
  − fixed costs

simple payback =
  initial investment ÷ monthly operating result
```

## Limitations

This is a planning estimate. A real investment decision also requires validation of local demand, electrical capacity, contracted demand, construction costs, permits, site contracts, maintenance, charger availability, energy tariffs, taxes and competition.

## Roadmap

- Compare two or more locations side by side
- Generate shareable reports with assumptions and sources
- Save simulation history and assumption versions
- Add public tariff and regional indicators with source and date
- Build a location score using public or synthetic data

The project does not use employer, client or university code, confidential information or personal data from third parties.
