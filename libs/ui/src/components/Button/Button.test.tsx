import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('does not submit forms by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('renders its child element with asChild', () => {
    render(
      <Button asChild>
        <a href="/guest">Try as Guest</a>
      </Button>,
    );
    expect(screen.getByRole('link', { name: 'Try as Guest' })).not.toHaveAttribute('type');
  });
});
