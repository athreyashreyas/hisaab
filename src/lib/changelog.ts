import type { GuideArtKind } from './guide';

export interface Release {
  version: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  notes: string[];
  major?: boolean;
  /** Terse, followable steps for finding and using what the release brought,
   *  written for how the app navigates today. Shown under an open release in
   *  the guide's "What's new" pane. */
  howTo?: string[];
  /** Optional illustration for the release, drawn by GuideArt. Give the big
   *  releases one so What's new shows the thing, not just words about it. */
  art?: GuideArtKind;
}

/**
 * Release notes, newest first. Add a new entry at the top for every version
 * bump; keep the tone warm and plain. The first entry's version is the single
 * source of truth for APP_VERSION, exactly as in Attend and Harmony.
 */
export const CHANGELOG: Release[] = [
  {
    version: '0.12.3',
    date: '2026-12-25',
    title: 'A wider, quieter bar',
    notes: [
      'The highlight on the bottom bar is wider, so the tab you are on is easier to see.',
      'No more tap on an iPhone when you change tabs. The highlight just glides across.',
    ],
  },
  {
    version: '0.12.2',
    date: '2026-12-23',
    title: 'A softer bar',
    notes: [
      'The bar at the bottom sits a little higher, and it is gentler to touch. A tab settles under your finger instead of snapping, the highlight glides across, and resting on a tab no longer sets off a thump. On a phone that allows it, you feel one light tick.',
    ],
  },
  {
    version: '0.12.1',
    date: '2026-12-23',
    title: 'A bar that floats',
    notes: [
      'The bar at the bottom has come away from the edge of the screen. It floats a little higher now, where your thumb already is, and a soft highlight slides to the tab you pick.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-09-25',
    title: 'Bills that actually leave the account',
    notes: [
      'A recurring payment now writes itself into your ledger on the day it is due. Rent, a subscription, a SIP: it lands as a real entry, counts in the month\u2019s spending, shows up in its category, and comes off the account it goes out of. Until now a rule only ever predicted the bill and then quietly moved on, so the money left your bank and left no mark here.',
      'Nothing gets counted twice. If you have already typed the bill in yourself, or logged it a day or two either side of its date, Hisaab leaves it alone. Entries it wrote are ordinary entries, so you can edit the amount or delete one like anything else.',
      'Come back after a few weeks away and the bills you missed are waiting, up to the last three months of them. A rule that has been asleep longer than that moves on to its next real date instead of inventing a year of history.',
      'A salary you set to repeat is treated as money coming in. It no longer counts against "Bills to come", where it used to be subtracted as though it were a payment.',
      'Insights shows the month as a ring. "By category" now opens with a donut of where the money went, with the month total in the middle, and the list underneath doubles as its key.',
    ],
    howTo: [
      'Open Insights and look under "By category" for the new ring.',
      'Check Recurring on the same screen: each rule posts its entry on the date shown.',
    ],
    art: 'recurring',
  },
  {
    version: '0.11.0',
    date: '2026-08-17',
    major: true,
    title: 'Tell us what Hisaab should be',
    notes: [
      'Whatever is good about Hisaab is good because people took the time to say what was not working. Settings now has a direct line to the person who writes it, so that can keep happening.',
      'Send a bug, a feature you want, or a thought you have not finished having. Bugs get fixed quickly and ideas are weighed for the next version. Everything is read properly.',
      'Your ledger stays out of it. The message carries your version number and the kind of device you are on, so you never have to describe the screen, and no amount or account name goes anywhere near it.',
      'Offline, or the message could not get through? It waits on your device and sends itself once you are back. Write it and forget about it.',
      'Replies arrive at the email you signed up with, so there is nothing to go and check. Answer that mail and the conversation carries on.',
    ],
    howTo: [
      'Open Settings, find "Make Hisaab Yours", and pick whether it is a bug or an idea.',
    ],
    art: 'message',
  },
  {
    version: '0.10.1',
    date: '2026-07-31',
    title: 'Numbers that stay honest',
    notes: [
      'Safe to spend no longer keeps subtracting a bill you have already paid. Once this month\'s rent, subscription or SIP is in your ledger, it drops out of "Bills to come" instead of sitting there for the rest of the month, whether you logged it by hand or set it up with "Repeat this".',
      'Recurring payments show a real next date. A bill whose date has gone by now moves on to its next one, and a rule pinned to the 31st lands on the 28th in February rather than drifting into March.',
      'Money that a goal has claimed is released properly when its source goes away. Deleting an investment that was funding a goal used to leave the goal\'s claim standing, so "free to use" quietly dropped and never came back.',
      'Categories can be removed. Open Settings, Categories & budgets, tap one, and Remove. Past entries stay exactly where they are and simply read as uncategorised.',
      'Signing into a different account on the same device now restores that account\'s full history. Before, the first sync could start partway through and quietly leave older entries behind.',
      'Changing your password is all-or-nothing. If the server cannot be reached it now says so plainly, instead of reporting a wrong password and leaving this device and the cloud disagreeing about which password is current.',
      'Accounts, goals and investments sit in alphabetical order and stay put. Editing one no longer shuffles it to the end of the list.',
      'Smaller fixes: income entries show their briefcase again, filtering the ledger to something with no matches says so instead of offering to add your first entry, deleting an investment asks first, and an unknown link lands on Home rather than a blank screen.',
    ],
    howTo: [
      'Open Home and check "Bills to come": anything already paid this month is gone from the figure.',
      'Open Settings, Categories & budgets, tap a category, and use Remove to retire one you do not want.',
      'Open Insights and look at Recurring: each rule now shows the next date it is genuinely due.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-07-31',
    major: true,
    title: 'Goals that tell you what they need',
    notes: [
      'A goal can now be put on a schedule. Choose an amount and how often you will put it in, weekly, monthly, every two weeks, whatever your real rhythm is, and the goal leads with one figure: how much to add this month. What next month wants is shown right beside it.',
      'Miss a payment and nothing goes quiet. The goal says how many payments you are behind and folds the catch-up into this month\'s figure. Put in more than asked and it tells you how far ahead you are, and stops asking until the plan catches up. A goal with no plan yet is told what it is missing instead of being called behind on its first day.',
      'Say where a goal\'s money comes from. A goal can be funded out of an account or out of an investment, so "the trip fund is in my savings" and "the house fund is in my flexi-cap" are both sayable. Either way that money is held out of your free figure, and the goal shows a Funded from breakdown of every source that has chipped in.',
      'Contributions can be fixed. Tap any entry in a goal\'s history to change its amount, its date, or where it came from. Backdating works too, so money you set aside last week counts for last week.',
      'A new Money tab holds your accounts, goals and investments on one screen, with the arithmetic stated in full: what you hold, minus what goals have claimed, equals what is free. The bottom bar is a tab shorter for it, and Accounts is no longer buried in Settings.',
      'Every amount field now opens Hisaab\'s own keypad rather than the phone keyboard, and paise are shown wherever they exist. A ₹1,240.50 balance reads as ₹1,240.50, not ₹1,241.',
      'Six more categories by default: Fuel, Personal care, Fitness, Insurance, Loans & EMI, and Family & support. Twenty more wait in a tray in Categories, from pets to tolls to domestic help, each one tap away.',
      'Sixteen colours to choose from for accounts, goals and investments, laid out as two even rows that fill the sheet instead of a ragged line.',
    ],
    howTo: [
      'Open Money in the bottom bar to see everything you have and what is already promised to a goal.',
      'Open a goal, tap Edit, and turn on "Save on a schedule". With a target date set, it offers the exact amount that lands it on time.',
      'In a goal, tap Add money and pick an account or an investment for it to come out of.',
      'Tap any entry in a goal\'s history to correct its amount, date, or source.',
      'Open Settings, Categories & budgets, and tap anything in "Add another" to add it.',
    ],
    art: 'goalPlan',
  },
  {
    version: '0.9.0',
    date: '2026-07-23',
    major: true,
    title: 'Clearer at a glance',
    notes: [
      'Every screen now leads with the answer. Home reads more clearly: the month bar under Safe to spend is labeled "Day 16 of 31", so it can no longer be mistaken for how much budget you have used, and the four figures below it are set larger in the ledger serif so income, spent, bills and goals are easy to take in.',
      '"Where it went" now sits right under the hero as a small strip with your top categories, instead of a separate card lower down, so the whole money story reads top to bottom in one go.',
      'Secondary text across the app is darker and easier to read. Kickers, the note under each entry, day totals, "of ₹target" on goals, and chart labels all step up to a readable contrast that meets accessibility guidance.',
      'The Ledger gains a Spent, Received and Net summary for the month, right under the month switcher, and each day\'s heading and total are bolder.',
      'Insights opens with the month total, how it compares with last month, and your daily average, before the chart and the breakdown.',
      'Goals show a Saved across your goals total and what you set aside each month, above the grid.',
      'Two quiet delights are easier to find: the amount pad now names the note colour it is showing, for example "₹500 note", and the Add sheet confirms when it has auto-categorised an entry from the merchant.',
      'Theme swatches in Settings preview themselves: each shows its banknote in that theme\'s paper and accent, so you pick by seeing the result.',
    ],
    howTo: [
      'Open Home and look at Safe to spend: the labeled bar shows how far through the month you are, with the money story running straight down into "Where it went".',
      'Open the Ledger to see the month\'s Spent, Received and Net under the month switcher.',
      'Open Settings, find Appearance, and each theme now previews as its own banknote.',
    ],
    art: 'clarity',
  },
  {
    version: '0.8.1',
    date: '2026-07-20',
    title: 'Put things in your own order',
    notes: [
      'Categories sit in the order you choose. Open Categories, tap Reorder, and drag them by the grip into the order that suits how you spend. The order you set is the order they appear in everywhere: the grid when you add an expense, the budgets list, and budget pacing in Insights.',
      'Opening balances take paise. An account can start at ₹1,240.50 now, not just whole rupees, and the field still groups with Indian commas as you type.',
      'Long category names no longer push the grid around when you add an expense. Names now settle into two neat lines, so every tile in a row lines up.',
    ],
    howTo: [
      'Open Categories and tap Reorder, then drag by the grip on the left. Each drop saves on its own.',
      'When adding or editing an account, type a decimal in Opening balance, for example 1240.50.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-07-19',
    major: true,
    title: 'Dressed in the colour of a note',
    notes: [
      'Hisaab comes in themes now, each drawn from an Indian banknote. Deep ledger teal stays the default; you can also wear the blue of a fifty, the lavender of a hundred, the marigold of a two-hundred, the olive of a five-hundred, the magenta of the two-thousand, the greenish-yellow of a twenty, or the chocolate of a ten.',
      'Pick one in Settings → Appearance and the whole app re-skins at once: the paper takes a hint of the note, the accent becomes its colour, and income green and overspend rose stay put so money always reads the same. It is per-device and applies the instant the app opens.',
      'Recurring your way, on any cadence. Set a bill or an entry to repeat every day, week, month or year, or every 2 weeks, every 3 months, whatever the real schedule is. Turn on "Repeat this" right from the Add sheet, or add one in Insights → Recurring.',
      'Invest on a schedule too. When you add a holding, flip on "Invest on a schedule (SIP)" to plan a repeating contribution on the cadence you choose, from the account you choose.',
      'Every picker is now Hisaab’s own. The date picker draws its own calendar instead of borrowing the phone’s. Open it, tap a day, and it applies and closes in one touch, the same on every device.',
      'Goal money is kept out of your corpus for good. The Accounts card now shows what is in your accounts, what is set aside for goals, and the free corpus left once goals are taken out, so savings are never quietly counted as spendable.',
      'Numbers wear Indian commas as you type them, in every amount field: ₹1,20,000 rather than 120000, so you never lose count of a zero.',
    ],
    howTo: [
      'Open Settings and find Appearance; tap any note to wear it, or Ledger Teal for the default.',
      'To repeat an entry, tap + and turn on "Repeat this", then set the cadence, including every N days, weeks or months.',
      'To plan a SIP, open Invest → Add, turn on "Invest on a schedule", and pick the cadence and next date.',
    ],
    art: 'recurring',
  },
  {
    version: '0.7.0',
    date: '2026-07-19',
    title: 'Bills you can add yourself',
    notes: [
      'Add a recurring payment by hand: rent, a subscription, an SIP. Set the amount, how often it repeats, and when it is next due, and it counts toward "Bills to come" on Home. No need to wait for Hisaab to spot it in your spending.',
      'Repeat it your way: daily, weekly, monthly, or yearly. A daily bill counts every day still left in the month.',
      'Tap any recurring payment to edit its amount, cadence, or account, or to remove it.',
    ],
    howTo: [
      'Open Insights, find Recurring, and tap Add.',
      'Set the amount, how often it repeats, and the next due date.',
      'Tap a saved payment any time to change or remove it.',
    ],
    art: 'sync',
  },
  {
    version: '0.6.0',
    date: '2026-07-18',
    major: true,
    title: 'Investments, and money that adds up',
    notes: [
      'A new Investments tab holds your whole portfolio: stocks, mutual funds, fixed deposits, and more. Log what you put in and its value today, and Hisaab shows each holding\'s return and how the portfolio is doing. No live price feed by design; you update values when you like, end-to-end encrypted like everything else.',
      'Saving toward a goal now draws from a real account. Pick which account sets the money aside, and two accounts can each fund a slice of one goal, so nothing is counted twice.',
      'Fixed set-aside money lingering after a withdrawal or a deleted goal. Added an Education & learning category, and long category names no longer get clipped. You also stay signed in now: once unlocked on a device, Hisaab keeps you in; tap Lock now in Settings to lock again.',
    ],
    howTo: [
      'Tap Invest in the bottom bar, then Add, to log a stock, mutual fund, or FD.',
      'Open a holding any time to update its current value and watch the return move.',
      'In a goal, tap Add money and choose which account it comes from.',
    ],
    art: 'investments',
  },
  {
    version: '0.5.0',
    date: '2026-07-18',
    major: true,
    title: 'The colour of money',
    notes: [
      'Amounts now carry the colour of the note you would reach for to pay them: a ₹47 coffee in ₹50 blue, a ₹1,800 dinner in ₹2,000 magenta. You will see it in the amount pad as you type and as a slim stripe down the left of each entry, so a glance tells you the shape of your spending.',
      'Categories share the same banknote palette, tuned to stay clear and legible for colour-blind readers too.',
      'What is new now greets you once per account, not once per device. Fixed a landscape crop at the top of the sign-in and setup screens.',
    ],
    howTo: [
      'Open the amount pad and watch the figure take on its note colour as the amount grows.',
      'Glance down the ledger: the left stripe on each entry is the note that would cover it.',
      'Read the full story in Settings, How Hisaab works, under "The colour of money".',
    ],
    art: 'denominations',
  },
  {
    version: '0.4.0',
    date: '2026-07-17',
    major: true,
    title: 'A steadier frame, and a Sync that means it',
    notes: [
      'Every screen now scrolls inside its own region, so the top of the app stays put and your entries stay clear of the status bar and the home indicator.',
      'Settings has moved into the bottom bar, carrying the guide and What\'s new with it, and the teal + now floats at the bottom right. The guide has illustrations too, each showing the real surface it describes.',
      'Tap the sync dot and Sync now sends up what you added, pulls in anything new, and picks up a newer version of Hisaab in one go. Swipe any sheet down to dismiss it, and sheets lift above the keyboard now.',
    ],
    howTo: [
      'Tap Settings at the right of the bottom bar for the guide, What\'s new, and everything else.',
      'Tap the teal + at the bottom right to add a spend, then swipe the sheet down to put it away.',
      'Tap the dot at the top right, then Sync now, to back up and pick up a new version in one go.',
    ],
    art: 'sync',
  },
  {
    version: '0.3.0',
    date: '2026-07-17',
    major: true,
    title: 'One password, and a recovery phrase',
    notes: [
      'Signing in is simpler now: one email and one password. That single password logs you in and unlocks your ledger, with no separate vault passphrase to remember.',
      'It stays end-to-end encrypted. Your login is derived separately from the key to your data, so the server can check who you are but never read what you saved.',
      'A twelve-word recovery phrase replaces the old recovery key. Keep it safe and offline: if you forget your password, it lets you reset it by email on any device without losing a thing.',
    ],
    howTo: [
      'Sign in with your email and password, the same one everywhere.',
      'Save your recovery phrase when you set up, or make a new one in Settings, Security.',
      'To reset, tap Forgot password on the sign-in screen and follow the email.',
    ],
    art: 'security',
  },
  {
    version: '0.2.0',
    date: '2026-07-17',
    major: true,
    title: 'A friendly welcome, and a guide',
    notes: [
      'A gentle guided setup for new accounts: back up across your devices, lock your vault, save your recovery key, and add the accounts you keep, one calm step at a time.',
      'A new guide with two sides: What\'s new, and a full walk-through of the app. It greets you with the guide once right after setup, then steps aside; open it any time from Settings.',
    ],
    howTo: [
      'Open Settings → How Hisaab works for the full walk-through any time.',
      'Stay on "What\'s new" to read each release, or tap "Guide" for the how-to.',
      'Back up across devices from Settings → Sign in for encrypted backup.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-07-16',
    major: true,
    title: 'Hello, Hisaab',
    notes: [
      'Keep a clean reckoning of where your money goes. Log any expense or income in a couple of taps, split cash and cards across accounts, and see it all on your device first.',
      'Your ledger is locked with a passphrase only you know, and the backup is encrypted before it ever leaves your phone, so no one but you can read it.',
      'A single "safe to spend" number tells you what is genuinely free this month, after bills to come and goal set-asides. Set goals worth saving for and watch each one fill up.',
    ],
    howTo: [
      'Tap the teal + to add an expense or income; the amount pad leads.',
      'Read the safe-to-spend card on Home for what is genuinely free this month.',
      'Open Goals to set something worth saving for and track it.',
    ],
  },
];

/** Current app version, taken from the newest release. */
export const APP_VERSION = CHANGELOG[0].version;
