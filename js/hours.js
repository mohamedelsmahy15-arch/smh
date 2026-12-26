/**
 * hours.js — Portable business open/closed calculator with timezone support (default Africa/Cairo).
 * Handles overnight schedules such as 12:00 -> 01:00 or 08:00 -> 00:00.
 */

function parseMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Extract weekday (0=Sun..6=Sat) and minutes since midnight in target timezone.
 * @param {Date} date
 * @param {string} timeZone
 */
export function getLocalTimeParts(date = new Date(), timeZone = 'Africa/Cairo') {
  try {
    const weekdayFmt = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short' });
    const timeFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const weekdayStr = weekdayFmt.format(date);
    const day = dayMap[weekdayStr] ?? date.getDay();
    const timeStr = timeFmt.format(date).replace(/^24:/, '00:');
    const [h, m] = timeStr.split(':').map(Number);
    return { day, minutes: (h || 0) * 60 + (m || 0) };
  } catch {
    return { day: date.getDay(), minutes: date.getHours() * 60 + date.getMinutes() };
  }
}

/**
 * Determine whether the business is currently open.
 * @param {Object} workingHours
 * @param {Date} now
 * @returns {{ isOpen: boolean, closesAt: string|null, opensAt: string|null }}
 */
export function getOpenStatus(workingHours = {}, now = new Date()) {
  const schedule = Array.isArray(workingHours?.schedule) ? workingHours.schedule : [];
  if (schedule.length === 0) {
    return { isOpen: true, closesAt: null, opensAt: null };
  }

  const timeZone = workingHours.timezone || 'Africa/Cairo';
  const { day, minutes } = getLocalTimeParts(now, timeZone);

  const todaySlot = schedule.find((s) => s.day === day);
  if (todaySlot) {
    const openMin = parseMinutes(todaySlot.open);
    const closeMin = parseMinutes(todaySlot.close);
    if (closeMin > openMin) {
      if (minutes >= openMin && minutes < closeMin) {
        return { isOpen: true, closesAt: todaySlot.close, opensAt: todaySlot.open };
      }
    } else {
      // Overnight window (e.g., 12:00 -> 01:00 or 08:00 -> 00:00)
      if (minutes >= openMin) {
        return { isOpen: true, closesAt: todaySlot.close, opensAt: todaySlot.open };
      }
    }
  }

  // Check if yesterday's overnight shift spills into right now
  const prevDay = (day + 6) % 7;
  const prevSlot = schedule.find((s) => s.day === prevDay);
  if (prevSlot) {
    const prevOpen = parseMinutes(prevSlot.open);
    const prevClose = parseMinutes(prevSlot.close);
    if (prevClose <= prevOpen && minutes < prevClose) {
      return { isOpen: true, closesAt: prevSlot.close, opensAt: prevSlot.open };
    }
  }

  return {
    isOpen: false,
    closesAt: null,
    opensAt: todaySlot?.open || null,
  };
}
