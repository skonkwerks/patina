import { actionMenuDoc } from './actionmenu.js';
import { alertDoc } from './alert.js';
import { alertDialogDoc } from './alertdialog.js';
import { appShellDoc } from './appshell.js';
import { areaChartDoc } from './areachart.js';
import { areaRangeChartDoc } from './arearangechart.js';
import { avatarDoc } from './avatar.js';
import { barChartDoc } from './barchart.js';
import { boardDoc } from './board.js';
import { bubbleChartDoc } from './bubblechart.js';
import { buttonDoc } from './button.js';
import { calendarDoc } from './calendar.js';
import { carouselDoc } from './carousel.js';
import { cartesianChartDoc } from './cartesianchart.js';
import { checkboxDoc } from './checkbox.js';
import { chipDoc } from './chip.js';
import { collectionPreferencesDoc } from './collectionpreferences.js';
import { columnChartDoc } from './columnchart.js';
import { comboBoxDoc } from './combobox.js';
import { commandPaletteDoc } from './commandpalette.js';
import { countDoc } from './count.js';
import { dateFieldDoc } from './datefield.js';
import { datePickerDoc } from './datepicker.js';
import { dateRangePickerDoc } from './daterangepicker.js';
import { dropZoneDoc } from './dropzone.js';
import { emptyStateDoc } from './emptystate.js';
import { filePickerDoc } from './filepicker.js';
import { formDoc } from './form.js';
import { gaugeDoc } from './gauge.js';
import { gridListRowDoc } from './gridlistrow.js';
import { headerDoc } from './header.js';
import { heroDoc } from './hero.js';
import { iconButtonDoc } from './iconbutton.js';
import { iconMarkDoc } from './iconmark.js';
import { imageOverlayDoc } from './imageoverlay.js';
import { infoButtonDoc } from './infobutton.js';
import { inlineMetadataDoc } from './inlinemetadata.js';
import { laneChartDoc } from './lanechart.js';
import { lineChartDoc } from './linechart.js';
import { linkDoc } from './link.js';
import { linkButtonDoc } from './linkbutton.js';
import { listBoxDoc } from './listbox.js';
import { loadStatusDoc } from './loadstatus.js';
import { mediaStripDoc } from './mediastrip.js';
import { mediaViewerDoc } from './mediaviewer.js';
import { menuDoc } from './menu.js';
import { multiSelectDoc } from './multiselect.js';
import { navigationTreeDoc } from './navigationtree.js';
import { numberFieldDoc } from './numberfield.js';
import { pageDoc } from './page.js';
import { paginationDoc } from './pagination.js';
import { panScrollDoc } from './panscroll.js';
import { pieChartDoc } from './piechart.js';
import { pipelineDoc } from './pipeline.js';
import { propertyListDoc } from './propertylist.js';
import { radioGroupDoc } from './radiogroup.js';
import { rangeCalendarDoc } from './rangecalendar.js';
import { scatterChartDoc } from './scatterchart.js';
import { scrollAreaDoc } from './scrollarea.js';
import { searchFieldDoc } from './searchfield.js';
import { segmentedBarDoc } from './segmentedbar.js';
import { selectDoc } from './select.js';
import { selectionTrayDoc } from './selectiontray.js';
import { sidebarDoc } from './sidebar.js';
import { useSidePanelDoc } from './sidepanel.js';
import { sliderDoc } from './slider.js';
import { sparklineDoc } from './sparkline.js';
import { spinnerDoc } from './spinner.js';
import { splitButtonDoc } from './splitbutton.js';
import { starRatingDoc } from './starrating.js';
import { statDoc } from './stat.js';
import { stateDetailsDoc } from './statedetails.js';
import { stepperDoc } from './stepper.js';
import { switchDoc } from './switch.js';
import { tagGroupDoc } from './taggroup.js';
import { textAreaDoc } from './textarea.js';
import { textDropAreaDoc } from './textdroparea.js';
import { textFieldDoc } from './textfield.js';
import { textFilterDoc } from './textfilter.js';
import { themeModeDoc } from './thememode.js';
import { themePickerDoc } from './themepicker.js';
import { timeFieldDoc } from './timefield.js';
import { timelineChartDoc } from './timelinechart.js';
import { timeRangePickerDoc } from './timerangepicker.js';
import { toggleDoc } from './toggle.js';
import { toggleGroupDoc } from './togglegroup.js';
import { tokenFieldDoc } from './tokenfield.js';
import { toolbarDoc } from './toolbar.js';
import type { ComponentDoc } from './types.js';
import { useCollectionDoc } from './usecollection.js';
import { zoomablePictureDoc } from './zoomablepicture.js';

/** The components that have a page of their own, each after the page it is part of. */
export const componentDocs: readonly ComponentDoc[] = [
  cartesianChartDoc,
  lineChartDoc,
  areaChartDoc,
  areaRangeChartDoc,
  columnChartDoc,
  barChartDoc,
  scatterChartDoc,
  bubbleChartDoc,
  pieChartDoc,
  laneChartDoc,
  timelineChartDoc,
  segmentedBarDoc,
  gaugeDoc,
  sparklineDoc,
  statDoc,
  pipelineDoc,
  boardDoc,
  timeRangePickerDoc,
  carouselDoc,
  mediaViewerDoc,
  zoomablePictureDoc,
  selectionTrayDoc,
  useCollectionDoc,
  paginationDoc,
  textFilterDoc,
  collectionPreferencesDoc,
  multiSelectDoc,
  headerDoc,
  navigationTreeDoc,
  stepperDoc,
  commandPaletteDoc,
  appShellDoc,
  sidebarDoc,
  useSidePanelDoc,
  filePickerDoc,
  dropZoneDoc,
  textDropAreaDoc,
  mediaStripDoc,
  starRatingDoc,
  alertDoc,
  alertDialogDoc,
  emptyStateDoc,
  loadStatusDoc,
  stateDetailsDoc,
  actionMenuDoc,
  splitButtonDoc,
  infoButtonDoc,
  avatarDoc,
  chipDoc,
  countDoc,
  propertyListDoc,
  inlineMetadataDoc,
  gridListRowDoc,
  iconMarkDoc,
  imageOverlayDoc,
  heroDoc,
  pageDoc,
  themePickerDoc,
  themeModeDoc,
  spinnerDoc,
  scrollAreaDoc,
  panScrollDoc,
  buttonDoc,
  iconButtonDoc,
  linkButtonDoc,
  linkDoc,
  toggleDoc,
  toggleGroupDoc,
  menuDoc,
  toolbarDoc,
  checkboxDoc,
  radioGroupDoc,
  switchDoc,
  selectDoc,
  comboBoxDoc,
  listBoxDoc,
  tagGroupDoc,
  sliderDoc,
  textFieldDoc,
  textAreaDoc,
  numberFieldDoc,
  searchFieldDoc,
  dateFieldDoc,
  timeFieldDoc,
  datePickerDoc,
  dateRangePickerDoc,
  calendarDoc,
  rangeCalendarDoc,
  formDoc,
  tokenFieldDoc,
];

/** The pages about one way each to use a component, such as a chart of one type. */
export const variantsOf = (doc: ComponentDoc) =>
  componentDocs.filter((each) => each.base === doc.slug);
