import { Link } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { buttonClasses } from './buttonStyles';
import type { ButtonSize, ButtonVariant } from './buttonStyles';

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

/** Link react-router dengan tampilan tombol. */
export default function LinkButton({
  variant = 'primary',
  size = 'md',
  className = '',
  ...rest
}: LinkButtonProps) {
  return <Link className={buttonClasses(variant, size, className)} {...rest} />;
}
