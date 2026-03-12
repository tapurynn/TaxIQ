import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { 
  calculateDeductions, calculateTax, calculateInvestmentSavings 
} from '../lib/taxEngine';
import type { IncomeInputs, DeductionInputs, InvestmentInputs } from '../lib/taxEngine';

interface TaxState {
  step: number;
  income: IncomeInputs;
  deductions: DeductionInputs;
  investments: InvestmentInputs;
}

interface TaxContextType {
  state: TaxState;
  setStep: (step: number) => void;
  updateIncome: (field: keyof IncomeInputs, value: number) => void;
  updateDeductions: <K extends keyof DeductionInputs>(field: K, value: DeductionInputs[K]) => void;
  updateInvestments: (field: keyof InvestmentInputs, value: number) => void;
  resetFast: () => void;
  calculations: {
    totalIncome: number;
    baseDeductions: ReturnType<typeof calculateDeductions>;
    baseTax: ReturnType<typeof calculateTax>;
    investmentSavings: ReturnType<typeof calculateInvestmentSavings>;
  };
}

const defaultIncome: IncomeInputs = {
  salaryPerMonth: 0,
  bonus: 0,
  otherIncome: 0,
};

const defaultDeductions: DeductionInputs = {
  status: 'Single',
  childrenEducating: 0,
  ownParents: 0,
  spouseParents: 0,
  disabledSupported: 0,
  socialSecurity: 0,
  providentFundContrib: 0,
  homeLoanInterest: 0,
  lifeInsurance: 0,
  educationDonation: 0,
  economicStimulus: 0,
  otherDonation: 0,
};

const defaultInvestments: InvestmentInputs = {
  rmf: 0,
  thaiEsg: 0,
  thaiEsgx: 0,
  annuity: 0,
};

const TaxContext = createContext<TaxContextType | undefined>(undefined);

export const TaxProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [step, setStep] = useState(1);
  const [income, setIncome] = useState<IncomeInputs>(defaultIncome);
  const [deductions, setDeductions] = useState<DeductionInputs>(defaultDeductions);
  const [investments, setInvestments] = useState<InvestmentInputs>(defaultInvestments);

  const updateIncome = (field: keyof IncomeInputs, value: number) => {
    setIncome(prev => ({ ...prev, [field]: value }));
  };

  const updateDeductions = <K extends keyof DeductionInputs>(field: K, value: DeductionInputs[K]) => {
    setDeductions(prev => ({ ...prev, [field]: value }));
  };

  const updateInvestments = (field: keyof InvestmentInputs, value: number) => {
    setInvestments(prev => ({ ...prev, [field]: value }));
  };

  const resetFast = () => {
    setStep(1);
    setIncome(defaultIncome);
    setDeductions(defaultDeductions);
    setInvestments(defaultInvestments);
  };

  // Derive all calculation state synchronously on render so the UI always has fresh data
  const baseDeductions = calculateDeductions(income, deductions);
  const baseTax = calculateTax(baseDeductions.finalNetIncome);
  const investmentSavings = calculateInvestmentSavings(baseDeductions.finalNetIncome, baseTax.totalTax, investments);

  const calculations = {
    totalIncome: baseDeductions.totalIncome,
    baseDeductions,
    baseTax,
    investmentSavings
  };

  return (
    <TaxContext.Provider value={{
      state: { step, income, deductions, investments },
      setStep,
      updateIncome,
      updateDeductions,
      updateInvestments,
      resetFast,
      calculations
    }}>
      {children}
    </TaxContext.Provider>
  );
};

export const useTaxContext = () => {
  const context = useContext(TaxContext);
  if (context === undefined) {
    throw new Error('useTaxContext must be used within a TaxProvider');
  }
  return context;
};
