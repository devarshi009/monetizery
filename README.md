# Monetizely Quoting Tool

A lightweight quoting app built with Next.js, TypeScript, and MongoDB. It lets you define a simple product catalog, build a quote, and open a shareable quote view with visible line-item math.

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Make sure MongoDB is running locally and that the app can reach:
   ```bash
   mongodb://127.0.0.1:27017/monetizery
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## Tests

Install dependencies first:

```bash
npm install
```

Run the unit tests:

```bash
npm run test -- --run
```

Run the pricing test file only:

```bash
npm run test:run lib/pricing.test.ts
```



## Assumptions

- The app uses a single simple catalog and a single quote builder experience for this exercise.
- Term discounts are applied uniformly across all products: annual = 15% off, two-year = 25% off.
- Add-ons are priced per quote at the time of creation, and per-seat add-ons use the selected seat count for the add-on.
- The shareable quote page is read-only and does not require authentication.

## Design decisions

- I chose a single-page experience so an analyst can define catalog data and build a quote without switching contexts.
- I used MongoDB because it fits the requirement for a simple persisted backend and is straightforward to deploy on Vercel with a connection string.
- I kept the UI intentionally simple and focused on correctness of the pricing logic and visibility of the calculations.

## Questions I would ask

- Should catalog editing be available to multiple users, or is a single analyst workflow enough for this tool?
- Should add-on pricing rules become more complex in future versions, or is the current fixed/per-seat/percentage model sufficient?
- Would you want quote editing, version history, or deletion in a later iteration?

## What I would build next

- Better catalog persistence with a dedicated catalog editor and saved catalog versions.
- More robust quote management, including editing and duplicate quote actions.
- PDF export and email sharing for the generated quote.
