'use client';

import { useState } from 'react';
import { isTextDropItem } from 'react-aria-components';

import { DropTarget } from '../../aria/droptarget/index.js';
import {
  TextAreaBase,
  type TextAreaFieldProps,
} from '../../aria/textarea/base.js';
import { fieldStyles } from '../../internal/field.js';

export type TextDropAreaProps = TextAreaFieldProps & {
  /** The MIME type of the accepted text, such as `text/plain`. */
  dropType: string;
  /** Called with the dropped text. Insert it by updating `value`. */
  onTextDrop: (text: string) => void;
  /** The error displayed when the dropped text cannot be read. */
  dropErrorMessage: string;
  /** The error displayed when a drop contains several items or no text of `dropType`. */
  dropRefusedMessage: string;
};

/**
 * A `TextArea` that also accepts dropped text.
 */
export const TextDropArea = ({
  dropType,
  onTextDrop,
  dropErrorMessage,
  dropRefusedMessage,
  ...rest
}: TextDropAreaProps) => {
  const [dropError, setDropError] = useState<string | null>(null);
  return (
    <TextAreaBase
      {...rest}
      inputMessage={
        dropError && (
          <p role='alert' className={fieldStyles().error()}>
            {dropError}
          </p>
        )
      }
      renderInput={(input, canEdit) => (
        <DropTarget
          aria-label={rest.label}
          isDisabled={!canEdit}
          getDropOperation={(types) =>
            types.has(dropType) ? 'copy' : 'cancel'
          }
          onDrop={(event) => {
            setDropError(null);
            const item = event.items.length === 1 ? event.items[0] : undefined;
            if (!item || !isTextDropItem(item) || !item.types.has(dropType)) {
              setDropError(dropRefusedMessage);
              return;
            }
            void item
              .getText(dropType)
              .then((text) => {
                if (canEdit) {
                  onTextDrop(text);
                }
              })
              .catch(() => setDropError(dropErrorMessage));
          }}
        >
          {input}
        </DropTarget>
      )}
    />
  );
};
