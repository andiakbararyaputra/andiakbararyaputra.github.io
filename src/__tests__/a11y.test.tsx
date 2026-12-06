import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import axe from 'axe-core';
import { App } from '../App';

describe('Accessibility (axe-core)', () => {
  it('has no critical or serious accessibility violations on initial render', async () => {
    const { container } = render(<App />);

    const results = await axe.run(container, {
      rules: {
        // jsdom does not compute visual CSS layout or background-image paint for contrast
        'color-contrast': { enabled: false },
      },
    });

    const blockingViolations = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );

    expect(blockingViolations).toEqual([]);
    expect(results.violations).toEqual([]);
  }, 15000);
});
