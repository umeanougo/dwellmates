# Matching

Only self-confirmed adults participate. The algorithm consumes typed profiles or a profile and a published listing. No model calls, geocoding or sensitive demographic preferences are used.

## People

Two co-searchers can team up. Someone filling a room can meet an existing-room seeker. Intent compatibility is checked first. Each direction uses the viewer’s constraints against the other person's facts. Any mandatory failure in either direction excludes the pair, including unknown values. The server projects only the viewer's explanation.

The configurable weights are budget 25, location 25, timing 15, pets 15, smoking 10 and lifestyle 10. The final category splits between selected lifestyle attributes and lease length. Personal budget intervals include their boundaries. Locations intersect when one contains the other. Dates up to 31 days apart qualify, with timing credit decreasing from 1 to 0.5 linearly across that window. Later dates get zero timing credit. A person's pet ownership and willingness to live with specific pets are separate answers.

Each direction divides earned points by the sum of applicable weights. An unspecified preference is skipped. Unknown relevant facts earn no points. A direction with fewer than three known criteria has no numerical estimate. Otherwise the pair uses the rounded arithmetic mean of its two unrounded scores. Percentages indicate rule agreement, never predicted probability. The mixed feed alternates ranked homes and people. Highest compatibility sorts all candidates together.

## Homes

The room or whole-unit intention gates suitability. Compare per-person and per-room prices to the personal range with no assumed split. Entire units use an independent whole-unit ceiling. No rent division is inferred. A property has one directional evaluation. Preferred amenities receive proportional credit within the lifestyle category. Location, dates, household pets and smoke settings also contribute. Hard constraints remove homes from personalized discovery. Providers without a search intention can browse unscored published homes.
