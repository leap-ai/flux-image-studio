# FLUX.2 Pro text-to-image app with the Leap API

Build a JavaScript image generator. Set an aspect ratio and seed, get a quote, then make one image.

[Use this template](https://github.com/leap-ai/flux-image-studio/generate) · [Leap docs](https://www.tryleap.ai/docs/quickstart) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_readme)

![Local demo of FLUX.2 Pro text-to-image app with the Leap API](preview.png)

## Try the local demo

Use Node.js 22.13 or newer. The app has no package dependencies. The demo makes no calls to Leap.

```sh
git clone https://github.com/leap-ai/flux-image-studio.git
cd flux-image-studio
npm test
npm start
```

Open [http://127.0.0.1:4311](http://127.0.0.1:4311). Select **Check price**, then **Run demo**. Every demo prompt returns the same local SVG illustration.

## Connect to Leap

1. Stop the local server.
2. [Create a workspace key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_setup) with `generations:read` and `generations:write`.
3. Copy [`.env.example`](.env.example) to `.env` in this directory.
4. Set `LEAP_API_KEY` in that file. Set `LEAP_LIVE=1` to enable live mode.
5. Run `npm start` again. Reload the page and check for **Live**.

**Check price** sends the prompt and settings to Leap for a free quote.
**Generate** starts a paid run. Review the dollar amount first. A run that fails costs nothing.
Open the result to save it. The signed link expires after 24 hours.

## How it works

[client.js](client.js) runs in the browser. [leap.js](leap.js) runs on the server and talks to Leap.
[local.js](local.js) limits requests to the local address, checks the browser origin and serves only the demo files.

1. The server builds the [FLUX.2 Pro input](https://api.tryleap.ai/v1/public/models/black-forest-labs/flux-2-pro) from the prompt, shape and seed.
2. It calls [POST /v1/quotes](https://www.tryleap.ai/docs/pricing). The quote lasts five minutes in this app.
3. On confirmation it checks the price again. A change stops the request. A quote does not lock the price.
4. The server sends [POST /v1/generations](https://www.tryleap.ai/docs/generations) with an idempotency key. A retry uses the same key.
5. The browser checks the run until the image arrives. Reload the same tab to resume.

The server keeps run details in memory for up to 24 hours. A restart clears them.
If you lose the session, check your runs in Leap before you start another one.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.
Store each run and its idempotency key with its owner in a database.

For a 401, check the key on the server. For a 403, check its scopes.
For a 402, check your [plan and credit](https://www.tryleap.ai/docs/pricing).
For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors).

The Leap mark identifies the API provider. Replace it with your own branding for your project.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE)
