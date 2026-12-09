# Stellar Evolution Atlas companion · PR #11

## Entry point and publication boundary

- Feature entry: `web/cosmic-web/diagrams/stellar-transitions.html`.
- It is the companion linked by `web/cosmic-web/diagrams/index.html`, not a replacement for the original Physical Diagrams H–R tab.
- The base checked for this update was `cosmology-layer-v0.1` at `5f712b9c8c4888d622ef8f290a085fbcb7c38b3d`; original PR head was `f478544981882cc85a751cdc4bc7fc49192436d3`. The base is the published Pages branch (deployment 8185013065). The draft feature head does not publish the companion.
- The three views and all their assets are static, same-origin, project-relative, and have no runtime network or package requirements. Existing deployed .mjs assets were checked and served as `text/javascript`. The original public H–R page remained available during review. The companion is not expected to resolve publicly until the Pages branch is updated.
- Corrected the old companion's dangling `./white-dwarfs.html` link: that file is not on the PR base. The companion instead carries white-dwarf interpretation, a comparison point and linked cooling data, while preserving existing navigation. No duplicate HTML page or deployment was added.

## Scientific conventions

The catalogue contains 68 entries plus seven numerical model tracks, across nine groups. A spectral or light-curve classification is not a model for its engine. Schematic photospheric, disk and thermal paths use separate categories and source IDs; their individual example points are not fitted observations. Optical transient paths do not connect quiescent stars or white dwarfs directly to their ejecta. The chart never assigns a stellar effective temperature to a black hole, jet, disk system or unresolved composite. Thermal neutron-star and white-dwarf examples use the Newtonian blackbody approximation with fixed stated radii. In the 12 km neutron-star example, T = 1,000,000 K gives L ≈ 1.026 × 10²⁶ W (log₁₀ L/L☉ ≈ −0.572).

- **H–R:** inverse horizontal log-temperature axis, vertical log luminosity in L☉. Model sampling and replay order are not elapsed physical time. For a numerical sample, the readout reports the selected tabulated age.
- **Mass–radius–density:** logarithmic M☉ and km axes. Isolines and readouts use mean material density 3M/4πR³ in kg/m³. The curve Rₛ = 2GM/c² ≈ 2.95325 km per M☉ assumes zero spin. For Cygnus X-1 the mass is observationally inferred; the displayed radius is only a derived Schwarzschild comparison. No physical density is assigned to a horizon.
- **Accretion:** bolometric examples, not plotted X-ray band fluxes or apparent beamed jet luminosities. The hydrogen Eddington normalization is 1.26 × 10³⁸ erg/s per M☉, assuming spherical electron-scattering balance in ionised hydrogen. Fractional guides are 0.01, 0.1, 1 and 10 times that normalization. Composition, anisotropy, advection, relativistic effects and beaming are outside this calculation.
- **Sources and integration:** Each record links relevant literature, catalogues or a model archive. Matter Atlas, Nuclide Atlas, IAEA data, NIST atomic lines, nucleosynthesis/abundances and merger results are linked as context, not used as measured yields. Ejecta species identification does not measure all elemental production.

## Model subset provenance

### MIST v1.0 solar rotating (three H–R samples)

[MIST v1.0 archive](https://zenodo.org/records/8008601), CC BY 4.0; cite [Choi et al. (2016)](https://doi.org/10.3847/0004-637X/823/2/102). Archive: `MIST_v1.0_feh_p0.00_rotating_tracks.zip`; published whole-archive MD5 `88c43e52edc82f8374fbfab2a1569014`. Only the required members were retrieved with HTTP Range, inflated and checked against central-directory size and CRC, so the whole archive was not downloaded or hashed. Member prefix: `feh_p0.00_afe_p0.0_vvcrit0.4_TP/eeps/`. Headers specify [Fe/H]=[α/Fe]=0, v/vcrit=0.4 and MESA r7503.

| Member | CRC32 | Inflated member SHA-256 |
|---|---|---|
| `00050M.track.eep` | `0e700f1b` | `9845201b09cb374be249c4501904b7445e0a721e60af74d2be527bb9883dc4b9` |
| `00100M.track.eep` | `178c8d8c` | `706f92306ba209f1228b1c63d87d1739fbfb1411ca1c70c564159babf552f473` |
| `00800M.track.eep` | `d1b43cbf` | `b854ae4543bae57f1e2a233b42001aa577b9ae2cd4966ee75981069619dd86ee` |

To reproduce with the published ZIP, use `unzip -p <zip> <member> | sha256sum` for each inflated member. Select the EEP indices in `stellar-models.mjs` from the table header and row order; copy age in years, transform `log_Teff` to 10^log_Teff rounded to 0.01 K, and retain log luminosity rounded to six decimal places. The 0.5 M☉ sample stops at EEP 289, not at stellar death. The existing **v1.2** manifest is unchanged and is still a provider contract, not a bundled v1.2 grid. No explosion or cooling extrapolation was added.

### Sonora Bobcat (three substellar H–R and mass–radius samples)

[Marley et al. (2021) model release](https://zenodo.org/records/5063476), CC BY 4.0. Cloud-free, [M/H]=0, solar C/O rows copied from the [pinned SEDA-bundled mass table](https://github.com/suarezgenaro/seda/blob/c1bc1d2dea7a1ce25d8621725ca3f1b909bf82a6/seda/evolution_aux/Sonora_Bobcat/nc%2B0.0_co1.0_mass) (Git blob `d64073b5739c844f3e04f0beb9e18908eedf7737`). Select the age rows at 0.015, 0.03 and 0.06 M☉ from `stellar-models.mjs`. Convert R☉ to km with 695,700 km/R☉; no interpolation of input data. Numerical [MIST white-dwarf cooling files](https://doi.org/10.5281/zenodo.15242047) are linked, not embedded in this compact preview.

### STELUM (one white-dwarf cooling model)

[Bédard, Blouin & Cheng (2024)](https://doi.org/10.1038/s41586-024-07102-y), [STELUM supplementary data](https://doi.org/10.5281/zenodo.10201676), CC BY 4.0. Verified whole `Q-branch-suppl.zip` MD5 `2de13a9339d4c145d78edb3ae12a4053`. Member `Q-branch-suppl/STELUM_sequences/100_30PR30_STD.txt`, inflated SHA-256 `369e2fb05731c0d4afe09198cd4b5007f192d225f0bed6084db856bf8be75509`. This is the 1 M☉ standard no-distillation sequence with log q(H)=−6, log q(He)=−3 and X(²²Ne)=0.030; use the selected native age rows, not an observational fit. Radius unit conversion matches Sonora.

## Verification commands

From repository root:

```sh
node --test test/stellar-atlas.test.mjs
npm run test:atlas-frames
CHROMIUM_PATH=/path/to/chromium node test/stellar-atlas.browser.cjs
git diff --check
```

Node 22+; browser suite uses an available Playwright installation and a Chromium binary. Neither is a page dependency. The suite serves a local GitHub-style `/uranometria/` prefix, blocks off-origin requests and tests desktop plus two mobile widths. It checks view switching, keyboard activation, layer and pathway filters, physical guide/observation toggles, scrubbing, replay, reduced-motion behaviour, valid/invalid Eddington input, standalone SVG download and parsed XML, model selection, and round-trip navigation with the original H–R controls. No new GitHub Actions workflow or production release is part of this change. Public smoke and cross-browser/device checks remain separate from local Chromium coverage.
