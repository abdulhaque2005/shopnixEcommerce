# Shopnix

Shopnix is an English-language shopping marketplace built with Next.js, TypeScript, and Tailwind CSS. Product prices are displayed in Indian rupees using a daily reference exchange rate.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To run the optional Express product API alongside Next.js:

```bash
npm run dev:all
```

The storefront fetches its catalog from DummyJSON and its reference USD-to-INR rate from ExchangeRate-API. Internet access is required for catalog data, currency conversion, and remote product images. Checkout is a preview and does not process payments.
