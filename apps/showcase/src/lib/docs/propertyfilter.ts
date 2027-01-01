import type { ComponentDoc } from './types.js';

export const propertyFilterDoc: ComponentDoc = {
  name: 'PropertyFilter',
  slug: 'propertyfilter',
  title: 'Property filter',
  group: '/components/collections',
  source: 'composites/propertyfilter',
  summary:
    'Filters the rows of a collection by their properties, such as `Status = Open` and `Total > 100`. The filters are serializable, for a request to a server or a saved view.',
  uses: [
    'Users combine several conditions on the properties of a collection.',
    'The properties have different types: text, numbers, dates or a fixed set of values.',
  ],
  alternatives: [
    { need: 'A text search only', use: '`TextFilter`' },
    {
      need: 'A filter by one property with few values',
      use: '`Select`, `MultiSelect` or `ToggleGroup`',
    },
    { need: 'The period of a chart or log', use: '`TimeRangePicker`' },
  ],
  examples: [
    {
      title: 'In a table',
      text: 'Pass the `properties` to `useCollection` in `propertyFiltering`, and spread `propertyFilterProps` on the component in the `filter` slot of `Table`. The `key` of each property is the name of a field of the rows; `PropertyFilterProperty<keyof Order>` checks the names.',
      file: 'basic',
    },
    {
      title: 'Filtering on a server',
      text: '`query` is controlled. Send it with the request for the rows, and pass the number of matches as `countText`. `operators` limits the operators of a property to those that the server supports.',
      file: 'query',
    },
    {
      title: 'Saved filters',
      text: '`parsePropertyFilterQuery` reads a query from storage or from the address of the page. It omits filters that do not correspond to the current `properties`.',
      file: 'saved',
    },
  ],
  interactions: [
    {
      title: 'Field',
      rows: [
        {
          input: 'Click, typing or `ArrowDown`',
          result:
            'Displays suggestions for the property, then the operator, then the value.',
        },
        {
          input: '`Enter` on a suggestion, or a click',
          result:
            'Completes that part of the filter. The value adds the filter.',
        },
        {
          input: '`Enter` without a focused suggestion',
          result:
            'Adds the filter as entered, such as `Total > 100`. Text without a property is searched in all properties.',
        },
        {
          input: '“Choose a date” or “Choose several values”',
          result: 'Opens an editor with a field for the type of the property.',
        },
        { input: '`Escape`', result: 'Closes the suggestions.' },
      ],
    },
    {
      title: 'Filters',
      rows: [
        { input: 'Arrow keys', result: 'Move between the filters.' },
        {
          input: '`Enter` or a click',
          result: 'Opens the filter in the editor.',
        },
        {
          input: '`Delete`, `Backspace` or the remove button',
          result: 'Removes the filter.',
        },
      ],
    },
  ],
  accessibility: [
    '`label` is required and always visible.',
    'The field is a combo box. Each operator is announced with its meaning, such as “Total >= Greater than or equal to”.',
    'The number of matches is the description of the field. It is announced two seconds after the last change.',
    'The editor is a dialog. Focus returns to the filter or to the field when it closes.',
    'Focus moves to the field when all filters are removed.',
    'Dates and numbers are formatted and entered in the current locale. ISO dates are accepted in every locale.',
  ],
  properties: {
    main: ['label', 'properties', 'query', 'onChange'],
    groups: [
      { title: 'Content', isOpen: true, names: ['countText', 'placeholder'] },
    ],
  },
  types: [
    'PropertyFilterProperty',
    'PropertyFilterTextProperty',
    'PropertyFilterNumberProperty',
    'PropertyFilterEnumProperty',
    'PropertyFilterOption',
    'PropertyFilterOperator',
    'PropertyFilterQuery',
    'PropertyFilterToken',
  ],
  functions: ['parsePropertyFilterQuery'],
  words: {
    group: 'propertyFilter',
    example:
      "<I18nProvider messages={{ propertyFilter: { clearFiltersLabel: 'Remove all' } }}>\n  <App />\n</I18nProvider>",
  },
};
