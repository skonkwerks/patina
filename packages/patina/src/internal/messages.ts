import { createContext, use } from 'react';

/**
 * The words Patina's components show when the app gives none, grouped by the component that shows
 * them. Patina's own are English; an app in another language gives its own through `I18nProvider`,
 * and a component's own prop still wins for that use. A word that depends on a number is a
 * function of it, so the app words it as its language needs.
 */
export type Messages = {
  /** `AppShell`'s menu on a phone. */
  appShell: {
    /** The word on the tab that opens the menu, and the menu's title: "Menu". */
    menuLabel: string;
    /** The name of the menu's close control: "Close". */
    menuCloseLabel: string;
    /**
     * Said after the Menu button's word while the page shown is one only the menu leads to, as its
     * mark: "current page".
     */
    menuCurrentText: string;
  };
  /** `AvatarGroup`. */
  avatarGroup: {
    /** The name of the avatar that stands for the ones not shown, by their number: "4 more". */
    moreLabel: (count: number) => string;
  };
  /** `Board` and `BoardPalette`. */
  board: {
    /** The control that moves an item, by its title: "Move Sales". */
    moveLabel: (title: string) => string;
    /** The control that resizes an item: "Resize Sales". */
    resizeLabel: (title: string) => string;
    /** The control that takes an item off the board: "Remove Sales". */
    removeLabel: (title: string) => string;
    /** The menu of a chart's controls in an item's title bar: "Chart options for Sales". */
    chartMenuLabel: (title: string) => string;
    /** The control that puts an item from the palette on the board: "Add Sales". */
    addLabel: (title: string) => string;
    /** The four steps that move an item: "Move left". */
    leftLabel: string;
    /** "Move right". */
    rightLabel: string;
    /** "Move up". */
    upLabel: string;
    /** "Move down". */
    downLabel: string;
    /** The four steps that resize an item: "Narrower". */
    narrowerLabel: string;
    /** "Wider". */
    widerLabel: string;
    /** "Shorter". */
    shorterLabel: string;
    /** "Taller". */
    tallerLabel: string;
    /** The control that keeps the change: "Done". */
    finishLabel: string;
    /** Said as an item is held for the arrow keys: how to move it, keep the change and cancel. */
    stepsText: string;
    /** Said at each step of a move, both counted from 1: "Sales: column 2, row 1". */
    placeText: (title: string, column: number, row: number) => string;
    /** Said at each step of a resize: "Sales: 2 wide, 3 tall". */
    sizeText: (title: string, columns: number, rows: number) => string;
    /** Said when an item can go no further, or be no larger or smaller: "No further that way". */
    edgeText: string;
    /** Said once the change is kept: "Sales is in place". */
    finishedText: (title: string) => string;
    /** Said once the change is cancelled: "Cancelled". */
    cancelledText: string;
    /** Said once an item is added: "Sales added to the board". */
    addedText: (title: string) => string;
    /** Said once an item is removed: "Sales removed from the board". */
    removedText: (title: string) => string;
  };
  /** `CartesianChart`. */
  chart: {
    /** What assistive technology calls the chart's plot, after its name: "chart". */
    roleDescription: string;
    /** The legend's name, when it has no visible title: "Legend". */
    legendLabel: string;
    /** A series' value at a gap, in the tooltip and the table: "No data". */
    noValueText: string;
    /** A band's value, its low and high, each already written: "180 ms – 420 ms". */
    rangeText: (low: string, high: string) => string;
    /** A y threshold's label at its end, its name and its value written: "Target 800 ms". */
    thresholdText: (name: string, value: string) => string;
    /**
     * A line under a value in the tooltip, what it is and its value written: a bubble's size,
     * "Orders 1,204", or an error bar's range, "95% interval 180 ms – 420 ms".
     */
    detailText: (name: string, value: string) => string;
    /** The control that shows a tooltip row's parts: "Details". */
    partsLabel: string;
    /** The filter that chooses the series shown: "Series". */
    seriesFilterLabel: string;
    /** How many series that filter shows: "2 of 5 series". */
    seriesFilterText: (shown: number, total: number) => string;
    /** The search field in that filter: "Search series". */
    seriesSearchLabel: string;
    /** What its list says when the search matches none: "No series match". */
    seriesNoMatchesText: string;
    /** The button in it that hides every series: "Clear". */
    seriesClearLabel: string;
    /** Why that button cannot be pressed while none is shown: "No series is shown". */
    seriesClearReason: string;
    /** The toggle for choosing a range to zoom into: "Zoom". */
    zoomLabel: string;
    /** Why that toggle cannot be pressed while the table shows: "Show the chart to zoom". */
    zoomTableReason: string;
    /** Why it cannot while the plot has no range to narrow: "There is no narrower range". */
    zoomNarrowReason: string;
    /** The button that shows the full range again: "Reset zoom". */
    resetZoomLabel: string;
    /** In a chart's menu, the action that stops choosing a range: "Cancel zoom". */
    cancelZoomLabel: string;
    /** Why that button cannot be pressed while the chart is not zoomed: "The full range is shown". */
    resetZoomReason: string;
    /**
     * Said to a screen reader as the reader starts choosing a range: "Choose where the range
     * starts. Press Enter to set it."
     */
    zoomEnteredText: string;
    /** Said once its first end is set, written: "The range starts at 6:00 AM. Choose its other end." */
    zoomStartedText: (start: string) => string;
    /**
     * Said when the other end is set where the first is: "The range needs two different ends.
     * Choose its other end."
     */
    zoomRepeatedText: string;
    /** Said once the chart is zoomed, both ends written: "Zoomed to 6:00 AM – 9:00 AM". */
    zoomedText: (start: string, end: string) => string;
    /** Said when the reader stops choosing a range: "Zoom canceled". */
    zoomCanceledText: string;
    /** Said when the full range is shown again: "The full range is shown". */
    zoomResetText: string;
    /**
     * In the plot while the range it is zoomed into holds no value: "No data in this range. Reset
     * the zoom to see all of it."
     */
    emptyRangeText: string;
    /** The close button's name on a pinned tooltip: "Close". */
    closeLabel: string;
    /**
     * In the drawing's place while every series is hidden: "Every series is hidden. Show one to see
     * the chart."
     */
    allHiddenText: string;
    /** The name of the choice between the drawing and the table: "View". */
    viewLabel: string;
    /** The choice that shows the drawing: "Chart". */
    chartLabel: string;
    /** The choice that shows the chart's data as a table: "Table". */
    tableLabel: string;
    /** The table's first column's heading, for a time axis with no title: "Time". */
    timeColumnLabel: string;
    /** The table's first column's heading, for any other axis with no title: "Category". */
    categoryColumnLabel: string;
  };
  /** `useCollection`, for the table, its `TextFilter` and its `Pagination`. */
  collection: {
    /** The no-match state's title, when a search matches no row: "No matches". */
    noMatchTitle: string;
    /** The no-match state's line: "Nothing matches the search." */
    noMatchDescription: string;
    /** The no-match state's button, which empties the search: "Clear search". */
    clearSearchLabel: string;
    /** How many rows a search matches, after the search box: "3 matches", "1,234 matches". */
    countText: (count: number) => string;
  };
  /** `CollectionPreferences`: its gear, and the form it opens in the side panel. */
  collectionPreferences: {
    /** The gear's name, and the side panel's title: "Preferences". */
    triggerLabel: string;
    /** The page size's group: "Page size". */
    pageSizeLabel: string;
    /** One page size, named by its number of rows: "1 row", "20 rows". */
    pageSizeOptionLabel: (size: number) => string;
    /** Wrapped lines, as what is so when checked: "Wrapped lines". */
    wrappedLinesLabel: string;
    wrappedLinesDescription: string;
    /** Striped rows, as what is so when checked: "Striped rows". */
    stripedRowsLabel: string;
    stripedRowsDescription: string;
    /** Compact rows, as what is so when checked: "Compact rows". */
    compactRowsLabel: string;
    compactRowsDescription: string;
    /** The form's actions: "Cancel" and "Save". */
    cancelLabel: string;
    saveLabel: string;
    /**
     * Why Save cannot be pressed while what the form shows is what is stored: "Nothing has
     * changed".
     */
    nothingChangedReason: string;
  };
  /** `LaneChart`'s own words; it shares the rest with the other charts (`chart`). */
  laneChart: {
    /** What assistive technology calls the plot, after its name: "lane chart". */
    roleDescription: string;
    /** A value and the one that fills its lane, both written: "3 of 8". */
    ofMaxText: (value: string, max: string) => string;
    /** An amount that moved, and its two lanes: "3 from Harbor to Uptown". */
    flowText: (amount: string, from: string, to: string) => string;
    /** A hidden lane's name, in those words: "Harbor (hidden)". */
    hiddenLaneText: (lane: string) => string;
    /** An interval at its start, its name and its label if it has one: "Reservation starts: No. 12". */
    intervalStartText: (name: string, label: string | undefined) => string;
    /** An interval already open: "Reservation open: No. 12". */
    intervalOpenText: (name: string, label: string | undefined) => string;
    /** An interval at its end: "Reservation ends: No. 12". */
    intervalEndText: (name: string, label: string | undefined) => string;
    /** A marker: "Recount: No. 12". */
    markerText: (name: string, label: string | undefined) => string;
    /** A lane's name and what its values are, in the tooltip and the table: "Harbor, Bikes". */
    laneTitleText: (lane: string, title: string) => string;
    /** How many more intervals overlap than the lane has room to draw: "+3". */
    moreIntervalsText: (count: string) => string;
    /**
     * In the drawing's place while every lane is hidden: "Every lane is hidden. Show one to see the
     * chart."
     */
    allHiddenText: string;
    /** In the table's row in effect at the chosen time: "At the cursor". */
    cursorRowText: string;
    /** The mark at the present time: "Now". */
    nowText: string;
    /** Beside a legend item whose lane is hidden, so it is too: "Hidden with Harbor". */
    hiddenByLaneText: (lane: string) => string;
    /** The name of the table's pages: "Table pages". */
    pagesLabel: string;
  };
  /** A `MenuItem`, such as a `CommandPalette`'s command. */
  menu: {
    /** The name of the spinner on an item whose command is running: "Running". */
    runningLabel: string;
  };
  /** `Pagination`. */
  pagination: {
    /** The arrow to the page before: "Previous page". */
    previousLabel: string;
    /** The arrow to the page after: "Next page". */
    nextLabel: string;
    /** A page's button, named by its number: "Page 3". */
    pageLabel: (page: number) => string;
    /** Why the arrow to the page before cannot be pressed: "This is the first page". */
    firstPageReason: string;
    /** Why the arrow to the page after cannot be pressed: "This is the last page". */
    lastPageReason: string;
  };
  /** `PieChart`'s words. */
  pieChart: {
    /** The `aria-roledescription` of the plot: "pie chart". */
    roleDescription: string;
    /** The `aria-roledescription` of each slice: "segment". */
    segmentRoleDescription: string;
    /** The accessible name of the legend when `legendTitle` is not set: "Legend". */
    legendLabel: string;
    /** The label of the value row in the tooltip: "Value". */
    valueLabel: string;
    /** The label of the percentage row in the tooltip: "Percentage". */
    percentageLabel: string;
    /** The status of a hidden segment in the legend and table: "Hidden". */
    hiddenText: string;
    /** The value displayed for a `null` segment: "No data". */
    noValueText: string;
    /** The percentage displayed for a non-zero share below 0.1%: "<0.1%". */
    lessThanText: (share: string) => string;
    /** The percentage displayed for a share that would otherwise round to 100%: ">99.9%". */
    moreThanText: (share: string) => string;
    /** The accessible name of the close button in a pinned tooltip: "Close". */
    closeLabel: string;
    /**
     * The default `noMatchState`, displayed when all segments are hidden: "Every segment is hidden.
     * Show one to see the chart."
     */
    allHiddenText: string;
    /** The accessible name of the chart and table view control: "View". */
    viewLabel: string;
    /** The chart option of the view control: "Chart". */
    chartLabel: string;
    /** The table option of the view control: "Table". */
    tableLabel: string;
    /** The header of the name column in the table: "Name". */
    nameColumnLabel: string;
    /** The header of the value column in the table: "Value". */
    valueColumnLabel: string;
    /** The header of the percentage column in the table: "Percentage". */
    percentageColumnLabel: string;
    /** The label of the total row in the table: "Total". */
    totalLabel: string;
    /** The label of the total row while any segment is hidden: "Total shown". */
    totalShownLabel: string;
  };
  /** `Stat`. */
  stat: {
    /** What assistive technology reads for a stat with no value, in place of its dash: "No data". */
    emptyText: string;
  };
  /** `ThemeMode`. */
  themeMode: {
    /**
     * The button's description: the mode in use, then the one a press moves to, which its icon
     * shows, each in the app's words for it: "Dark, next: System".
     */
    modeText: (current: string, next: string) => string;
  }; /** `TimelineChart`'s own words; it shares the rest with the other charts (`chart`). */
  timelineChart: {
    /** What assistive technology calls the plot, after its name: "timeline chart". */
    roleDescription: string;
    /** What it calls a row's bar, a step within it, and a mark on the events' row. */
    spanRoleDescription: string;
    tickRoleDescription: string;
    eventRoleDescription: string;
    /** The table's columns, and the names of the tooltip's lines. */
    nameColumnLabel: string;
    seriesColumnLabel: string;
    startColumnLabel: string;
    endColumnLabel: string;
    durationColumnLabel: string;
    statusColumnLabel: string;
    targetColumnLabel: string;
    stepsColumnLabel: string;
    /** In the place of an end that has not come: "Open". */
    openText: string;
    /** How long an open one has taken: "4 min so far". */
    soFarText: (duration: string) => string;
    /** After a duration longer than its target: "over the 1 min target". */
    overTargetText: (target: string) => string;
    /** A step's time after its row's start: "+12 sec". */
    afterStartText: (duration: string) => string;
    /** The target's name, unless the app gives one: "Target". */
    targetLabel: string;
    /** After a selected row's words: "selected". */
    selectedText: string;
    /** The name of the table's pages: "Table pages". */
    pagesLabel: string;
  };

  /** `TimeRangePicker`. */
  timeRange: {
    /** What the trigger shows with no range chosen: "Choose a time range". */
    placeholder: string;
    /** The name of the choice between the two kinds of range: "Range type". */
    kindLabel: string;
    /** The choice of a range that ends now: "Relative range". */
    relativeLabel: string;
    /** The choice of a range between two fixed times: "Absolute range". */
    absoluteLabel: string;
    /** The name of the relative ranges, above them: "Choose a range". */
    relativeOptionsLabel: string;
    /** The relative range a person sets: "Custom range". */
    customLabel: string;
    /** What the custom range is: "Set how far back the range reaches." */
    customDescription: string;
    /** The custom range's number: "Duration". */
    durationLabel: string;
    /** The custom range's unit: "Unit of time". */
    unitLabel: string;
    /** The absolute range's first day: "Start date". */
    startDateLabel: string;
    /** The time it starts at on that day: "Start time". */
    startTimeLabel: string;
    /** The absolute range's last day: "End date". */
    endDateLabel: string;
    /** The time it ends at on that day: "End time". */
    endTimeLabel: string;
    /** The name of the choice of whose clock an absolute range's times are on: "Time zone". */
    zoneLabel: string;
    /** The choice of the person's own zone: "Local time". */
    localZoneLabel: string;
    /** The choice of Coordinated Universal Time: "UTC". */
    utcZoneLabel: string;
    /**
     * Under the absolute range's times, the zone they are in, by its name in the locale ("Coordinated
     * Universal Time"): "Times in Coordinated Universal Time".
     */
    zoneText: (zone: string) => string;
    /** The button that makes the range the value: "Apply". */
    applyLabel: string;
    /** The button that closes the picker and keeps the value: "Cancel". */
    cancelLabel: string;
    /** The button in the field that leaves no range chosen: "Clear". */
    clearLabel: string;
    /** A relative range, by its duration in the locale's words ("7 days"): "Last 7 days". */
    lastText: (duration: string) => string;
    /** A range shown as its two strings, when they are not dates: "2026-12-01 – 2026-12-07". */
    rangeText: (start: string, end: string) => string;
    /** Under a custom range's number that cannot be applied: "Enter a whole number, 1 or more." */
    amountErrorText: string;
    /** Under an end that is not after its start: "The start must come before the end." */
    reversedErrorText: string;
  };
  /** `SelectionTray`. */
  selectionTray: {
    /** How many are picked of the most there can be: "2 of 4". */
    countText: (count: number, maxCount: number) => string;
    /** What the first empty place says, by how many more fit: "Add up to 2 more". */
    moreText: (count: number) => string;
    /** The control that shows and folds the items, which says which it did itself: "Picked items". */
    itemsLabel: string;
    /** The control that clears what was picked and closes the tray: "Clear and close". */
    closeLabel: string;
    /** Said as an item is added, with the count's words: "Harbor added, 2 of 4". */
    addedText: (name: string, countText: string) => string;
    /** Said as an item is removed: "Harbor removed, 1 of 4". */
    removedText: (name: string, countText: string) => string;
  };
  /** `ZoomablePicture`'s controls. */
  zoomablePicture: {
    /** One step in: "Zoom in". */
    zoomInLabel: string;
    /** One step out: "Zoom out". */
    zoomOutLabel: string;
    /** The whole picture in its room: "Fit". */
    fitLabel: string;
    /** The picture at its own size: "Actual size". */
    actualSizeLabel: string;
    /** Why Zoom in cannot be pressed at the largest size: "This is the largest size". */
    largestReason: string;
    /**
     * Why Zoom out and Fit cannot be pressed while the whole picture is shown: "The whole picture
     * is shown".
     */
    fittedReason: string;
    /** Why Actual size cannot be pressed at the actual size: "This is the actual size". */
    actualSizeReason: string;
  };
};

/** The words an app gives in place of Patina's: any group, and in it any of its words. */
export type MessagesOverrides = {
  [Group in keyof Messages]?: Partial<Messages[Group]>;
};

/** Patina's own words, in English. */
export const englishMessages: Messages = {
  appShell: {
    menuLabel: 'Menu',
    menuCloseLabel: 'Close',
    menuCurrentText: 'current page',
  },
  avatarGroup: {
    moreLabel: (count) =>
      `${new Intl.NumberFormat('en-US').format(count)} more`,
  },
  board: {
    moveLabel: (title) => `Move ${title}`,
    resizeLabel: (title) => `Resize ${title}`,
    removeLabel: (title) => `Remove ${title}`,
    chartMenuLabel: (title) => `Chart options for ${title}`,
    addLabel: (title) => `Add ${title}`,
    leftLabel: 'Move left',
    rightLabel: 'Move right',
    upLabel: 'Move up',
    downLabel: 'Move down',
    narrowerLabel: 'Narrower',
    widerLabel: 'Wider',
    shorterLabel: 'Shorter',
    tallerLabel: 'Taller',
    finishLabel: 'Done',
    stepsText:
      'Use the arrow keys. Press Enter to finish, or Escape to cancel.',
    placeText: (title, column, row) =>
      `${title}: column ${String(column)}, row ${String(row)}`,
    sizeText: (title, columns, rows) =>
      `${title}: ${String(columns)} wide, ${String(rows)} tall`,
    edgeText: 'No further that way',
    finishedText: (title) => `${title} is in place`,
    cancelledText: 'Cancelled',
    addedText: (title) => `${title} added to the board`,
    removedText: (title) => `${title} removed from the board`,
  },
  chart: {
    roleDescription: 'chart',
    legendLabel: 'Legend',
    noValueText: 'No data',
    rangeText: (low, high) => `${low} – ${high}`,
    thresholdText: (name, value) => `${name} ${value}`,
    detailText: (name, value) => `${name} ${value}`,
    partsLabel: 'Details',
    seriesFilterLabel: 'Series',
    seriesFilterText: (shown, total) =>
      `${String(shown)} of ${String(total)} series`,
    seriesSearchLabel: 'Search series',
    seriesNoMatchesText: 'No series match',
    seriesClearLabel: 'Clear',
    seriesClearReason: 'No series is shown',
    zoomLabel: 'Zoom',
    zoomTableReason: 'Show the chart to zoom',
    zoomNarrowReason: 'There is no narrower range',
    resetZoomLabel: 'Reset zoom',
    cancelZoomLabel: 'Cancel zoom',
    resetZoomReason: 'The full range is shown',
    zoomEnteredText: 'Choose where the range starts. Press Enter to set it.',
    zoomStartedText: (start) =>
      `The range starts at ${start}. Choose its other end.`,
    zoomRepeatedText:
      'The range needs two different ends. Choose its other end.',
    zoomedText: (start, end) => `Zoomed to ${start} – ${end}`,
    zoomCanceledText: 'Zoom canceled',
    zoomResetText: 'The full range is shown',
    emptyRangeText: 'No data in this range. Reset the zoom to see all of it.',
    closeLabel: 'Close',
    allHiddenText: 'Every series is hidden. Show one to see the chart.',
    viewLabel: 'View',
    chartLabel: 'Chart',
    tableLabel: 'Table',
    timeColumnLabel: 'Time',
    categoryColumnLabel: 'Category',
  },
  collection: {
    noMatchTitle: 'No matches',
    noMatchDescription: 'Nothing matches the search.',
    clearSearchLabel: 'Clear search',
    countText: (count) =>
      count === 1
        ? '1 match'
        : `${new Intl.NumberFormat('en-US').format(count)} matches`,
  },
  collectionPreferences: {
    triggerLabel: 'Preferences',
    pageSizeLabel: 'Page size',
    pageSizeOptionLabel: (size) =>
      size === 1
        ? '1 row'
        : `${new Intl.NumberFormat('en-US').format(size)} rows`,
    wrappedLinesLabel: 'Wrapped lines',
    wrappedLinesDescription:
      'Long text in the cells wraps onto more lines instead of being cut off.',
    stripedRowsLabel: 'Striped rows',
    stripedRowsDescription:
      'Every other row is shaded, so a row is easier to follow across.',
    compactRowsLabel: 'Compact rows',
    compactRowsDescription: 'Rows stand closer together, so more are in view.',
    cancelLabel: 'Cancel',
    saveLabel: 'Save',
    nothingChangedReason: 'Nothing has changed',
  },
  laneChart: {
    roleDescription: 'lane chart',
    ofMaxText: (value, max) => `${value} of ${max}`,
    flowText: (amount, from, to) => `${amount} from ${from} to ${to}`,
    hiddenLaneText: (lane) => `${lane} (hidden)`,
    intervalStartText: (name, label) =>
      label === undefined ? `${name} starts` : `${name} starts: ${label}`,
    intervalOpenText: (name, label) =>
      label === undefined ? `${name} open` : `${name} open: ${label}`,
    intervalEndText: (name, label) =>
      label === undefined ? `${name} ends` : `${name} ends: ${label}`,
    markerText: (name, label) =>
      label === undefined ? name : `${name}: ${label}`,
    laneTitleText: (lane, title) => `${lane}, ${title}`,
    moreIntervalsText: (count) => `+${count}`,
    allHiddenText: 'Every lane is hidden. Show one to see the chart.',
    cursorRowText: 'At the cursor',
    nowText: 'Now',
    hiddenByLaneText: (lane) => `Hidden with ${lane}`,
    pagesLabel: 'Table pages',
  },
  menu: {
    runningLabel: 'Running',
  },
  pagination: {
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    pageLabel: (page) => `Page ${page}`,
    firstPageReason: 'This is the first page',
    lastPageReason: 'This is the last page',
  },
  pieChart: {
    roleDescription: 'pie chart',
    segmentRoleDescription: 'segment',
    legendLabel: 'Legend',
    valueLabel: 'Value',
    percentageLabel: 'Percentage',
    hiddenText: 'Hidden',
    noValueText: 'No data',
    lessThanText: (share) => `<${share}`,
    moreThanText: (share) => `>${share}`,
    closeLabel: 'Close',
    allHiddenText: 'Every segment is hidden. Show one to see the chart.',
    viewLabel: 'View',
    chartLabel: 'Chart',
    tableLabel: 'Table',
    nameColumnLabel: 'Name',
    valueColumnLabel: 'Value',
    percentageColumnLabel: 'Percentage',
    totalLabel: 'Total',
    totalShownLabel: 'Total shown',
  },
  stat: {
    emptyText: 'No data',
  },
  themeMode: {
    modeText: (current, next) => `${current}, next: ${next}`,
  },
  timelineChart: {
    roleDescription: 'timeline chart',
    spanRoleDescription: 'span',
    tickRoleDescription: 'step',
    eventRoleDescription: 'event',
    nameColumnLabel: 'Name',
    seriesColumnLabel: 'Series',
    startColumnLabel: 'Start',
    endColumnLabel: 'End',
    durationColumnLabel: 'Duration',
    statusColumnLabel: 'Status',
    targetColumnLabel: 'Target',
    stepsColumnLabel: 'Steps',
    openText: 'Open',
    soFarText: (duration) => `${duration} so far`,
    overTargetText: (target) => `over the ${target} target`,
    afterStartText: (duration) => `+${duration}`,
    targetLabel: 'Target',
    selectedText: 'selected',
    pagesLabel: 'Table pages',
  },
  timeRange: {
    placeholder: 'Choose a time range',
    kindLabel: 'Range type',
    relativeLabel: 'Relative range',
    absoluteLabel: 'Absolute range',
    relativeOptionsLabel: 'Choose a range',
    customLabel: 'Custom range',
    customDescription: 'Set how far back the range reaches.',
    durationLabel: 'Duration',
    unitLabel: 'Unit of time',
    startDateLabel: 'Start date',
    startTimeLabel: 'Start time',
    endDateLabel: 'End date',
    endTimeLabel: 'End time',
    zoneLabel: 'Time zone',
    localZoneLabel: 'Local time',
    utcZoneLabel: 'UTC',
    zoneText: (zone) => `Times in ${zone}`,
    applyLabel: 'Apply',
    cancelLabel: 'Cancel',
    clearLabel: 'Clear',
    lastText: (duration) => `Last ${duration}`,
    rangeText: (start, end) => `${start} – ${end}`,
    amountErrorText: 'Enter a whole number, 1 or more.',
    reversedErrorText: 'The start must come before the end.',
  },
  selectionTray: {
    countText: (count, maxCount) => `${count} of ${maxCount}`,
    moreText: (count) =>
      count === 1 ? 'Add 1 more' : `Add up to ${count} more`,
    itemsLabel: 'Picked items',
    closeLabel: 'Clear and close',
    addedText: (name, countText) => `${name} added, ${countText}`,
    removedText: (name, countText) => `${name} removed, ${countText}`,
  },
  zoomablePicture: {
    zoomInLabel: 'Zoom in',
    zoomOutLabel: 'Zoom out',
    fitLabel: 'Fit',
    actualSizeLabel: 'Actual size',
    largestReason: 'This is the largest size',
    fittedReason: 'The whole picture is shown',
    actualSizeReason: 'This is the actual size',
  },
};

/** The words in force where a component stands: Patina's English, with every override above it. */
export const MessagesContext = createContext<Messages>(englishMessages);

/** The words in force where the calling component stands. */
export const useMessages = (): Messages => use(MessagesContext);

/** One group's words: each one given, where it is given; the base's for the rest. */
const overrideGroup = <Group extends object>(
  base: Group,
  given: Partial<Group> | undefined,
): Group => {
  const result = { ...base };
  for (const key in given) {
    const word = given[key];
    // A word given as undefined, as a lookup gives for a key its bundle lacks, keeps the base's.
    if (word !== undefined) {
      result[key] = word;
    }
  }
  return result;
};

/** The words under a provider: the ones above it, with its own in their place. */
export const overrideMessages = (
  base: Messages,
  given: MessagesOverrides | undefined,
): Messages => ({
  appShell: overrideGroup(base.appShell, given?.appShell),
  avatarGroup: overrideGroup(base.avatarGroup, given?.avatarGroup),
  board: overrideGroup(base.board, given?.board),
  chart: overrideGroup(base.chart, given?.chart),
  collection: overrideGroup(base.collection, given?.collection),
  collectionPreferences: overrideGroup(
    base.collectionPreferences,
    given?.collectionPreferences,
  ),
  laneChart: overrideGroup(base.laneChart, given?.laneChart),
  menu: overrideGroup(base.menu, given?.menu),
  pagination: overrideGroup(base.pagination, given?.pagination),
  pieChart: overrideGroup(base.pieChart, given?.pieChart),
  stat: overrideGroup(base.stat, given?.stat),
  themeMode: overrideGroup(base.themeMode, given?.themeMode),
  timelineChart: overrideGroup(base.timelineChart, given?.timelineChart),
  timeRange: overrideGroup(base.timeRange, given?.timeRange),
  selectionTray: overrideGroup(base.selectionTray, given?.selectionTray),
  zoomablePicture: overrideGroup(base.zoomablePicture, given?.zoomablePicture),
});
