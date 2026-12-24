# Client Collaboration demo

Sample data for the Client Collaboration public demo lives in `fixtures.ts`. The route and availability live in `demo-config.ts` and are registered in `demos/registry.ts`.

The interactive screen is rendered by the Next.js route `/applications/client-collaboration/demo`. It keeps state in the browser and does not call production billing, invoicing, or automation services.
