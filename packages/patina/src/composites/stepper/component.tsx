'use client';

import { ButtonBase } from '../../aria/button/base.js';
import { stepperStyles, stepStyles } from './styles.js';

/**
 * A step of a `Stepper`.
 */
export type Step = Readonly<{
  /** A unique identifier, used in `currentStep`. */
  id: string;
  /** The name of the step. */
  label: string;
  /** The explanation of why the step is not available. Setting it disables the step. */
  disabledReason?: string;
  /**
   * Whether the step is disabled without an explanation, such as while the form is submitted.
   * Defaults to `false`.
   */
  isDisabled?: boolean;
}>;

export type StepperProps = {
  /** The steps, in order. */
  steps: readonly Step[];
  /** The `id` of the current step. */
  currentStep: string;
  /** The accessible name, such as "Import steps". */
  'aria-label': string;
  /** Called with the `id` of the step the user selects. It is not called for the current step. */
  onStepChange: (id: string) => void;
};

/**
 * Displays the steps of a multi-step form in order and navigates between them. Steps are buttons
 * in an ordered list. Apply the same conditions to `disabledReason` as to the Back and Next
 * buttons of the form.
 */
export const Stepper = ({
  steps,
  currentStep,
  'aria-label': ariaLabel,
  onStepChange,
}: StepperProps) => {
  return (
    <ol aria-label={ariaLabel} className={stepperStyles()}>
      {steps.map((step, index) => {
        const isCurrent = step.id === currentStep;
        return (
          <li key={step.id}>
            <ButtonBase
              aria-current={isCurrent ? 'step' : undefined}
              // The current step is where the dialog is: there is no moving to it, and no reason why not.
              isDisabled={!isCurrent && step.isDisabled === true}
              disabledReason={isCurrent ? undefined : step.disabledReason}
              onPress={() => {
                if (!isCurrent) {
                  onStepChange(step.id);
                }
              }}
              styles={(state) => stepStyles({ ...state, isCurrent }).base()}
              pendingIndicator='leading'
              spinnerSize='sm'
            >
              <span aria-hidden className={stepStyles({ isCurrent }).number()}>
                {index + 1}
              </span>
              {step.label}
            </ButtonBase>
          </li>
        );
      })}
    </ol>
  );
};
