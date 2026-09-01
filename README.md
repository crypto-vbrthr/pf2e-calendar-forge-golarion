# Calendar Forge: Golarion

Localized Golarion content provider for Calendar Forge 0.6.0+.


## Part of the Forge Suite

**Calendar Forge: Golarion** is part of the **Forge Suite**, a growing collection of Foundry VTT modules and add-ons built for the busy Game Master. The suite is designed to reduce preparation and bookkeeping, make common GM tasks easier, and add useful tools that help make running and playing campaigns smoother and more enjoyable.

An overview of the Forge Suite, its modules, add-ons, and shared documentation is available here:

**Forge Suite:** https://github.com/crypto-vbrthr/pf2e-forge-suite


## Feedback, Bug Reports & Feature Requests

Found a bug, have an idea for an improvement, or would like to suggest a new feature?

Feedback is always welcome. Please feel free to open a new **GitHub Issue** at any time, whether you want to report a problem, suggest a quality-of-life improvement, propose a new feature, or share an idea for how the module could be made more useful.

When reporting a bug, please include as much relevant information as possible, such as the Foundry VTT version, PF2e system version, module version, steps to reproduce the issue, and any console errors or screenshots that may help identify the problem.

Suggestions and feature requests are equally welcome. Even small ideas can lead to useful improvements.

**Open an issue here:** https://github.com/crypto-vbrthr/pf2e-calendar-forge-golarion/issues


## 0.2.0 – Earth-name correspondence

The Absalom Reckoning months and weekdays now include optional alternate labels that map them to their Earth-calendar counterparts. Calendar Forge 0.6.0 can display these secondary names per client, for example `Rova (September)` or a setting weekday together with `Friday`. The canonical Golarion labels remain primary and calendar arithmetic is unchanged.

The alternate labels use Calendar Forge core localization keys, so the Earth names automatically follow Foundry's current language. Users who prefer a fully in-world calendar can simply leave **Show alternate month and weekday names** disabled.

## PF2e World Clock synchronization

The provider aligns Absalom Reckoning with the PF2e system World Clock without creating a second running clock. It reads PF2e's `worldCreatedOn` baseline and translates it into a Calendar Forge anchor while Foundry `game.time.worldTime` remains the only advancing time value.

After installing into an existing world, open **Calendar Forge → Content Providers** and use **Synchronize with system clock** if the calendar has not yet been aligned. Applying the provider's suggested defaults also aligns the clock automatically when no world-specific anchor has been saved yet.

Somal uses a calendar-date lunar reference (`1 Abadius 4712`) rather than an arbitrary `worldTime = 0` reference. This keeps moon phases attached to the intended Golarion dates even when an existing PF2e world uses a different world-time epoch.

## Content

- Absalom Reckoning calendar
- localized German and English Golarion month and weekday labels
- optional localized Earth-equivalent month and weekday names
- Inner Sea and Absalom regional profiles
- temperate Inner Sea seasons
- Somal with eight moon phases
- recurring Golarion holidays
- no historical chronology content
