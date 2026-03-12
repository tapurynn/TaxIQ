import React from 'react';
import { useTaxContext } from '../context/TaxContext';
import { FormattedNumberInput } from './FormattedNumberInput';
import { useTranslation } from '../context/I18nContext';

export const Step1Income: React.FC = () => {
  const { state, updateIncome, setStep, calculations } = useTaxContext();
  const { t } = useTranslation();

  const handleNext = () => {
    if (calculations.totalIncome > 0) {
      setStep(2);
    }
  };

  return (
    <div className="glass-panel p-6 animate-fade-in">
      <h2 className="mb-6">{t('income.title')}</h2>

      <div className="mb-6">
        <FormattedNumberInput
          label={t('income.salary')}
          value={state.income.salaryPerMonth}
          onChange={(v) => updateIncome('salaryPerMonth', v)}
          suffix={t('income.bahtMonth')}
        />
        
        <FormattedNumberInput
          label={t('income.bonus')}
          value={state.income.bonus}
          onChange={(v) => updateIncome('bonus', v)}
          suffix={t('income.baht')}
        />

        <FormattedNumberInput
          label={t('income.other')}
          value={state.income.otherIncome}
          onChange={(v) => updateIncome('otherIncome', v)}
          suffix={t('income.bahtYear')}
        />
      </div>

      <div className="p-4 rounded border border-indigo-500/30 bg-indigo-500/10 mb-8" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: 'var(--radius-md)' }}>
        <p className="text-muted mb-1 text-sm font-medium">{t('income.total')}</p>
        <div className="text-2xl font-bold text-primary">
          {calculations.totalIncome.toLocaleString('th-TH')} <span className="text-base text-text-primary ml-1">{t('income.baht')}</span>
        </div>
      </div>

      <div className="flex justify-end border-t border-surface-border pt-6 mt-4">
        <button 
          className="btn-primary" 
          onClick={handleNext}
          disabled={calculations.totalIncome === 0}
        >
          {t('income.next')}
        </button>
      </div>
      
      {calculations.totalIncome === 0 && (
        <p className="text-error text-sm text-right mt-2">
          {t('income.errorMsg')}
        </p>
      )}
    </div>
  );
};
