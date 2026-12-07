# DOKLE, BRE? UNLIMITED — product and visual specification

This document is the product source of truth for the Serbian game. Preserve the existing dark visual identity; improve the actual game experience rather than replacing it with a generic quiz template.

## The core game mechanic

The game is inspired by the Pointless-style idea: a question has MANY valid answers. A player enters one answer. A valid answer earns distance according to how rarely other players gave that same answer. The rarest valid answers earn the most kilometres. This is not a single-answer trivia quiz.

Never turn the four groups into subcategory selectors. The four fixed groups are:
- **Srbija** — Serbian geography, towns, rivers, mountains, spas, monasteries, history, people, films, TV, music, sport, brands, local culture.
- **Opšte** — world geography, nature, science, history, sport, flags, capitals, language and general knowledge.
- **Razigrano** — wordplay, associations, everyday objects, food, occupations, music titles, language puzzles and playful constraints.
- **Kviz** — books, films, series, music, games, mythology, awards, records, famous people and encyclopaedic pop culture.

Every official daily game has exactly 8 questions: 2 from each group. The same 8 questions are served to all players for that Serbian calendar day. The question order and group balance must be deterministic for the daily set.

## Question-writing standard

A question must have a broad, explicitly curated set of acceptable answers — not one answer and not an arbitrary list of aliases for one entity. The user enters one answer per question. The question bank stores all valid answer entities/phrases, normalized variants, exclusions, explanations, sources and editorial metadata.

Examples of the intended format:
- “Grad ili opština u Srbiji koji počinje slovom B (bez Beograda).”
- “Reka u Srbiji duža od 50 km koja se ne uliva direktno u Dunav ili Savu.”
- “Planina u Srbiji sa vrhom višim od 1.500 metara (bez Kopaonika i Stare planine).”
- “Evropska država koja ne izlazi na more i nema slovo A u imenu.”
- “Morska životinja koja nije riba i počinje slovom M.”
- “Predmet koji se obično nalazi u kuhinji i počinje slovom C.”
- “Domaća rok ili pop grupa iz bivše Jugoslavije čije ime počinje slovom E.”
- “Film reditelja Kventina Tarantina ili Kristofera Nolana.”

These are format examples, not a bank to copy verbatim. Generate many similarly varied questions, including original constraints and combinations. Avoid absurd, ambiguous, unanswerable or overly narrow prompts. Every question must have at least several genuinely distinct valid answers (normally 8+, preferably dozens for broad prompts). Store the complete answer set, not just one canonical answer.

Each candidate question must include:
- stable unique question ID and normalized prompt fingerprint;
- one of the four fixed group keys;
- prompt in natural Serbian, with precise constraints and exclusions;
- at least 8 distinct acceptable answer concepts where the prompt reasonably allows it;
- accepted spellings, aliases, diacritics-free forms and Cyrillic/Latin variants;
- answer-level source/provenance, not merely a generic source attached to the prompt;
- short explanation and source links;
- difficulty and editorial quality score;
- tags for internal discovery only (never shown as replacement top-level groups);
- review state. Generated candidates remain drafts until checked.

Do not manufacture 10,000 by multiplying a few letter templates or changing one letter. Do not claim the bank contains 10,000 approved questions until the count is measured after deduplication, answer-set validation and editorial review. A question with one correct answer is not suitable for this game's main mode.

## No-repeat and daily fairness

- One official daily game per player, reset at Serbian local midnight.
- One shared daily set of 8 questions for everyone.
- A question used in an official daily set must never be selected again in a later daily set.
- Reserve a complete daily batch atomically in the database; no two concurrent game starts may receive overlapping questions.
- Keep immutable daily-set records so a late player receives the exact same questions.
- Subscription/replay modes, if added later, are practice-only and cannot alter official rankings or rarity percentages.
- Do not rely on browser storage or client-side filtering for uniqueness.

## Answer validation and scoring

- 25 seconds per question.
- Free-text answer; accept Serbian Latin/Cyrillic, case differences, punctuation/spacing variations, diacritic-free typing (c/s/z/dj), and reviewed common aliases.
- Fuzzy matching may help with minor typos, but must not accept a different concept by accident. Exact normalized answer-entity matching remains authoritative.
- If the answer is not recognized, show immediate feedback and allow another attempt while time remains.
- First accepted answer locks the question. A miss or timeout earns 0 km.
- Rarity is calculated from actual unique players' accepted answers for that question on that day, not invented or pre-filled percentages.
- Vehicle tiers: 🚶 12 km, 🚲 30 km, 🚆 54 km, 🚌 84 km, 🚗 120 km, ✈️ 150 km, 🚁 220 km.
- Speed multipliers: up to 5 s ×1.3; over 5 to 12 s ×1.15; over 12 to 20 s ×1.0; over 20 s ×0.9.
- The daily leaderboard uses only the first official attempt. Practice replays never affect rarity or rankings.

## Visual direction and interaction

Keep the existing dark graphite/deep-green interface, soft green highlights and warm yellow accents. It should feel like a polished, fast, mobile-first Serbian road-trip game — not a plain form or admin dashboard.

The main screen must include:
- Header with “Докле, бре?” / 🇷🇸 SRB brand, account/profile and league entry points.
- A geographically recognizable illustrated map of Serbia as a major visual element. Show the Subotica–Vranje route, route stops, city labels, current player position and destination. Do not substitute a generic straight progress line for the map.
- A small animated vehicle marker moving along the route after each scored answer.
- Current distance, next city, progress to Vranje and remaining rounds.
- A question card with one of the four group identities, a short 3-2-1 start countdown, visible 25-second timer, prompt and text input.
- Immediate visual feedback for accepted/unrecognized answers and a clear “Radovi na putu” timeout state.
- Strong pictorial language: vehicle emoji/illustrations, transport symbols, category icons, map pins, flags, badges, road signs and subtle motion. Answers are typed, but the rest of the experience must not be text-only.
- Results screen with route/map position, total kilometres, city reached, eight round summaries, vehicle per round, speed bonus, and most/least common answer summaries when data is available.
- Shareable score card using symbols/emoji for vehicles and round outcomes without exposing the player's answers.
- Footer with rules, terms, privacy and official-domain notice.

The Serbia map must be geographically plausible and legible on mobile. Use a real SVG map asset with an appropriately licensed source or a carefully drawn vector outline; plot the route stops using geographic coordinates. Avoid a distorted decorative silhouette that misrepresents Serbia.

## Route

Virtual route total: 1,200 km. Stops:
Subotica 0; Sombor 60; Zrenjanin 130; Novi Sad 200; Šabac 290; Beograd 370; Valjevo 450; Užice 530; Čačak 620; Kragujevac 710; Kraljevo 790; Kruševac 870; Niš 960; Leskovac 1,070; Vranje 1,200.
The displayed progress may exceed 1,200 km for exceptional scores, while Vranje remains the destination marker.

## Secondary features

Plan for Google sign-in, daily streak, profile statistics, private leagues with invite codes, leaderboard, archive and rejected-answer reporting. These must be backed by secure server-side logic and persistent storage before being presented as live features. Admin review should allow accepting a reported answer and retroactively correcting all affected players' results in a transparent audit trail.

## Non-negotiable quality rules

1. Preserve the four groups and the multi-answer rarity mechanic.
2. No repeated official questions across daily sets.
3. No single-answer questions in the main question bank.
4. No fake rarity percentages or fabricated answer statistics.
5. No false claim of 10,000 verified questions.
6. Do not expose answer keys to the browser before a player's answer is submitted.
7. Do not claim authentication, leagues, persistent statistics or production readiness until implemented and tested.
8. Keep this work isolated to the `dokle-bre-unlimited` repository.
