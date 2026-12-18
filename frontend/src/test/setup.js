// Registers the jest-dom matchers (toBeInTheDocument, toHaveValue, ...) with
// Vitest's expect. Loaded once per test file via vite.config.js.
import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/dom';
import { act } from '@testing-library/react';

// `@testing-library/react@14` depends on `@testing-library/dom@9` (installed
// nested), while `@testing-library/user-event` resolves the hoisted
// `@testing-library/dom@10`. The two copies keep separate config objects, so the
// act-aware wrappers RTL installs never reach user-event and React logs
// "An update to ... was not wrapped in act(...)" for every simulated keystroke.
//
// Point the copy user-event actually reads at RTL's `act`, so all of its
// interactions are wrapped. This only routes updates through act(); it does not
// relax any assertion.
configure({
  asyncWrapper: (callback) => act(async () => callback()),
  eventWrapper: (callback) => {
    let result;
    act(() => {
      result = callback();
    });
    return result;
  },
});
