"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTodayRange = getTodayRange;
exports.getWeekRange = getWeekRange;
exports.getPartOfDay = getPartOfDay;
const APP_TIMEZONE = 'Asia/Riyadh';
const WEEK_START_DAY = 6;
function getZonedParts(date) {
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    return {
        year: get('year'),
        month: get('month'),
        day: get('day'),
        hour: get('hour'),
    };
}
function zonedDateToUtc(year, month, day) {
    const guess = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
    const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: APP_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
    const parts = formatter.formatToParts(guess);
    const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
    const zonedHour = get('hour');
    const zonedDay = get('day');
    const zonedMonth = get('month');
    const zonedYear = get('year');
    const asUtc = Date.UTC(zonedYear, zonedMonth - 1, zonedDay, zonedHour);
    const targetUtc = Date.UTC(year, month - 1, day, 0);
    const offsetMs = asUtc - guess.getTime();
    return new Date(targetUtc - offsetMs);
}
function getTodayRange(now = new Date()) {
    const { year, month, day } = getZonedParts(now);
    const start = zonedDateToUtc(year, month, day);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return { start, end };
}
function getWeekRange(now = new Date()) {
    const { year, month, day } = getZonedParts(now);
    const today = new Date(Date.UTC(year, month - 1, day));
    const dayOfWeek = today.getUTCDay();
    const daysSinceWeekStart = (dayOfWeek - WEEK_START_DAY + 7) % 7;
    const weekStartDate = new Date(today);
    weekStartDate.setUTCDate(today.getUTCDate() - daysSinceWeekStart);
    const start = zonedDateToUtc(weekStartDate.getUTCFullYear(), weekStartDate.getUTCMonth() + 1, weekStartDate.getUTCDate());
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    return { start, end };
}
function getPartOfDay(now = new Date()) {
    const { hour } = getZonedParts(now);
    if (hour < 12)
        return 'morning';
    if (hour < 17)
        return 'afternoon';
    return 'evening';
}
//# sourceMappingURL=date-range.util.js.map