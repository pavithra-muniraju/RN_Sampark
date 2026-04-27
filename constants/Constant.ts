export const AppConstant = {
  AppName: 'Sampark',
  Token: 'Token',
  AccessToken: 'AccessToken',
};

export const Strings = {
  LOGIN: 'Login',
  SCHEDULE_VISITS: 'Scheduled Visits',
  SCHEDULE_VISIT_CALL: 'Schedule Visit/Call',
  START_SPEAKING: 'Start speaking',
  WE_ARE_LISTINING: 'We are listening…',
  STOP: 'Stop',
  ADD_ANOTE: 'Add A Note',
  SAVE: 'Save',
  CUSTOMER: 'Customer',
  FILTER: 'Filter',
  FILTERS: 'Filters',
  CLEAR_ALL: 'Clear All',
  APPLY: 'Apply',
  ADD_CUSTOMER: 'Add Customer',
  PREVIOUS: 'Previous',
  SUBMIT: 'Submit',
  NEXT: 'Next',
  LOG_OUT: 'Log Out',
  SELECT_CUSTOMER: 'Select customer',
  RECENT_SEARCHES: 'Recent Searches',
  SELECTED_CUSTOMER: 'Selected customer',
  ADD_NEW: 'Add New',
  TAKE_ORDER: 'Take Order',
  TAKE_NOTE: 'Take Note',
  MORE: 'More',
};


export const AlertMessage = {
  NoNetwork:
    'Sorry, no internet connectivity detected. Please reconnect and try again.',

  //Authorization
  EmailPhoneEmpty: 'Please enter your Email or Mobile number',
  EmailEmptyForGuest: 'Please enter your Email ID',
  PasswordEmpty: 'Please enter Password or Pin',
  ConfirmPasswordEmptyForGuest: 'Please confirm your Password',
  PasswordNotMatched: "Password and confirm password doesn't match",
  PasswordEmptyForGuest: 'Please enter Password',

  FirstNameEmpty: 'Please enter First Name',
  LastNameEmpty: 'Please enter Last Name',
  EmailPhoneValid: 'Please enter valid Email ID or Mobile number',
  EmailValidForGuest: 'Please enter valid Email ID',
  PasswordValid: 'Please enter valid Password',

};



export const AppTabs = {

};

export const COMMON_FILTER_CONFIG = [
  {
    title: "Sort by",
    type: "radio" as const,
    options: [
      "Distance : Nearest first",
      "Distance : Furthest first",
    ],
  },
  {
    title: "Created on",
    type: "radio" as const,
    options: [
      "This Week",
      "This Month",
      "Last Month",
      "This Quarter",
      "Custom",
    ],
  },
  {
    title: "Category",
    type: "checkbox" as const,
    options: ["Category A", "Category B", "Category C", "Category D"],
  },
  {
    title: "Status",
    type: "checkbox" as const,
    options: ["Active", "Inactive", "Under approval"],
  },
  {
    title: "Foster Retailer",
    type: "radio" as const,
    options: ["Yes", "No"],
  },
  // {
  //   title: "Last Dispatch",
  //   type: "radio" as const,
  //   options: ["Last 7 days", "Last 15 days", "Last 30 days"],
  // },
];
export const NO_ACTIVITY_CONFIG_FILTER = [
  {
    title: "Sort by",
    type: "radio" as const,
    options: [
      "Distance : Nearest first",
      "Distance : Furthest first",
    ],
  },
  {
    title: "No Activity For",
    type: "dropdown" as const,
    dropdownOptions: [
      "Customer Notes",
      "Customer Orders",
      "Campaign Response",
      "Demo"
    ],
    dropdownOptionsType: "checkbox" as const,
    options: [
      "This Week",
      "This Month",
      "Last Month",
      "This Quarter",
      "Custom",
    ]
  },
  {
    title: "Created on",
    type: "radio" as const,
    options: [
      "This Week",
      "This Month",
      "Last Month",
      "This Quarter",
      "Custom",
    ],
  },
  {
    title: "Category",
    type: "checkbox" as const,
    options: ["Category A", "Category B", "Category C", "Category D"],
  },
  {
    title: "Status",
    type: "checkbox" as const,
    options: ["Active", "Inactive", "Under approval"],
  },
  {
    title: "Foster Retailer",
    type: "radio" as const,
    options: ["Yes", "No"],
  },
  // {
  //   title: "Last Dispatch",
  //   type: "radio" as const,
  //   options: ["Last 7 days", "Last 15 days", "Last 30 days"],
  // },
]
export const ACTIVITY_CONFIG = {
  "Customer Notes": {
    key: "lastNoteUpdated",
  },
  "Demo": {
    key: "lastDemoUpdated",
  },
  "Campaign Response": {
    key: "lastActivityUpdated",
  },
  "Customer Orders": {
    key: "lastOrderUpdated",
  },
} as const;
export const CATEGORY_MAP: Record<string, string> = {
  "Category A": "A",
  "Category B": "B",
  "Category C": "C",
  "Category D": "D",
};
export const optionToKeyMap = {
  "Customer Notes": "notes",
  "Customer Orders": "orders",
  "Campaign Response": "activities",
  "Demo": "demos",
};

const Constant = {
  AppConstant,
  AlertMessage,
  Strings,
  COMMON_FILTER_CONFIG,
  NO_ACTIVITY_CONFIG_FILTER,
  ACTIVITY_CONFIG,
  CATEGORY_MAP,
  optionToKeyMap,
};

export default Constant;
