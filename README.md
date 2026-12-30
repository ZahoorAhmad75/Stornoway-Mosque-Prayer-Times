# Stornoway Mosque Prayer Times

A live prayer times website for Stornoway Mosque, Isle of Lewis, Outer Hebrides, Scotland. Built with HTML, CSS and JavaScript.

## Live Website

https://zahoorahmad75.github.io/Stornoway-Mosque-Prayer-Times/

## Features

- Today's prayer beginning times, taken from the mosque's prayer timetable, with a live 12-hour clock
- Slider with 4 boxes: Prayer Information, Dua After Azan, Zikr After Salah and Ayatul Kursi
- Left and right arrows, gold dots and finger swipe to move between the boxes
- Automatic sliding after each of the 5 daily prayers begins (30 seconds per box)
- Returns to the correct box on its own after a visitor moves left or right
- Next Salaah box with a live countdown to the next prayer
- Jumah (Friday) jamaat time, with a note that facilities are also available for women
- The current prayer row is highlighted only while its time is running
- Daily sunrise and sunset times
- Monthly prayer timetable with month selector buttons
- Download the selected month as a PDF and share it from a phone
- Donations section with a contact email, and a location (map) button
- Responsive layout for mobile, tablet, laptop and large screens

## Automatic Slider Timing

Times are counted from the Beginning time of each prayer (Fajr, Zuhr, Asr, Maghrib and Isha).

| Time after Beginning | Box shown |
|---|---|
| 0:00 to 5:00 | Prayer Information |
| 5:00 to 5:30 | Dua After Azan |
| 5:30 to 6:00 | Zikr After Salah |
| 6:00 to 6:30 | Ayatul Kursi |
| After 6:30 | Prayer Information |

## When a Visitor Changes the Box

- **During a timed box:** 5 seconds after the visitor's last action, the box whose time is running comes back. The 30-second timing keeps counting meanwhile, so it may be the next box.
- **At all other times:** 10 seconds after the last action, Prayer Information comes back.

## Sources of the Religious Text

- Dua After Azan: Sahih al-Bukhari 614
- Zikr After Salah: Sahih Muslim 597
- Ayatul Kursi: Quran 2:255 (Pickthall translation)
- Virtue of Ayatul Kursi after prayer: An-Nasa'i, As-Sunan al-Kubra, graded sahih by Al-Albani

## How the Prayer Times Work

- All prayer beginning times come from the Stornoway Mosque prayer timetables. They are stored inside `script.js`.
- Normal years use the annual timetable and leap years use the leap year timetable, so the times repeat every year.
- UK clock changes (GMT and BST) are adjusted automatically for each year.
- The website, the monthly table and the downloaded PDF all use the same data.

## Jumah Jamaat

- 1:00 while UK clocks are on GMT
- 2:00 while UK clocks are on BST

Only the Jumah jamaat time is shown. Please confirm times with the mosque. The mosque's own announcements are final.

## Technologies Used

- **HTML**: structure of the page and the text of the boxes
- **CSS**: styling and layout (the pictures are embedded inside style.css)
- **JavaScript**: timetable data, clock, countdown, slider, PDF download and share

## How to Run Locally

1. Download this repository (Code > Download ZIP) and extract it.
2. Open the folder and double-click `index.html`.
3. The website opens in your browser.

## How to Update

1. To change prayer times, edit `NORMAL_YEAR` or `LEAP_YEAR` in `script.js`.
2. To change the Jumah time, edit `JUMAH_GMT` or `JUMAH_BST` in `script.js`.
3. To change the slider timing, edit `FIRST_DELAY` (minutes), `SLIDE_SECONDS`, `TIMED_RETURN_SECONDS` or `NORMAL_RETURN_SECONDS` in `script.js`.
4. To change the dua, zikr or hadith text, edit `index.html`.
5. Commit and push the change to the `main` branch.
6. GitHub Pages updates the live website in 1 to 2 minutes.

## Contact

stornowaymasjid@yahoo.com

## Author

Zahoor Ahmad
