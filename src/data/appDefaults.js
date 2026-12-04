export const appDataVersion = 4

export const defaultAppData = {
  appDataVersion,
  profile: {
    name: "",
    organization: "",
    email: "",
  },
  shiftBlocks: [],
  vacations: [],
  freeSaturdayPlan: null,
  freeSaturdays: [],
  personalReminders: [],
  notificationQueue: [],
  notificationSettings: {
    email: "",
    shiftChanges: false,
    weekends: false,
    vacations: false,
    personal: false,
  },
}
