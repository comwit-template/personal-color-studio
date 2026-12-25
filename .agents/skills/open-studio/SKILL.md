---
name: open-studio
description: Turn the sample personal color studio site into the owner's own booking site. Fits the name, copy, colors, courses, prices, consultants, weekly timetable, contact details, tab titles and share image to the studio, connects database and storage, copies the consultants, timetables, booking questions, studio details and photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their studio details, asks to fit the site to their studio, connect a database or storage ("DB 연동해줘"), receive real bookings, edit consultants, cloth colors, sample faces, hours, courses, prices or photos in the admin, or asks why the admin does not open or a booking was not received.
---

# Open the studio

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-studio`, and
booking requests stay in their own browser. This skill makes that sample the owner's
studio, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with studio details, or "우리 스튜디오에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:studio` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-studio/items.ts`. Note what is filled in, what is blank and what still
   says 데이라이트룸, Daylight Room or a placeholder. If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name, each consultant's working days and hours and the courses they
   take, their real certificates with the issuer, minutes and price of each course, how many
   people come at once, the cloth colors they really hold, what the visitor takes home,
   closed days, how to move or cancel a booking, map link, owner, business number, Instagram, photos
   if they have any, bookings already taken elsewhere, and the admin email and password
   (step 9). Do not ask again for what was given. If the owner says to decide or leaves
   something open, keep the sample there and list it at the end. Keep working on what is
   already known.
3. **Fit the site to the studio.** Change every place in the table below, then open the
   home, `/process`, `/compare`, `/courses`, `/consultants`, `/reserve` and `/location` at
   1440px and 390px. `grep -rniE "데이라이트룸|daylight.?room" src public docs/brand` must find only the
   browser storage key and comments.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the studio.** Run `pnpm seed:studio`. It uploads the photos and registers the
   consultants, timetables, booking questions and studio details. The sample bookings are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every booking already taken elsewhere, leave and
   training in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Send one booking request, confirm it in
   관리자 → 예약, cancel it and delete it. Check that a closed day and a consultant's day off offer no times, that a longer course shows fewer times than a short one, and that the
   booking keeps the colors kept in 두 색 대 보기. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the studio

Use only what the owner gave. Never invent awards, years of experience, reviews, brands or
results; leave out what is unknown and list it at the end. Follow the copy rules in
`AGENTS.md` even when the owner's own text breaks them, and tell them which sentence you
changed.

| What | Where |
| --- | --- |
| Latin name, Korean name, contact, address, business number | `studio` in `src/lib/sample-studio/items.ts`. Header, footer and the guide screens follow it |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Opening hours, closed days | `hours` in `items.ts`. `12-25` repeats every year, `2027-02-08` is that day only. Ask for 설날 and 추석: they move each year. `lunch: true` on a day closes the lunch hours |
| Interval, clean-up time, notice, months ahead | `booking` in the same object. Times and lengths are multiples of 10 minutes |
| Courses, length and price | `courses`: minutes and won. `one` is for one person, `pair` for two (price for both), `add` is only taken with a course. Replace the sample ones; do not mix them with real ones |
| Cloth colors | `colors`: a name, a short Latin name for the big word and a `#rrggbb` read from the real cloth. `hero.colorIds` is the order on the first screen (four look best), `pairs` the two colors worth comparing first. The cloth photo stays the same; only the tint changes |
| Sample faces | `faces`. Keep the sample ones unless the owner has photos of people who agreed to be shown. A new one is shot in even daylight with a plain green cloth from the chin down across the whole width; `pnpm cloth:cut <photo> <name>` splits it |
| Process, what the visitor takes home | `process.steps` and `result` in the same file. The minutes should add up to the main course |
| Advice and screen color lines | `notes`. Keep the meaning: style advice, and colors differ by screen |
| Consultants, their hours and courses | `consultants` in the same file. `week({ 2: [at(10), at(18)] })` means Tuesdays 10:00 to 18:00; a missing day is off. `certificates` only with the real name and issuer, otherwise an empty list |
| What visitors are asked | `questions` in the same file. If you ask about allergies or health, add a separate consent |
| Map | A drawing of no real place. Replace `map`, or move the pin (`x`, `y` in percent) and add `mapUrl` |
| Words such as 진단사, 코스, 진단 | `grep -rn "진단사\|코스\|진단" src/services src/app` |
| Page colors | The `:root` block under "데이라이트룸 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep it near grey: a colored page changes how the cloth looks. Text contrast 4.5:1 or more |
| Latin font | The `@fontsource-variable` package imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, `--font-latin` in `globals.css`, and `widthOf` in `src/services/app/page/home/hero.tsx` |
| Photos | `public/studio/`, with a 640px copy named `-s`. Keep each place's ratio: first screen 16:9 and 9:16, faces, consultants and booklet 4:5, cloth rack 16:9 and 4:5, tools 1:1, rooms and map 3:2. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. Do not use a customer's photo without consent |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:studio` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "스튜디오 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: consultants, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the studio's hours and closed days, the consultant's timetable, 시간 막기, the total length of the chosen courses, then the notice time. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts and prices the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 예약 to confirm requests, 시간 막기 for
  leave and bookings taken by phone, 진단사와 시간표, 스튜디오 정보 for hours, closed days,
  courses, prices, cloth colors, faces and every text.
- Nobody is notified automatically. The owner opens 예약, confirms, and calls or texts the
  visitor. There is no online payment.
- Bookings taken by phone or on another service are not synced. Block those times right away.
- Names, phone numbers and notes are kept until the owner deletes them. The consent
  text promises one year, so delete old bookings with 개인정보까지 완전히 지우기.
- Colors on screen can differ from the real cloth. 두 색 대 보기 says so.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-studio` to change a live site. Use the admin.
- Do not delete `src/lib/sample-studio` or `public/studio`: stories and tests use them.
- Do not remove the primary key of `resource_slots` or write a booking without its slots:
  it is what stops double booking.
