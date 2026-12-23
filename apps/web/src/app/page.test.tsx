import { render, screen } from '@testing-library/react';
import HomePage from './page';

it('shows the product name as the page heading', () => {
  render(<HomePage />);
  expect(screen.getByRole('heading', { level: 1, name: 'Frontpage' })).toBeInTheDocument();
});
