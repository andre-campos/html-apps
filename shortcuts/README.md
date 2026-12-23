# Apple Health shortcuts for HYROX

Four read-only export workflows. They use Find Health Samples and Get Details of Health Sample, not Health-writing actions or network requests. Generated files are **unsigned** until you sign them on your Mac.

| Workflow | Metrics | Lookback |
| --- | --- | --- |
| Workout Sync | Heart rate, exercise minutes, walking + running distance, active calories | 1 day HR; 7 days others |
| Recovery Sync | Resting HR, HRV, sleep, respiratory rate | 7 days |
| Nutrition Sync | Dietary energy, protein, carbs, fat, water, fiber | 7 days |
| Body Sync | Weight, body fat, lean mass, VO2 max | 14 days; VO2 max 30 days |

## Mac setup

Clone the repository, or pull the latest changes. From the repository root:

```sh
cd shortcuts
mkdir -p signed
for f in unsigned/*.shortcut; do
  shortcuts sign --mode anyone --input "$f" --output "signed/$(basename "$f")" || exit 1
done
open signed
```

Double-click the signed shortcuts in Finder to import them. With Shortcuts iCloud sync enabled, they should appear on the iPhone; alternatively AirDrop the signed files and open them on the iPhone. Run on the iPhone, not the Mac, and grant only the requested read permissions. Test each Find Health Samples action's type picker on your iPhone; labels may vary by iOS version and language.

The files are saved to the Shortcuts default folder (usually iCloud Drive/Shortcuts) as hyrox-health-<metric>.tsv, overwriting the previous export. To keep files exclusively on the phone, edit the Save File destination in each shortcut to an On My iPhone folder if supported. Do not save or commit exports in the repository. No data is sent to the website by the shortcut.

Open the HYROX Tracker, select **Health**, then import the exported TSV files (multiple selection supported). The tracker merges overlapping records by a composite key. It displays daily source-specific totals or averages, not clinical assessments. Its normal JSON backup includes imported samples. Export backups before clearing storage. A PWA cannot silently read Files; import is manual.

## Missing samples / troubleshooting

Some iOS versions fail a Find Health Samples action when there are no matching samples, and some type picker labels are device-dependent. Each metric is saved separately before the next query. If a group stops, remove unavailable metrics or generate individual shortcuts using Node.js 18+:

```sh
node generate.mjs unsigned-single --single
mkdir -p signed-single
for f in unsigned-single/*.shortcut; do
  shortcuts sign --mode anyone --input "$f" --output "signed-single/$(basename "$f")" || exit 1
done
open signed-single
```

To regenerate the four groups, run `node generate.mjs unsigned`. The checked-in files are unsigned XML plists, so Node is not required for the normal signing path. Use `plutil -lint unsigned/*.shortcut` to check plist syntax.

## Automation

After testing manually, create a Time of Day automation in Shortcuts on the iPhone and select Run Immediately. Health reads can fail when locked; check the generated files. Run Workout Sync after training, Recovery/Body in the morning, Nutrition in the evening. If an optional metric is absent, use individual shortcuts.

## Limitations

This is an initial implementation, not verified on physical iOS hardware. The workflows export quantity/category samples, not complete HKWorkout objects. Exercise minutes and walking + running distance are not equivalent to recorded workout duration or running-only mileage. Automatic matching, time-in-zone and full workout imports are not implemented. Nutrition depends on another app writing dietary measurements to Health; meal names are not included. Sleep samples may overlap, so the dashboard does not sum sleep stages. Source-specific totals are not Apple Health's deduplicated totals.

Action parameter references: https://github.com/viticci/shortcuts-playground-plugin/blob/main/claude/skills/shortcuts-playground/HEALTHKIT.md and https://git.gabrielkaszewski.dev/GKaszewski/k-mood/commit/5cd9cbcf730ebfe3409208f951810fbae0bb1397 . The generator is original code using the documented action shapes.
