# Changelog

## 1.1.8

- Compare card tiers and see pending filters and full price caps on narrow screens.

## 1.1.7

- Reject impossible calendar dates before deduplicating sales so a malformed record cannot hide a valid transaction. Preserve leap days and apply timestamp offsets after checking the written date.

## 1.1.6

- Show the applied listing count and tier status beside Search, add Clear tier and apply the intended tier in sample searches. Improve narrow-screen spacing and document the shipping-inclusive budget example.
- Discard invalid and future sales before deduplication so they cannot hide a valid transaction with the same ID.
- Share listing ranking across searches and comparisons, reuse market calculations and save browser screenshots in the test output directory.

## 1.1.5

- Show unapplied filters beside Search without moving the button. Place matching listings above the evidence panel.
- Fit the header and card results on narrow screens and stack listing actions at the smallest widths.
- Include the dependency updates since 1.1.4, including the Terser security fix. The fictional data, scoring and six WebMCP tools are unchanged.

## 1.1.4

- Update Vite from 8.2.4 to 8.3.7 with patched Rolldown for [GHSA-p4f5-76q4-ffq7](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7). The affected condition is an explicitly network-exposed development server; the deployed static Worker is separate and the default development binding stays loopback.
- Point installation and stability guidance to this source release while preserving the earlier Node.js setup correction and immutable release assets.
- Retain the fictional records, exact-tier calculations, six WebMCP tools, interface, session-only workspace and existing HTML/asset response policies.

## 1.1.3

- Publish the current patched application and test dependencies with their frozen lockfile and supported Node.js range.
- Align the contribution guide with Node.js 24.15 or newer within 24.x, or Node.js 26+, and point installation and recovery guidance to this source delivery.
- Retain the fictional sample data, exact-tier calculations, interface and six WebMCP tool contracts.
- Include the verified CI artifact-transfer checks and guarded publisher in the source release.

## 1.1.2

- Preserve the application HTML with `Cache-Control: no-transform` while retaining the existing script content security policy and asset cache lifetime.
- Check GET and HEAD responses for the application shell and static assets over the local HTTP server.

## 1.1.1

- Apply available source-map-js and tinypool dependency patches with scoped overrides and the frozen lockfile.
- Clarify the first-use flow, fixed sample date, session reset behavior and disabled provider scaffolding.
- Add explicit MIT package metadata, a reproducible source ZIP with checksums, a fresh-source CI consumer and a guarded main-only publisher.
- Preserve the fictional data, calculation methodology, interface and six page-tool contracts.
