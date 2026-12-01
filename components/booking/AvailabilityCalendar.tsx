import { Calendar } from "react-native-calendars";
import { colors, fonts } from "../../lib/theme";

type Props = {
  /** Set of day-of-week numbers the barber works (0=Sunday … 6=Saturday). */
  availableDaysOfWeek: Set<number>;
  /** Currently selected date (YYYY-MM-DD). */
  selectedDate: string | null;
  onSelectDate: (dateString: string) => void;
  /** Earliest selectable date as YYYY-MM-DD. Defaults to today. */
  minDate?: string;
};

function isoDay(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function buildMarkedDates(
  availableDaysOfWeek: Set<number>,
  selectedDate: string | null,
  minDate: string
): Record<string, object> {
  const marked: Record<string, object> = {};
  const today = new Date();
  // Mark from today through 90 days ahead
  for (let i = 0; i < 90; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const key = isoDay(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (key < minDate) continue;
    const isAvail = availableDaysOfWeek.has(d.getDay());
    if (key === selectedDate) {
      marked[key] = {
        selected: true,
        customStyles: {
          container: {
            backgroundColor: colors.primary,
            borderRadius: 18,
          },
          text: {
            color: colors.white,
            fontWeight: fonts.weights.bold,
          },
        },
      };
    } else if (isAvail) {
      marked[key] = {
        customStyles: {
          container: {
            backgroundColor: colors.primarySoft,
            borderRadius: 18,
          },
          text: {
            color: colors.primary,
            fontWeight: fonts.weights.semibold,
          },
        },
      };
    } else {
      marked[key] = {
        disabled: true,
        disableTouchEvent: true,
      };
    }
  }
  return marked;
}

export default function AvailabilityCalendar({
  availableDaysOfWeek,
  selectedDate,
  onSelectDate,
  minDate,
}: Props) {
  const today = new Date();
  const todayKey = isoDay(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const min = minDate ?? todayKey;
  const marked = buildMarkedDates(availableDaysOfWeek, selectedDate, min);

  return (
    <Calendar
      current={selectedDate ?? todayKey}
      minDate={min}
      hideExtraDays
      onDayPress={(day) => onSelectDate(day.dateString)}
      markingType="custom"
      markedDates={marked}
      theme={{
        backgroundColor: colors.surface,
        calendarBackground: colors.surface,
        textSectionTitleColor: colors.textSecondary,
        todayTextColor: colors.primary,
        dayTextColor: colors.text,
        textDisabledColor: colors.textMuted,
        arrowColor: colors.primary,
        monthTextColor: colors.text,
        textMonthFontWeight: fonts.weights.bold,
        textDayHeaderFontWeight: fonts.weights.semibold,
        textMonthFontSize: fonts.sizes.lg,
        textDayHeaderFontSize: fonts.sizes.xs,
        textDayFontSize: fonts.sizes.base,
      }}
    />
  );
}
