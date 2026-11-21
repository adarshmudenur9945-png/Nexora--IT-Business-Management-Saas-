import React from 'react';
import { useApp } from '../../context/AppContext';

interface CurrencyProps {
  amount: number;
  currencySymbol?: string;
  className?: string;
  compact?: boolean;
}

export const formatCurrencyValue = (val: number, symbol = '₹'): string => {
  if (isNaN(val)) return `${symbol}0`;
  const isNegative = val < 0;
  const absVal = Math.abs(val);

  // Format with commas
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(absVal);

  return `${isNegative ? '-' : ''}${symbol}${formatted}`;
};

export const Currency: React.FC<CurrencyProps> = ({
  amount,
  currencySymbol,
  className = '',
  compact = false,
}) => {
  const { company } = useApp();
  const symbol = currencySymbol || company?.currencySymbol || '₹';

  if (compact && Math.abs(amount) >= 100000) {
    // Indian Lakhs / Crores compact formatting or Standard
    const inLakhs = (amount / 100000).toFixed(1);
    return (
      <span className={`font-mono tabular-nums ${className}`}>
        {symbol}{inLakhs}L
      </span>
    );
  }

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {formatCurrencyValue(amount, symbol)}
    </span>
  );
};
