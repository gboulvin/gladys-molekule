# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Fixed

- The e-mail field of the configuration used the type `text`, which the store rejects: it is now `string`.

### Added

- First version of the Molekule integration (cloud only): each purifier of the account becomes a Gladys device with power, fan speed (1 to 6) and remaining filter life.
- Scene triggers `filter_low` and `purifier_offline`, scene actions `set_power`, `set_fan_speed` and `refresh`, and the `purifiers` dashboard widget.
- Configuration of the Molekule account, refresh interval and filter-low threshold, with a connection test button.
- Descriptions, texts and documentation in English, French, German and Spanish; cover image drawn for the integration.

### Changed

- `@gladysassistant/integration-sdk` is already at its latest version (0.16.1): no upgrade needed.

### Removed

- The demo devices and the weather example of the template.

[Unreleased]: https://github.com/gboulvin/gladys-molekule/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-molekule/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-molekule/releases/tag/v1.1.0
