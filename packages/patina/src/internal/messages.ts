'use client';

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
    /** The label of the menu tab and the title of the menu: "Menu". */
    menuLabel: string;
    /** The accessible name of the close button of the menu: "Close". */
    menuCloseLabel: string;
    /**
     * Announced after the label of the menu tab when the current page is only available in the
     * menu: "current page".
     */
    menuCurrentText: string;
  };
  /** `AvatarGroup`. */
  avatarGroup: {
    /** The accessible name of the avatar that represents the remaining items: "4 more". */
    moreLabel: (count: number) => string;
  };
  /** `Board` and `BoardPalette`. */
  board: {
    /** The label of the move control: "Move Sales". */
    moveLabel: (title: string) => string;
    /** The label of the resize control: "Resize Sales". */
    resizeLabel: (title: string) => string;
    /** The label of the remove control: "Remove Sales". */
    removeLabel: (title: string) => string;
    /** The label of the chart options menu: "Chart options for Sales". */
    chartMenuLabel: (title: string) => string;
    /** The label of the add button in the palette: "Add Sales". */
    addLabel: (title: string) => string;
    /** The label of the button that moves an item left: "Move left". */
    leftLabel: string;
    /** The label of the button that moves an item right. */
    rightLabel: string;
    /** The label of the button that moves an item up. */
    upLabel: string;
    /** The label of the button that moves an item down. */
    downLabel: string;
    /** The label of the button that decreases the width: "Narrower". */
    narrowerLabel: string;
    /** The label of the button that increases the width. */
    widerLabel: string;
    /** The label of the button that decreases the height. */
    shorterLabel: string;
    /** The label of the button that increases the height. */
    tallerLabel: string;
    /** The label of the button that applies the change: "Done". */
    finishLabel: string;
    /** Announced when keyboard arrangement starts. */
    stepsText: string;
    /** Announced after each move, with one-based positions: "Sales: column 2, row 1". */
    placeText: (title: string, column: number, row: number) => string;
    /** Announced after each resize: "Sales: 2 wide, 3 tall". */
    sizeText: (title: string, columns: number, rows: number) => string;
    /** Announced when an item cannot move or resize further: "No further that way". */
    edgeText: string;
    /** Announced when a change is applied: "Sales is in place". */
    finishedText: (title: string) => string;
    /** Announced when a change is cancelled: "Cancelled". */
    cancelledText: string;
    /** Announced when an item is added: "Sales added to the board". */
    addedText: (title: string) => string;
    /** Announced when an item is removed: "Sales removed from the board". */
    removedText: (title: string) => string;
  };
  /** `CartesianChart`. */
  chart: {
    /** The `aria-roledescription` of the plot: "chart". */
    roleDescription: string;
    /** The accessible name of the legend when `legendTitle` is not set: "Legend". */
    legendLabel: string;
    /** The value displayed for a gap in the tooltip and table: "No data". */
    noValueText: string;
    /** The value of a range series, from its formatted bounds: "180 ms – 420 ms". */
    rangeText: (low: string, high: string) => string;
    /** The label of a `y-threshold`, from its name and formatted value: "Target 800 ms". */
    thresholdText: (name: string, value: string) => string;
    /**
     * A detail row in the tooltip, such as a bubble size or an error bar interval, from its name
     * and formatted value: "Orders 1,204".
     */
    detailText: (name: string, value: string) => string;
    /** The label of the control that expands `subItems` in the tooltip: "Details". */
    partsLabel: string;
    /** The accessible name of the series filter: "Series". */
    seriesFilterLabel: string;
    /** The value displayed in the series filter: "2 of 5 series". */
    seriesFilterText: (shown: number, total: number) => string;
    /** The accessible name of the search field in the series filter: "Search series". */
    seriesSearchLabel: string;
    /** Displayed when the series search has no results: "No series match". */
    seriesNoMatchesText: string;
    /** The label of the button that hides all series: "Clear". */
    seriesClearLabel: string;
    /** The reason the clear button is disabled: "No series is shown". */
    seriesClearReason: string;
    /** The label of the zoom mode toggle: "Zoom". */
    zoomLabel: string;
    /** The reason the zoom toggle is disabled in the table view: "Show the chart to zoom". */
    zoomTableReason: string;
    /**
     * The reason the zoom toggle is disabled when the range cannot be narrowed: "There is no
     * narrower range".
     */
    zoomNarrowReason: string;
    /** The label of the reset zoom button: "Reset zoom". */
    resetZoomLabel: string;
    /** The label of the menu action that exits zoom mode: "Cancel zoom". */
    cancelZoomLabel: string;
    /** The reason the reset zoom button is disabled: "The full range is shown". */
    resetZoomReason: string;
    /** Announced when zoom mode starts: "Choose where the range starts. Press Enter to set it." */
    zoomEnteredText: string;
    /**
     * Announced when the first bound is set: "The range starts at 6:00 AM. Choose its other end."
     */
    zoomStartedText: (start: string) => string;
    /**
     * Announced when both bounds are equal: "The range needs two different ends. Choose its other
     * end."
     */
    zoomRepeatedText: string;
    /** Announced when the zoom range is applied: "Zoomed to 6:00 AM – 9:00 AM". */
    zoomedText: (start: string, end: string) => string;
    /** Announced when zoom mode is canceled: "Zoom canceled". */
    zoomCanceledText: string;
    /** Announced when the zoom is reset: "The full range is shown". */
    zoomResetText: string;
    /**
     * Displayed when the zoom range contains no data: "No data in this range. Reset the zoom to see
     * all of it."
     */
    emptyRangeText: string;
    /** The accessible name of the close button in a pinned tooltip: "Close". */
    closeLabel: string;
    /**
     * Displayed when all series are hidden: "Every series is hidden. Show one to see the chart."
     */
    allHiddenText: string;
    /** The accessible name of the chart and table view control: "View". */
    viewLabel: string;
    /** The chart option of the view control: "Chart". */
    chartLabel: string;
    /** The table option of the view control: "Table". */
    tableLabel: string;
    /** The header of the first table column for an untitled `datetime` axis: "Time". */
    timeColumnLabel: string;
    /** The header of the first table column for any other untitled axis: "Category". */
    categoryColumnLabel: string;
  };
  /** `useCollection`, for the table, its `TextFilter` and its `Pagination`. */
  collection: {
    /** The title displayed when no row matches the search: "No matches". */
    noMatchTitle: string;
    /** The description displayed when no row matches the search: "Nothing matches the search.". */
    noMatchDescription: string;
    /** The label of the button that clears the search: "Clear search". */
    clearSearchLabel: string;
    /** The description displayed when no row matches the property filter: "Nothing matches the filters.". */
    noFilterMatchDescription: string;
    /** The label of the button that removes the filters and clears the search: "Clear filters". */
    clearFiltersLabel: string;
    /** The number of rows that match the search and the filters. */
    countText: (count: number) => string;
  };
  /** `CodeBlock`. */
  codeBlock: {
    /** The accessible name of a code block without a title or a language: "Code". */
    label: string;
    /**
     * The accessible name of the copy button, with the `aria-label` or the title of the code block
     * if it has one: "Copy app.tsx".
     */
    copyLabel: (name: string | undefined) => string;
  };
  /** The name and the announcements of a `CopyButton`. */
  copyButton: {
    /** The accessible name of the button: "Copy". */
    copyLabel: string;
    /** The announcement after the text is copied: "Copied". */
    copiedText: string;
    /** The announcement when the text cannot be copied: "Could not copy". */
    failedText: string;
  };
  /** The buttons and the error of an `EditableCell`. */
  editableCell: {
    /** The label of the button that saves the value: "Save". */
    saveLabel: string;
    /** The label of the button that discards the edit: "Cancel". */
    cancelLabel: string;
    /** The error displayed when saving fails: "The change was not saved. Try again.". */
    saveFailedText: string;
  };
  /** `CollectionPreferences`: its gear, and the form it opens in the side panel. */
  collectionPreferences: {
    /** The label of the button and the title of the side panel: "Preferences". */
    triggerLabel: string;
    /** The label of the page size options: "Page size". */
    pageSizeLabel: string;
    /** The label of a page size. */
    pageSizeOptionLabel: (size: number) => string;
    /** The label of the line wrapping option: "Wrapped lines". */
    wrappedLinesLabel: string;
    /** The description of the line wrapping option. */
    wrappedLinesDescription: string;
    /** The label of the striped rows option: "Striped rows". */
    stripedRowsLabel: string;
    /** The description of the striped rows option. */
    stripedRowsDescription: string;
    /** The label of the compact rows option: "Compact rows". */
    compactRowsLabel: string;
    /** The description of the compact rows option. */
    compactRowsDescription: string;
    /** The label of the striped columns option: "Striped columns". */
    stripedColumnsLabel: string;
    /** The description of the striped columns option. */
    stripedColumnsDescription: string;
    /** The label of the option that keeps the first column visible: "Sticky first column". */
    stickyFirstColumnLabel: string;
    /** The description of the option that keeps the first column visible. */
    stickyFirstColumnDescription: string;
    /** The label of the option that keeps the last column visible: "Sticky last column". */
    stickyLastColumnLabel: string;
    /** The description of the option that keeps the last column visible. */
    stickyLastColumnDescription: string;
    /** The label of the cancel button. */
    cancelLabel: string;
    /** The label of the save button. */
    saveLabel: string;
    /** The explanation on the disabled save button: "Nothing has changed". */
    nothingChangedReason: string;
  };
  /** The words of `HeatmapChart` alone; it shares the rest with the other charts. */
  heatmapChart: {
    /** The `aria-roledescription` of the plot: "heatmap". */
    roleDescription: string;
    /** The name of a cell in the tooltip, from its row and column: "Monday, 09:00". */
    cellText: (row: string, column: string) => string;
    /** The first color step in the legend, from its upper bound: "< 10". */
    belowText: (value: string) => string;
    /** The last color step in the legend, from its lower bound: "≥ 50". */
    atLeastText: (value: string) => string;
    /** The heading of the row names in the table view when `yAxis.title` is not set: "Row". */
    rowColumnLabel: string;
  };
  /** The labels on the pictures of `ImageComparison`. */
  imageComparison: {
    /** The label on the first picture: "Before". */
    beforeText: string;
    /** The label on the second picture: "After". */
    afterText: string;
  };
  /** `LaneChart`'s own words; it shares the rest with the other charts (`chart`). */
  laneChart: {
    /** The `aria-roledescription` of the plot: "lane chart". */
    roleDescription: string;
    /** A value and the maximum of its lane, both formatted: "3 of 8". */
    ofMaxText: (value: string, max: string) => string;
    /**
     * A transfer, from its formatted amount and the names of its lanes: "3 from Harbor to Uptown".
     */
    flowText: (amount: string, from: string, to: string) => string;
    /** The name of a hidden lane referenced by a transfer: "Harbor (hidden)". */
    hiddenLaneText: (lane: string) => string;
    /**
     * An interval in the tooltip or table where it starts, from the series name and the label, if
     * any: "Reservation starts: No. 12".
     */
    intervalStartText: (name: string, label: string | undefined) => string;
    /** An interval that is open at the x value: "Reservation open: No. 12". */
    intervalOpenText: (name: string, label: string | undefined) => string;
    /** An interval where it ends: "Reservation ends: No. 12". */
    intervalEndText: (name: string, label: string | undefined) => string;
    /** A marker, from the series name and the label, if any: "Recount: No. 12". */
    markerText: (name: string, label: string | undefined) => string;
    /** A lane name with the title of the y-axis, in the tooltip and table: "Harbor, Bikes". */
    laneTitleText: (lane: string, title: string) => string;
    /** The number of overlapping intervals that do not fit in the lane: "+3". */
    moreIntervalsText: (count: string) => string;
    /**
     * Displayed in place of the plot when all lanes are hidden: "Every lane is hidden. Show one to
     * see the chart."
     */
    allHiddenText: string;
    /** Identifies the table row that applies at the cursor: "At the cursor". */
    cursorRowText: string;
    /** The label of the current time: "Now". */
    nowText: string;
    /** The status of a legend item that is hidden with its lane: "Hidden with Harbor". */
    hiddenByLaneText: (lane: string) => string;
    /** The accessible name of the table pagination: "Table pages". */
    pagesLabel: string;
  };
  /** `MaskPainter` and `MaskPainterDialog`. */
  maskPainter: {
    /** The accessible name of the choice between painting and erasing: "Tool". */
    toolLabel: string;
    /** The label of the paint tool: "Paint". */
    paintLabel: string;
    /** The label of the erase tool: "Erase". */
    eraseLabel: string;
    /** The label of the brush size slider: "Brush size". */
    brushSizeLabel: string;
    /** The label of the undo button: "Undo". */
    undoLabel: string;
    /** The explanation on the disabled undo button: "There is nothing to undo". */
    undoReason: string;
    /** The label of the clear button: "Clear". */
    clearLabel: string;
    /** The explanation on the disabled clear and done buttons: "Nothing is painted". */
    emptyReason: string;
    /** The description of the painting area for assistive technology, which explains its keys. */
    keyboardText: string;
    /** Announced when the painted share changes: "12% of the picture is painted". */
    paintedText: (percent: string) => string;
    /** Displayed when the picture cannot be loaded: "The picture could not be loaded". */
    pictureErrorText: string;
    /** Displayed when the picture has more pixels than the browser can hold a mask of. */
    tooLargeText: string;
    /** Displayed when the earlier mask cannot be loaded. */
    maskErrorText: string;
    /** Displayed in the dialog when the mask cannot be created: "The mask could not be created". */
    saveErrorText: string;
  };
  /** A `MenuItem`, such as a `CommandPalette`'s command. */
  menu: {
    /**
     * The accessible name of the progress indicator of a running command in a `CommandPalette`:
     * "Running".
     */
    runningLabel: string;
  };
  /** `OneTimeCodeField`. */
  oneTimeCodeField: {
    /** The error for a code with missing characters: "Enter all 6 characters". */
    incompleteText: (length: number) => string;
  };
  /** `Pagination`. */
  pagination: {
    /** The label of the previous button: "Previous page". */
    previousLabel: string;
    /** The label of the next button: "Next page". */
    nextLabel: string;
    /** The label of a page button: "Page 3". */
    pageLabel: (page: number) => string;
    /** The explanation on the disabled previous button: "This is the first page". */
    firstPageReason: string;
    /** The explanation on the disabled next button: "This is the last page". */
    lastPageReason: string;
  };
  /** `PasswordField`. */
  passwordField: {
    /** The accessible name and tooltip of the visibility toggle: "Show password". */
    showLabel: string;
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
  /** `PropertyFilter`: its suggestions, its filters, and their editor. */
  propertyFilter: {
    /** The suggestion to filter by the entered text. */
    typedText: (text: string) => string;
    /** The title of the properties in the suggestions: "Properties". */
    propertiesLabel: string;
    /** The title of the operators in the suggestions: "Operators". */
    operatorsLabel: string;
    /** The title of the values in the suggestions: "Values". */
    valuesLabel: string;
    /** The suggestion that opens the editor to choose a date: "Choose a date". */
    chooseDateLabel: string;
    /** The suggestion that opens the editor to choose several values: "Choose several values". */
    chooseValuesLabel: string;
    /** The text displayed when no value matches the entered text: "No values match". */
    noMatchText: string;
    /** The text displayed while the value of a number property is missing or not a number: "Enter a number". */
    numberText: string;
    /** The description of `=`: "Equals". */
    equalsText: string;
    /** The description of `!=`: "Does not equal". */
    notEqualsText: string;
    /** The description of `:`: "Contains". */
    containsText: string;
    /** The description of `!:`: "Does not contain". */
    notContainsText: string;
    /** The description of `^`: "Starts with". */
    startsWithText: string;
    /** The description of `!^`: "Does not start with". */
    notStartsWithText: string;
    /** The description of `<` for numbers: "Less than". */
    lessText: string;
    /** The description of `<=` for numbers: "Less than or equal to". */
    lessOrEqualText: string;
    /** The description of `>` for numbers: "Greater than". */
    greaterText: string;
    /** The description of `>=` for numbers: "Greater than or equal to". */
    greaterOrEqualText: string;
    /** The description of `<` for dates: "Before". */
    beforeText: string;
    /** The description of `<=` for dates: "On or before". */
    onOrBeforeText: string;
    /** The description of `>` for dates: "After". */
    afterText: string;
    /** The description of `>=` for dates: "On or after". */
    onOrAfterText: string;
    /** The accessible name of the button that clears the entered text: "Clear text". */
    clearTextLabel: string;
    /** The accessible name of the list of filters: "Filters". */
    filtersLabel: string;
    /** The description of the list of filters for assistive technology: "Press Enter to edit a filter, or Delete to remove it.". */
    editText: string;
    /** The accessible name of the selection between all and any filters: "Rows to display". */
    operationLabel: string;
    /** The option to display rows that match every filter: "Match all". */
    allLabel: string;
    /** The option to display rows that match at least one filter: "Match any". */
    anyLabel: string;
    /** The label of the button that removes all filters: "Clear filters". */
    clearFiltersLabel: string;
    /** The title of the editor for a new filter: "Add filter". */
    addTitle: string;
    /** The title of the editor for an existing filter: "Edit filter". */
    editTitle: string;
    /** The accessible name of the close button of the editor: "Close". */
    closeLabel: string;
    /** The label of the property field in the editor: "Property". */
    propertyLabel: string;
    /** The option of the property field for a filter on all properties: "All properties". */
    allPropertiesLabel: string;
    /** The label of the operator field in the editor: "Operator". */
    operatorLabel: string;
    /** The label of the value field in the editor: "Value". */
    valueLabel: string;
    /** The text of the value field when no value is selected: "No values selected". */
    noValueText: string;
    /** The accessible name of the search field for values: "Search values". */
    searchValuesLabel: string;
    /** The label of the button that clears the selected values: "Clear values". */
    clearValuesLabel: string;
    /** The label of the cancel button: "Cancel". */
    cancelLabel: string;
    /** The label of the apply button: "Apply". */
    applyLabel: string;
    /** The explanation on the apply button when the value is missing: "Enter a value". */
    noValueReason: string;
  };
  /** `Stat`. */
  stat: {
    /** Announced for a missing value: "No data". */
    emptyText: string;
  };
  /** `ThemeMode`. */
  themeMode: {
    /** The description of the button, with the current and the next mode: "Dark, next: System". */
    modeText: (current: string, next: string) => string;
  }; /** `TimelineChart`'s own words; it shares the rest with the other charts (`chart`). */
  timelineChart: {
    /** The `aria-roledescription` of the plot: "timeline chart". */
    roleDescription: string;
    /** The `aria-roledescription` of a row: "span". */
    spanRoleDescription: string;
    /** The `aria-roledescription` of a step within a span: "step". */
    tickRoleDescription: string;
    /** The `aria-roledescription` of an event: "event". */
    eventRoleDescription: string;
    /** The header of the name column in the table: "Name". */
    nameColumnLabel: string;
    /** The header of the series column in the table: "Series". */
    seriesColumnLabel: string;
    /** The label of the start time in the table and tooltip: "Start". */
    startColumnLabel: string;
    /** The label of the end time in the table and tooltip: "End". */
    endColumnLabel: string;
    /** The label of the duration in the table and tooltip: "Duration". */
    durationColumnLabel: string;
    /** The label of the status in the table and tooltip: "Status". */
    statusColumnLabel: string;
    /** The label of the target in the table and tooltip: "Target". */
    targetColumnLabel: string;
    /** The label of the steps in the table and tooltip: "Steps". */
    stepsColumnLabel: string;
    /** The end time displayed for an open span: "Open". */
    openText: string;
    /** The duration of an open span: "4 min so far". */
    soFarText: (duration: string) => string;
    /** Follows a duration that exceeds the target: "over the 1 min target". */
    overTargetText: (target: string) => string;
    /** The time of a step relative to the start of its span: "+12 sec". */
    afterStartText: (duration: string) => string;
    /** The default name of the target: "Target". */
    targetLabel: string;
    /** Announced after the content of a selected row: "selected". */
    selectedText: string;
    /** The accessible name of the table pagination: "Table pages". */
    pagesLabel: string;
  };

  /** `TimeRangePicker`. */
  timeRange: {
    /** The text displayed without a value: "Choose a time range". */
    placeholder: string;
    /** The label of the range type selection: "Range type". */
    kindLabel: string;
    /** The relative range type: "Relative range". */
    relativeLabel: string;
    /** The absolute range type: "Absolute range". */
    absoluteLabel: string;
    /** The label of the predefined ranges: "Choose a range". */
    relativeOptionsLabel: string;
    /** The custom range option: "Custom range". */
    customLabel: string;
    /** The description of the custom range option: "Set how far back the range reaches.". */
    customDescription: string;
    /** The label of the custom duration: "Duration". */
    durationLabel: string;
    /** The label of the custom unit: "Unit of time". */
    unitLabel: string;
    /** The label of the start date: "Start date". */
    startDateLabel: string;
    /** The label of the start time: "Start time". */
    startTimeLabel: string;
    /** The label of the end date: "End date". */
    endDateLabel: string;
    /** The label of the end time: "End time". */
    endTimeLabel: string;
    /** The label of the time zone selection: "Time zone". */
    zoneLabel: string;
    /** The local time zone option: "Local time". */
    localZoneLabel: string;
    /** The UTC option: "UTC". */
    utcZoneLabel: string;
    /** The time zone displayed below the absolute times: "Times in Coordinated Universal Time". */
    zoneText: (zone: string) => string;
    /** The label of the apply button: "Apply". */
    applyLabel: string;
    /** The label of the cancel button: "Cancel". */
    cancelLabel: string;
    /** The label of the clear button: "Clear". */
    clearLabel: string;
    /** A relative range, from its formatted duration: "Last 7 days". */
    lastText: (duration: string) => string;
    /** A range whose values are not valid dates: "2026-12-01 – 2026-12-07". */
    rangeText: (start: string, end: string) => string;
    /** The error for an invalid custom duration: "Enter a whole number, 1 or more.". */
    amountErrorText: string;
    /** The error for an end before the start: "The start must come before the end.". */
    reversedErrorText: string;
  };
  /** `SelectionTray`. */
  selectionTray: {
    /** The number of selected items and the maximum: "2 of 4". */
    countText: (count: number, maxCount: number) => string;
    /** The text of the first placeholder: "Add up to 2 more". */
    moreText: (count: number) => string;
    /** The label of the expand button: "Picked items". */
    itemsLabel: string;
    /** The label of the close button: "Clear and close". */
    closeLabel: string;
    /** Announced when an item is added: "Harbor added, 2 of 4". */
    addedText: (name: string, countText: string) => string;
    /** Announced when an item is removed: "Harbor removed, 1 of 4". */
    removedText: (name: string, countText: string) => string;
  };
  /** `ZoomablePicture`'s controls. */
  zoomablePicture: {
    /** The label of the zoom in button: "Zoom in". */
    zoomInLabel: string;
    /** The label of the zoom out button: "Zoom out". */
    zoomOutLabel: string;
    /** The label of the fit button: "Fit". */
    fitLabel: string;
    /** The label of the actual size button: "Actual size". */
    actualSizeLabel: string;
    /** The explanation on the disabled zoom in button: "This is the largest size". */
    largestReason: string;
    /** The explanation on the disabled zoom out and fit buttons: "The whole picture is shown". */
    fittedReason: string;
    /** The explanation on the disabled actual size button: "This is the actual size". */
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
    noFilterMatchDescription: 'Nothing matches the filters.',
    clearFiltersLabel: 'Clear filters',
    countText: (count) =>
      count === 1
        ? '1 match'
        : `${new Intl.NumberFormat('en-US').format(count)} matches`,
  },
  codeBlock: {
    label: 'Code',
    copyLabel: (name) => (name === undefined ? 'Copy code' : `Copy ${name}`),
  },
  copyButton: {
    copyLabel: 'Copy',
    copiedText: 'Copied',
    failedText: 'Could not copy',
  },
  editableCell: {
    saveLabel: 'Save',
    cancelLabel: 'Cancel',
    saveFailedText: 'The change was not saved. Try again.',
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
    stripedColumnsLabel: 'Striped columns',
    stripedColumnsDescription:
      'Every other column is shaded, so a column is easier to follow down.',
    stickyFirstColumnLabel: 'Sticky first column',
    stickyFirstColumnDescription:
      'The first column stays in view while the others scroll sideways.',
    stickyLastColumnLabel: 'Sticky last column',
    stickyLastColumnDescription:
      'The last column stays in view while the others scroll sideways.',
    cancelLabel: 'Cancel',
    saveLabel: 'Save',
    nothingChangedReason: 'Nothing has changed',
  },
  heatmapChart: {
    roleDescription: 'heatmap',
    cellText: (row, column) => `${row}, ${column}`,
    belowText: (value) => `< ${value}`,
    atLeastText: (value) => `≥ ${value}`,
    rowColumnLabel: 'Row',
  },
  imageComparison: {
    beforeText: 'Before',
    afterText: 'After',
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
  maskPainter: {
    toolLabel: 'Tool',
    paintLabel: 'Paint',
    eraseLabel: 'Erase',
    brushSizeLabel: 'Brush size',
    undoLabel: 'Undo',
    undoReason: 'There is nothing to undo',
    clearLabel: 'Clear',
    emptyReason: 'Nothing is painted',
    keyboardText:
      'Press an arrow key to move the brush, Space to apply it, and Shift with an arrow key to draw a line.',
    paintedText: (percent) => `${percent} of the picture is painted`,
    pictureErrorText: 'The picture could not be loaded',
    tooLargeText: 'The picture is too large to paint on in this browser',
    maskErrorText: 'The earlier mask could not be loaded',
    saveErrorText: 'The mask could not be created',
  },
  menu: {
    runningLabel: 'Running',
  },
  oneTimeCodeField: {
    incompleteText: (length) => `Enter all ${length} characters`,
  },
  pagination: {
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    pageLabel: (page) => `Page ${page}`,
    firstPageReason: 'This is the first page',
    lastPageReason: 'This is the last page',
  },
  passwordField: {
    showLabel: 'Show password',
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
  propertyFilter: {
    typedText: (text) => `Use: “${text}”`,
    propertiesLabel: 'Properties',
    operatorsLabel: 'Operators',
    valuesLabel: 'Values',
    chooseDateLabel: 'Choose a date',
    chooseValuesLabel: 'Choose several values',
    noMatchText: 'No values match',
    numberText: 'Enter a number',
    equalsText: 'Equals',
    notEqualsText: 'Does not equal',
    containsText: 'Contains',
    notContainsText: 'Does not contain',
    startsWithText: 'Starts with',
    notStartsWithText: 'Does not start with',
    lessText: 'Less than',
    lessOrEqualText: 'Less than or equal to',
    greaterText: 'Greater than',
    greaterOrEqualText: 'Greater than or equal to',
    beforeText: 'Before',
    onOrBeforeText: 'On or before',
    afterText: 'After',
    onOrAfterText: 'On or after',
    clearTextLabel: 'Clear text',
    filtersLabel: 'Filters',
    editText: 'Press Enter to edit a filter, or Delete to remove it.',
    operationLabel: 'Rows to display',
    allLabel: 'Match all',
    anyLabel: 'Match any',
    clearFiltersLabel: 'Clear filters',
    addTitle: 'Add filter',
    editTitle: 'Edit filter',
    closeLabel: 'Close',
    propertyLabel: 'Property',
    allPropertiesLabel: 'All properties',
    operatorLabel: 'Operator',
    valueLabel: 'Value',
    noValueText: 'No values selected',
    searchValuesLabel: 'Search values',
    clearValuesLabel: 'Clear values',
    cancelLabel: 'Cancel',
    applyLabel: 'Apply',
    noValueReason: 'Enter a value',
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
  codeBlock: overrideGroup(base.codeBlock, given?.codeBlock),
  copyButton: overrideGroup(base.copyButton, given?.copyButton),
  editableCell: overrideGroup(base.editableCell, given?.editableCell),
  heatmapChart: overrideGroup(base.heatmapChart, given?.heatmapChart),
  imageComparison: overrideGroup(base.imageComparison, given?.imageComparison),
  laneChart: overrideGroup(base.laneChart, given?.laneChart),
  maskPainter: overrideGroup(base.maskPainter, given?.maskPainter),
  menu: overrideGroup(base.menu, given?.menu),
  oneTimeCodeField: overrideGroup(
    base.oneTimeCodeField,
    given?.oneTimeCodeField,
  ),
  pagination: overrideGroup(base.pagination, given?.pagination),
  passwordField: overrideGroup(base.passwordField, given?.passwordField),
  pieChart: overrideGroup(base.pieChart, given?.pieChart),
  propertyFilter: overrideGroup(base.propertyFilter, given?.propertyFilter),
  stat: overrideGroup(base.stat, given?.stat),
  themeMode: overrideGroup(base.themeMode, given?.themeMode),
  timelineChart: overrideGroup(base.timelineChart, given?.timelineChart),
  timeRange: overrideGroup(base.timeRange, given?.timeRange),
  selectionTray: overrideGroup(base.selectionTray, given?.selectionTray),
  zoomablePicture: overrideGroup(base.zoomablePicture, given?.zoomablePicture),
});
