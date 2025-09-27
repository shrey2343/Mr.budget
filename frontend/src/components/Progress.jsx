import { cn } from '../utils/cn';

export const Progress = ({ value, className, color = 'bg-primary-600' }) => {
  return (
    <div className={cn('w-full bg-gray-200 rounded-full overflow-hidden', className)}>
      <div
        className={cn('h-full transition-all duration-300 ease-in-out', color)}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
};
