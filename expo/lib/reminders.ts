import { defineNotifications } from "@/lib/os/notifications";

// The one reminder this app sends: the wait since the last logged product is over.
export const reminders = defineNotifications({
  dose: {
    label: "Next product reminders",
    interruption: "timeSensitive",
    hiddenPreview: "Trappa ner reminder",
    whileOpen: "banner",
  },
});
