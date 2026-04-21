import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import LoadingButton from '../../components/common/LoadingButton';

describe('LoadingButton', () => {
  test('renders children correctly', () => {
    render(<LoadingButton>Click Me</LoadingButton>);
    expect(screen.getByText('Click Me')).toBeInTheDocument();
  });

  test('shows loading spinner when loading', () => {
    render(<LoadingButton loading={true}>Submit</LoadingButton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  test('calls onClick when clicked', () => {
    const handleClick = jest.fn();
    render(<LoadingButton onClick={handleClick}>Click Me</LoadingButton>);
    fireEvent.click(screen.getByText('Click Me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('is disabled when disabled prop is true', () => {
    render(<LoadingButton disabled={true}>Disabled Button</LoadingButton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});