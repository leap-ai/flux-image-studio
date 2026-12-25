<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/flux-image-studio/main/artwork/mobile-dark.webp">
  <source media="(max-width: 600px)" srcset="https://raw.githubusercontent.com/leap-ai/flux-image-studio/main/artwork/mobile.webp">
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/leap-ai/flux-image-studio/main/artwork/desktop-dark.webp">
  <img src="https://raw.githubusercontent.com/leap-ai/flux-image-studio/main/artwork/desktop.webp" width="100%" alt="Say it. See it. A silk scarf in the wind on a ferry deck and a salt flat at dusk, from the FLUX.2 Pro gallery.">
</picture>

# FLUX.2 Pro text to image with Node.js

Set a seed and frame, then check the price before you make an image. [Make your own](#connect-to-leap).

[Use this template](https://github.com/leap-ai/flux-image-studio/generate) · [FLUX image quickstart](https://www.tryleap.ai/docs/quickstart?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_docs) · [FLUX.2 Pro images](https://www.tryleap.ai/models/black-forest-labs/flux-2-pro?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_product) · [Get an API key](https://app.tryleap.ai/go/api?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_readme)

**Try the sample without an API key.** Every prompt shows the same illustration. The demo runs on Node.js 22.13 or later with no packages to install.

[Connect a server key](#connect-to-leap) to use your own input. Check the price for free. A successful run uses paid credit.

```sh
git clone https://github.com/leap-ai/flux-image-studio.git
cd flux-image-studio && npm start
```

Open [http://127.0.0.1:4311](http://127.0.0.1:4311). Select **Check price**, then **Run demo**. Every demo prompt returns the same local SVG illustration.

## Examples made on Leap

[![FLUX.2 Pro made a ferry portrait, a salt flat at dusk and a runaway disco ball.](artwork/gallery.webp)](https://www.tryleap.ai/models/black-forest-labs/flux-2-pro?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_gallery)

[See the full gallery on Leap](https://www.tryleap.ai/models/black-forest-labs/flux-2-pro?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_gallery). These are examples from the public catalog. Your results will vary.

For a portrait like the gallery example, try **A silk scarf in the wind on a ferry deck, candid portrait at golden hour**. Select **2:3** and use the same seed when comparing two prompts.

<details>
<summary>See the local demo and run its tests</summary>

![FLUX prompt, seed and aspect ratio beside a sample cable car illustration](preview.png)

Run `npm test` to check success and error cases offline.

</details>

## Compare two prompts with the same seed

Keep the seed and shape fixed. Change “golden hour” to “blue hour” to compare lighting. A seed helps you control one variable. It cannot guarantee the same pixels across model revisions.

This is the body for `POST /v1/quotes`.

```json
{
  "model": "black-forest-labs/flux-2-pro",
  "input": {
    "prompt": "A silk scarf in the wind on a ferry deck, candid portrait at golden hour",
    "aspect_ratio": "2:3",
    "seed": 724,
    "n": 1
  }
}
```

Check the current `seed` range from your terminal with Node.js. This reads the public schema without a key. It sends no prompt or file and starts no run.

```sh
node --input-type=module <<'JS'
const response = await fetch("https://api.tryleap.ai/v1/public/models/black-forest-labs/flux-2-pro")
if (!response.ok) throw Error("Model lookup failed " + response.status)
const model = await response.json()
console.log(model.id, model.status, model.input_schema.properties.seed)
JS
```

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
2. It calls [POST /v1/quotes](https://www.tryleap.ai/docs/pricing?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_docs). The quote lasts five minutes in this app.
3. On confirmation it checks the price again. A change stops the request. A quote does not lock the price.
4. The server sends [POST /v1/generations](https://www.tryleap.ai/docs/generations?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_docs) with an idempotency key. A retry uses the same key.
5. The browser checks the run until the image arrives. Reload the same tab to resume.

The server keeps run details in memory for up to 24 hours. A restart clears them.
If you lose the session, check your runs in Leap before you start another one.

If the first submission times out, check your runs in Leap. **Resume this run** sends the same request and key if the server still needs a run ID. If Leap never received the original request, this can start a paid run at the current price.

## Before you publish your own app

Keep this example on a trusted computer. Anyone with local access can use the server.
Keep the key out of browser code, screenshots, logs and Git.
Add sign-in, per-user access checks, rate limits and a budget before you expose the server to other users.
Store each run and its idempotency key with its owner in a database.

For a 401, check the key on the server. For a 403, check its scopes.
For a 402, check your [plan and credit](https://www.tryleap.ai/docs/pricing?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_docs).
For a 429, wait before you retry. See [API errors](https://www.tryleap.ai/docs/errors?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_docs).

The MIT license covers the code. Replace the Leap branding and artwork when you publish your own app.

[More Leap examples](https://github.com/leap-ai) · [MIT license](LICENSE)

[Image generation API](https://www.tryleap.ai/developers/image-generation-api) · [All eight GitHub examples](https://www.tryleap.ai/docs/examples/github?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_examples) · [Leap API and MCP](https://www.tryleap.ai/developers?utm_source=github&utm_medium=referral&utm_campaign=leap_examples&utm_content=flux-image-studio_developers)
