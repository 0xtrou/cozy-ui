import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "day-clock", title: "Day Clock", file: "day-clock", extraFiles: ["game-core"], dependencies: [],
  description: "In-game time HUD. The game passes the time of day in minutes, the day, season and weather; the dial draws a sky that shifts colour from dawn to night, with the sun and moon crossing an arc, stars, clouds, rain, snow and lightning, over hills tinted by season. A chip variant fits a busy HUD. SeasonCalendar is the matching month grid for festivals and birthdays. Nothing here advances time: your game owns it.",
  examples: [
    { id: "day-clock-demo", description: "A slider and a play button drive `minutes`; the day rolls over at midnight. Switch the season and weather. The clock only draws what it is given." },
    { id: "day-clock-chip", title: "Chip, sizes and icons", description: "The compact chip, the dial at dawn, noon, dusk and night, and `SeasonIcon` and `WeatherIcon` on their own." },
    { id: "season-calendar-demo", title: "Season calendar", description: "A 28 day spring with festivals, markets and birthdays. Today is highlighted, past days are dimmed, and the selected day lists its events. Arrow keys move between days." },
  ],
  usage: `import { DayClock, SeasonCalendar } from "@/components/ui/day-clock"\n\n<DayClock minutes={game.minutes} day={12} weekday="Mon" season="spring" weather="rain" year={2} />\n<DayClock variant="chip" minutes={game.minutes} day={12} season="spring" use24h />\n\n<SeasonCalendar\n  day={12}\n  season="spring"\n  year={2}\n  events={[{ day: 15, label: "Lantern night", kind: "festival", icon: <Lantern /> }]}\n  onSelectDay={(day, events) => game.showDay(day)}\n/>`,
  props: [
    { name: "minutes", type: "number", default: "", description: "Time of day, 0 to 1439 (450 is 7:30). Values outside wrap around." },
    { name: "day", type: "number", default: "", description: "Day number in the season." },
    { name: "weekday", type: "string", default: "", description: "Day name, e.g. \"Mon\". Plain text, translate it yourself." },
    { name: "season", type: '"spring" | "summer" | "autumn" | "winter"', default: "", description: "Season icon, hill colours and tags." },
    { name: "weather", type: '"sunny" | "cloudy" | "rain" | "storm" | "snow"', default: '"sunny"', description: "Clouds, rain, snow, lightning and a greyer sky. A sunny night shows the moon." },
    { name: "year", type: "number", default: "", description: "Shown as \"Year 2\"." },
    { name: "variant", type: '"dial" | "chip"', default: '"dial"', description: "A sky with the sun and moon, or one small line." },
    { name: "use24h", type: "boolean", default: "false", description: "07:30 instead of 7:30 AM." },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "Dial width 180, 240 or 320 px; chip text size." },
    { name: "labels", type: "Partial<DayClockLabels>", default: "English", description: "clock, day (\"Day {day}\"), year, am, pm, the four seasons and the five weather names." },
    { name: "SeasonCalendar: day", type: "number", default: "", description: "Today. Earlier days are dimmed." },
    { name: "SeasonCalendar: daysInSeason", type: "number", default: "28", description: "Days in the grid, 7 columns." },
    { name: "SeasonCalendar: events", type: "{ day, label, icon?, kind?, data? }[]", default: "[]", description: "kind \"festival\" | \"birthday\" | \"market\" | \"other\" picks the colour. Without an icon a coloured dot marks the day." },
    { name: "SeasonCalendar: onSelectDay", type: "(day, events) => void", default: "", description: "A click, tap, Enter or Space on a day." },
    { name: "SeasonCalendar: selectedDay / defaultSelectedDay", type: "number | null", default: "today", description: "Controlled and initial selection. The selected day's events list below the grid." },
    { name: "SeasonCalendar: weekdays / startWeekday", type: "string[] / number", default: "Mon to Sun / 0", description: "Column headings and the column day 1 falls in." },
    { name: "SeasonCalendar: season, year, title, showList, labels", type: "", default: "", description: "Heading (season name and year by default), the list under the grid, and text for translation (calendar, day, today, empty, events)." },
  ],
  notes: [
    "The sun crosses from 06:00 to 18:00 and the moon from 18:00 to 06:00 along the same arc. Sky colour is blended between key times, then greyed by the weather.",
    "The clock is a labelled group that reads out the whole state (\"Game clock: Mon, Day 12, Spring, Year 2, 7:30 AM, Rain\"); the sky is decorative. Update `minutes` as often as you like: the sun glides between values.",
    "SeasonCalendar is a grid with roving focus: arrow keys move by day and week, Home and End jump to the first and last day.",
    "Reduced motion stops the drifting clouds, rain, snow, lightning, twinkling stars and the sun glide.",
  ],
};
