import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

type CalendarEventChipProps = {
  event: CalendarEvent;
};

const CalendarEventChip = ({ event }: CalendarEventChipProps) => {
  return (
    <div className="flex h-full min-h-0 flex-col justify-center gap-0.5 overflow-hidden px-2 py-1">
      {event.person ? (
        <span className="truncate text-xs font-medium leading-none">
          {event.person}
        </span>
      ) : null}
      <span className="truncate text-xs font-semibold leading-tight">
        {event.title}
      </span>
    </div>
  );
};

export default CalendarEventChip;
