import React, { useState, useEffect } from 'react';

interface FormattedNumberInputProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  max?: number;
  readOnly?: boolean;
}

export const FormattedNumberInput: React.FC<FormattedNumberInputProps> = ({ 
  label, value, onChange, suffix, max, readOnly 
}) => {
  const [displayValue, setDisplayValue] = useState<string>('');

  useEffect(() => {
    if (value === 0 && !displayValue) {
      setDisplayValue('');
    } else {
      setDisplayValue(value.toLocaleString('th-TH'));
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove all non-numeric characters
    const rawValue = e.target.value.replace(/[^0-9]/g, '');
    let numValue = rawValue ? parseInt(rawValue, 10) : 0;
    
    if (max !== undefined && numValue > max) {
      numValue = max;
    }
    
    onChange(numValue);
    setDisplayValue(numValue === 0 ? '' : numValue.toLocaleString('th-TH'));
  };

  const handleBlur = () => {
    if (value === 0) {
      setDisplayValue('0');
    } else {
      setDisplayValue(value.toLocaleString('th-TH'));
    }
  };

  const handleFocus = () => {
    if (value === 0) setDisplayValue('');
  };

  return (
    <div className="input-group">
      {label && <label className="label">{label}</label>}
      <div className="input-wrapper">
        <input
          type="text"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          readOnly={readOnly}
          className={readOnly ? 'bg-opacity-30' : ''}
          placeholder="0"
          style={readOnly ? { backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)' } : undefined}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>
    </div>
  );
};
