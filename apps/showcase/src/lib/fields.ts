/** A form's one transition: a field takes a value. Each field's value keeps its own type. */
export type FieldsAction<State extends object> = {
  [Field in keyof State]-?: {
    type: 'SET';
    payload: { field: Field; value: State[Field] };
  };
}[keyof State];

/**
 * The reducer of every form whose only transition is that a field takes a value. A form keeps its
 * own state type and starting state, and calls `useReducer(fieldsReducer<State>, initial)`.
 */
export const fieldsReducer = <State extends object>(
  state: State,
  { payload: { field, value } }: FieldsAction<State>,
): State => ({ ...state, [field]: value });
