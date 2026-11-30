# Vendored barcode encoder

Runtime: **bwip-js 4.7.0**, unmodified browser distribution, MIT license; upstream
BWIPP copyright/license headers retained in the distribution. `BWIP-LICENSE`
contains the package license.

- Source: https://github.com/metafloor/bwip-js
- Distribution: https://cdn.jsdelivr.net/npm/bwip-js@4.7.0/dist/bwip-js-min.js
- License: https://cdn.jsdelivr.net/npm/bwip-js@4.7.0/LICENSE
- SVG API: https://github.com/metafloor/bwip-js#svg-all-platforms

`build.py` embeds this once in the top document. No CDN/runtime network dependency.
The grid renders only compact controls; SVG generation occurs on preview open.

## Independent software decoder (test only)

`tests/barcode-preview.cjs` decodes rasterized generated SVGs using independently
implemented **@zxing/library 0.21.3**. It is not shipped in the application.

```sh
curl -L --fail -o /tmp/sevago-zxing.min.js \
  https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js
SEVAGO_TEST_URL=http://127.0.0.1:6191 node tests/barcode-preview.cjs
```

Set `SEVAGO_ZXING_PATH` for another local decoder file path. This follows the
repository's existing local Playwright import convention. Software round-trip
verification does not replace acceptance on the factory scanner/display setup.

Encoder SHA-256: `fcebb451031fddc0d72aedaaf1476012f591b4dbcb79812122dc177bbf94311b`.
