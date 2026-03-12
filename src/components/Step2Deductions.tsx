import React, { useState } from 'react';
import { useTaxContext } from '../context/TaxContext';
import { useTranslation } from '../context/I18nContext';
import { FormattedNumberInput } from './FormattedNumberInput';
import { CONSTANTS } from '../lib/taxEngine';
import type { AppStatus } from '../lib/taxEngine';

export const Step2Deductions: React.FC = () => {
  const { state, updateDeductions, setStep, calculations } = useTaxContext();
  const { t } = useTranslation();
  const [pvdPercent, setPvdPercent] = useState<number>(0);

  const d = state.deductions;
  const calcs = calculations.baseDeductions;

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateDeductions('status', e.target.value as AppStatus);
    if (e.target.value !== 'Spouse_No_Income') {
      updateDeductions('spouseParents', 0);
    }
  };

  const handlePvdPercent = (value: number) => {
    const safePercent = Math.min(value, 15);
    setPvdPercent(safePercent);
    const amount = calcs.totalIncome * (safePercent / 100);
    updateDeductions('providentFundContrib', amount);
  };

  const childExemptionTotal = d.childrenEducating * (CONSTANTS.CHILD_BASE + CONSTANTS.CHILD_EDU_SUPPLEMENT);
  const ownParentExemptionTotal = d.ownParents * CONSTANTS.PARENT_EXEMPTION;
  const spouseParentExemptionTotal = d.spouseParents * CONSTANTS.PARENT_EXEMPTION;

  return (
    <div className="glass-panel p-6 animate-fade-in">
      <h2 className="mb-6">{t('deductions.title')}</h2>

      {/* Auto-Applied */}
      <div className="mb-8 p-4 bg-surface rounded">
        <h3 className="text-lg mb-4 text-primary">{t('deductions.autoApplied')}</h3>
        <FormattedNumberInput
          label={t('deductions.empExpense')}
          value={Math.min(calcs.totalIncome * 0.5, 100000)}
          onChange={() => {}}
          readOnly
          suffix={t('income.baht')}
        />
        <FormattedNumberInput
          label={t('deductions.personalExemption')}
          value={CONSTANTS.PERSONAL_EXEMPTION}
          onChange={() => {}}
          readOnly
          suffix={t('income.baht')}
        />
      </div>

      {/* Family & Dependents */}
      <div className="mb-8 p-4 bg-surface rounded">
        <h3 className="text-lg mb-4 text-primary">{t('deductions.family')}</h3>
        
        <div className="input-group">
          <label className="label">{t('deductions.marital')}</label>
          <select 
            value={d.status} 
            onChange={handleStatusChange}
            className="w-full bg-slate-800 border border-slate-600 text-white p-3 rounded-md"
            style={{ width: '100%', padding: '0.75rem 1rem', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--surface-border)', color: 'white', borderRadius: 'var(--radius-md)' }}
          >
            <option value="Single">{t('deductions.statusSingle')}</option>
            <option value="Divorced">{t('deductions.statusDivorced')}</option>
            <option value="Spouse_Income">{t('deductions.statusSpouseIncome')}</option>
            <option value="Spouse_No_Income">{t('deductions.statusSpouseNoIncome')}</option>
          </select>
        </div>

        {d.status === 'Spouse_No_Income' && (
          <FormattedNumberInput
            label={t('deductions.spouseExemption')}
            value={CONSTANTS.SPOUSE_EXEMPTION}
            onChange={() => {}}
            readOnly
            suffix={t('income.baht')}
          />
        )}

        <FormattedNumberInput
          label={t('deductions.children')}
          value={d.childrenEducating}
          onChange={(v) => updateDeductions('childrenEducating', v)}
          suffix={t('deductions.personsTotal').replace('{0}', childExemptionTotal.toLocaleString('th-TH'))}
        />

        <FormattedNumberInput
          label={t('deductions.ownParents')}
          value={d.ownParents}
          onChange={(v) => updateDeductions('ownParents', Math.min(v, 2))}
          max={2}
          suffix={t('deductions.personsTotal').replace('{0}', ownParentExemptionTotal.toLocaleString('th-TH'))}
        />

        {d.status === 'Spouse_No_Income' && (
          <FormattedNumberInput
            label={t('deductions.spouseParents')}
            value={d.spouseParents}
            onChange={(v) => updateDeductions('spouseParents', Math.min(v, 2))}
            max={2}
            suffix={t('deductions.personsTotal').replace('{0}', spouseParentExemptionTotal.toLocaleString('th-TH'))}
          />
        )}
      </div>

      {/* Insurance & Investments */}
      <div className="mb-8 p-4 bg-surface rounded">
        <h3 className="text-lg mb-4 text-primary">{t('deductions.insurance')}</h3>
        
        <FormattedNumberInput
          label={t('deductions.disabledSupport')}
          value={d.disabledSupported}
          onChange={(v) => updateDeductions('disabledSupported', v)}
          suffix={t('deductions.persons')}
        />

        <FormattedNumberInput
          label={t('deductions.ssf')}
          value={d.socialSecurity}
          onChange={(v) => updateDeductions('socialSecurity', Math.min(v, 9000))}
          max={9000}
          suffix={t('income.bahtYear')}
        />

        <div className="mb-4">
          <label className="label">{t('deductions.pvd')}</label>
          <div className="flex gap-4 items-center">
            <div style={{ flex: 1 }}>
              <FormattedNumberInput
                value={pvdPercent}
                onChange={handlePvdPercent}
                max={15}
                suffix="%"
              />
            </div>
            <div style={{ flex: 1 }}>
              <FormattedNumberInput
                value={d.providentFundContrib}
                onChange={() => {}}
                readOnly
                suffix={t('income.baht')}
              />
            </div>
          </div>
          {pvdPercent > 15 && <p className="text-error text-xs mt-1">{t('deductions.pvdWarning')}</p>}
        </div>

        <FormattedNumberInput
          label={t('deductions.homeLoan')}
          value={d.homeLoanInterest}
          onChange={(v) => updateDeductions('homeLoanInterest', Math.min(v, 100000))}
          suffix={t('income.baht')}
        />

        <FormattedNumberInput
          label={t('deductions.lifeInsurance')}
          value={d.lifeInsurance}
          onChange={(v) => updateDeductions('lifeInsurance', Math.min(v, 100000))}
          suffix={t('income.baht')}
        />

        <div className="p-4 mt-4 bg-indigo-500/10 border border-indigo-500/30 rounded" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
          <p className="text-muted text-sm font-medium mb-1">{t('deductions.incomeAfter')}</p>
          <div className="text-xl font-bold text-primary">
            {calcs.incomeAfterExpenses.toLocaleString('th-TH')} <span className="text-base text-text-primary ml-1">{t('income.baht')}</span>
          </div>
        </div>
      </div>

      {/* Donations */}
      <div className="mb-8 p-4 bg-surface rounded">
        <h3 className="text-lg mb-4 text-primary">{t('deductions.donations')}</h3>

        <div className="mb-4">
          <FormattedNumberInput
            label={t('deductions.eduDonation')}
            value={d.educationDonation}
            onChange={(v) => updateDeductions('educationDonation', v)}
            suffix={t('income.baht')}
          />
          <p className="text-xs text-muted">
            {t('deductions.bahtDeductible')} {Math.min(d.educationDonation * 2, calcs.incomeAfterExpenses * 0.1).toLocaleString('th-TH')}
          </p>
        </div>

        <FormattedNumberInput
          label={t('deductions.stimulus')}
          value={d.economicStimulus}
          onChange={(v) => updateDeductions('economicStimulus', v)}
          suffix={t('income.baht')}
        />

        <FormattedNumberInput
          label={t('deductions.otherDonation')}
          value={d.otherDonation}
          onChange={(v) => updateDeductions('otherDonation', v)}
          suffix={t('income.baht')}
        />

      </div>

      <div className="p-6 mb-8 bg-gradient-to-r from-blue-900/40 to-indigo-900/40 rounded-lg border border-primary" style={{ background: 'linear-gradient(to right, rgba(30, 58, 138, 0.4), rgba(49, 46, 129, 0.4))', border: '1px solid var(--primary)', borderRadius: 'var(--radius-lg)' }}>
        <p className="text-text-secondary font-medium mb-2">{t('deductions.netTaxable')}</p>
        <div className="text-3xl font-bold text-white">
          {calcs.finalNetIncome.toLocaleString('th-TH')} <span className="text-lg font-normal ml-1">{t('income.baht')}</span>
        </div>
      </div>

      <div className="flex justify-between border-t border-surface-border pt-6">
        <button className="btn-secondary" onClick={() => setStep(1)}>
          <span style={{ marginRight: '8px' }}>←</span> {t('deductions.back').replace('← ', '')}
        </button>
        <button className="btn-primary" onClick={() => setStep(3)}>
          {t('deductions.compute')}
        </button>
      </div>
    </div>
  );
};
