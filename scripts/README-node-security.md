# Temporary Lambda Node security runtime

The Lambda startup wrapper uses checksum-verified Node 22.23.5, which includes the November 2026 security fixes. SST configures the wrapper through `AWS_LAMBDA_EXEC_WRAPPER` and keeps the AWS runtime interface and startup arguments. [Node 22.23.5 release](https://nodejs.org/en/blog/release/v22.23.5)

Run `npm run security:runtime-layers` before deployment. The standard-library Python builder downloads official Node release archives, validates SHA256 against the official manifest, and creates architecture-specific ZIPs under ignored `.sst/node-security-layers`. No binaries belong in Git. SST owns both layer versions and attaches the corresponding binary to every current application Lambda. Cold starts log only the actual Node version and architecture for verification.

The Node layer adds about119MiB on x64. Check combined uncompressed Lambda code plus all layers stays below250MiB, especially PDF/Chromium bundles. Verify real cold-start version logs for all functions after deployment; runtime labels and INIT_START's managed-runtime version alone do not identify the wrapper's interpreter.

The dependency lockfile pins Next, OpenNext, and Sharp. The SST build runs the installed OpenNext CLI and sets `SHARP_VERSION` because the adapter installs its own copy for the image optimizer. Verify the emitted optimizer package and Linux ARM64 native dependencies.

Remove the temporary layer/wrapper once fresh managed-runtime diagnostics and vendor patch evidence demonstrate the required fixes. Keep Next/Sharp patches, supported runtime selection, account, stage, domain, storage and application data unchanged. These transforms currently cover Node ZIP functions; review explicitly before adding another runtime/container function.

AWS mechanism: https://docs.aws.amazon.com/lambda/latest/dg/runtimes-modify.html

The generated revalidation seeder bundles its AWS SDK explicitly via scripts/bundle-runtime-sdk.mjs. Upstream Node does not implement the managed runtime's ESM NODE_PATH extension. The post-build checks reject remaining external AWS SDK imports in this helper.

Servobill's normal deploy command now builds a disposable snapshot and performs all serverless-only preparation there. It preserves the primary checkout, SQL dependencies used by Docker, existing local invoice edits and private environment-file permissions. It never invokes git reset or git checkout. `npm run deploy -- --prepare-only` prepares a snapshot without deployment; remove that returned temporary directory after inspection. The deploy stage remains prod and the existing provider remains6.66.2; no SST4/provider state migration is required.
