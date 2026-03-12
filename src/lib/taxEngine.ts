export type AppStatus = 'Single' | 'Divorced' | 'Spouse_Income' | 'Spouse_No_Income';

export interface IncomeInputs {
  salaryPerMonth: number;
  bonus: number;
  otherIncome: number;
}

export interface DeductionInputs {
  status: AppStatus;
  childrenEducating: number; // Children studying
  ownParents: number; // Max 2
  spouseParents: number; // Max 2, only if status is Spouse_No_Income
  disabledSupported: number; // Disabled persons supported
  socialSecurity: number;
  providentFundContrib: number; // In Baht, computed from percentage in UI
  homeLoanInterest: number;
  lifeInsurance: number;
  educationDonation: number;
  economicStimulus: number;
  otherDonation: number;
}

export interface InvestmentInputs {
  rmf: number;
  thaiEsg: number;
  thaiEsgx: number;
  annuity: number;
}

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
  maxTax: number;
}

export const TAX_BRACKETS: TaxBracket[] = [
  { min: 0, max: 150000, rate: 0, maxTax: 0 },
  { min: 150000, max: 300000, rate: 0.05, maxTax: 7500 },
  { min: 300000, max: 500000, rate: 0.10, maxTax: 20000 },
  { min: 500000, max: 750000, rate: 0.15, maxTax: 37500 },
  { min: 750000, max: 1000000, rate: 0.20, maxTax: 50000 },
  { min: 1000000, max: 2000000, rate: 0.25, maxTax: 250000 },
  { min: 2000000, max: 5000000, rate: 0.30, maxTax: 900000 },
  { min: 5000000, max: Infinity, rate: 0.35, maxTax: Infinity }
];

export const CONSTANTS = {
  EMPLOYMENT_EXPENSE_RATE: 0.5,
  EMPLOYMENT_EXPENSE_CAP: 100000,
  PERSONAL_EXEMPTION: 60000,
  SPOUSE_EXEMPTION: 60000,
  CHILD_BASE: 30000,
  CHILD_EDU_SUPPLEMENT: 30000,
  PARENT_EXEMPTION: 30000,
  DISABLED_SUPPORT: 60000,
  HOME_LOAN_CAP: 100000,
  LIFE_INSURANCE_CAP: 100000,
  MAX_INVESTMENT_COMBINED: 500000,
  RMF_RATE_CAP: 0.3,
  THAI_ESG_RATE_CAP: 0.3,
  THAI_ESG_CAP: 300000,
  THAI_ESGX_RATE_CAP: 0.3,
  THAI_ESGX_CAP: 600000, // Note: subject to MAX_INVESTMENT_COMBINED
  ANNUITY_RATE_CAP: 0.15,
  ANNUITY_CAP: 200000 // Note: subject to MAX_INVESTMENT_COMBINED
};

/**
 * Calculates total income from inputs.
 */
export const calculateTotalIncome = (inputs: IncomeInputs): number => {
  return (inputs.salaryPerMonth * 12) + inputs.bonus + inputs.otherIncome;
};

/**
 * Calculates net taxable income and intermediate steps.
 */
export const calculateDeductions = (incomeInputs: IncomeInputs, deductions: DeductionInputs) => {
  const totalIncome = calculateTotalIncome(incomeInputs);
  const employmentIncome = (incomeInputs.salaryPerMonth * 12) + incomeInputs.bonus;

  let currentIncome = totalIncome;

  // 1. Employment Expense
  const employmentExpense = Math.min(employmentIncome * CONSTANTS.EMPLOYMENT_EXPENSE_RATE, CONSTANTS.EMPLOYMENT_EXPENSE_CAP);
  currentIncome -= employmentExpense;

  // 2. Personal Exemption
  currentIncome -= CONSTANTS.PERSONAL_EXEMPTION;

  // 3. Spouse Exemption
  const spouseExemption = deductions.status === 'Spouse_No_Income' ? CONSTANTS.SPOUSE_EXEMPTION : 0;
  currentIncome -= spouseExemption;

  // 4. Children Exemption
  const childExemption = deductions.childrenEducating * (CONSTANTS.CHILD_BASE + CONSTANTS.CHILD_EDU_SUPPLEMENT);
  currentIncome -= childExemption;

  // 5. Parent Exemption
  let parentCount = deductions.ownParents;
  if (deductions.status === 'Spouse_No_Income') {
    parentCount += deductions.spouseParents;
  }
  const parentExemption = parentCount * CONSTANTS.PARENT_EXEMPTION;
  currentIncome -= parentExemption;

  // 6. Disabled support
  const disabledExemption = deductions.disabledSupported * CONSTANTS.DISABLED_SUPPORT;
  currentIncome -= disabledExemption;

  // 7. SSF
  currentIncome -= deductions.socialSecurity;

  // 8. Provident Fund
  currentIncome -= deductions.providentFundContrib;

  // 9. Home Loan Interest
  const homeLoan = Math.min(deductions.homeLoanInterest, CONSTANTS.HOME_LOAN_CAP);
  currentIncome -= homeLoan;

  // 10. Life Insurance
  const lifeInsurance = Math.min(deductions.lifeInsurance, CONSTANTS.LIFE_INSURANCE_CAP);
  currentIncome -= lifeInsurance;

  // Ensure currentIncome doesn't go below 0 for standard expenses
  const incomeAfterExpenses = Math.max(0, currentIncome);

  // 11. Education Donation (2x up to limit)
  // According to Thai tax law, education donation (2x) is capped at 10% of income after standard deductions.
  const rawEducationDonation = deductions.educationDonation * 2;
  const educationCap = incomeAfterExpenses * 0.1;
  const educationDeduction = Math.min(rawEducationDonation, educationCap);
  const incomeAfterEducation = Math.max(0, incomeAfterExpenses - educationDeduction);

  // 12. Economic Stimulus
  const incomeAfterStimulus = Math.max(0, incomeAfterEducation - deductions.economicStimulus);

  // 13. Other Donation (1x up to 10% of income after stimulus)
  const otherDonationCap = incomeAfterStimulus * 0.1;
  const otherDeduction = Math.min(deductions.otherDonation, otherDonationCap);
  const finalNetIncome = Math.max(0, incomeAfterStimulus - otherDeduction);

  const totalDeductionsAndExemptions = totalIncome - finalNetIncome;

  return {
    totalIncome,
    incomeAfterExpenses,
    incomeAfterEducation,
    incomeAfterStimulus,
    finalNetIncome,
    totalDeductionsAndExemptions
  };
};

export interface BracketResult {
  min: number;
  max: number;
  rate: number;
  taxAmount: number;
}

/**
 * Calculates tax owed using progressive tax brackets.
 */
export const calculateTax = (netIncome: number) => {
  let remainingIncome = netIncome;
  let totalTax = 0;
  const bracketDetails: BracketResult[] = [];

  for (const bracket of TAX_BRACKETS) {
    if (remainingIncome <= 0) {
      bracketDetails.push({ ...bracket, taxAmount: 0 });
      continue;
    }

    // Use infinity fallback to a huge number just for calculation size if needed, but we check max
    const bandSize = bracket.max === Infinity ? Infinity : bracket.max - bracket.min;
    const taxableInBracket = Math.min(remainingIncome, bandSize);

    const taxForBracket = taxableInBracket * bracket.rate;
    totalTax += taxForBracket;
    remainingIncome -= taxableInBracket;

    bracketDetails.push({
      ...bracket,
      taxAmount: taxForBracket
    });
  }

  return { totalTax, bracketDetails };
};

export interface InvestmentLimits {
  rmfMax: number;
  thaiEsgMax: number;
  thaiEsgxMax: number;
  annuityMax: number;
  combinedLimit: number;
}

/**
 * Calculates investment limits based on total income.
 */
export const calculateInvestmentLimits = (totalIncome: number): InvestmentLimits => {
  return {
    rmfMax: Math.min(totalIncome * CONSTANTS.RMF_RATE_CAP, 500000), // RMF absolute cap is 500k
    thaiEsgMax: Math.min(totalIncome * CONSTANTS.THAI_ESG_RATE_CAP, CONSTANTS.THAI_ESG_CAP),
    thaiEsgxMax: Math.min(totalIncome * CONSTANTS.THAI_ESGX_RATE_CAP, CONSTANTS.THAI_ESGX_CAP),
    annuityMax: Math.min(totalIncome * CONSTANTS.ANNUITY_RATE_CAP, CONSTANTS.ANNUITY_CAP),
    combinedLimit: CONSTANTS.MAX_INVESTMENT_COMBINED
  };
};

/**
 * Validates combining RMF, Thai ESGX, Annuity, and Provident fund limits.
 */
export const validateCombinedInvestmentLimit = (
  rmf: number, thaiEsgx: number, annuity: number, providentFund: number
): boolean => {
  return (rmf + thaiEsgx + annuity + providentFund) <= CONSTANTS.MAX_INVESTMENT_COMBINED;
};

/**
 * Calculates tax savings when using investments.
 */
export const calculateInvestmentSavings = (
  netTaxableIncome: number,
  baseTax: number,
  investments: InvestmentInputs
) => {
  // Deduct valid investment amounts
  const totalInvestmentDeductions = investments.rmf + investments.thaiEsg + investments.thaiEsgx + investments.annuity;
  
  // New net income after investments
  const newNetIncome = Math.max(0, netTaxableIncome - totalInvestmentDeductions);
  
  const { totalTax: finalTax, bracketDetails } = calculateTax(newNetIncome);
  const taxSaved = Math.max(0, baseTax - finalTax);

  return { newNetIncome, finalTax, taxSaved, bracketDetails };
};
