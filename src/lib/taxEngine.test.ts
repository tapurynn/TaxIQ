import { describe, it, expect } from 'vitest';
import { calculateTax, calculateTotalIncome, calculateDeductions, validateCombinedInvestmentLimit } from './taxEngine';

describe('Tax Engine Engine', () => {

  it('calculates total income correctly', () => {
    const income = calculateTotalIncome({ salaryPerMonth: 100000, bonus: 50000, otherIncome: 10000 });
    expect(income).toBe(1260000);
  });

  describe('Tax Bracket Calculations', () => {
    it('returns 0 tax for net income <= 150000', () => {
      const result = calculateTax(150000);
      expect(result.totalTax).toBe(0);
      expect(result.bracketDetails[0].taxAmount).toBe(0);
    });

    it('calculates first tax bracket correctly (150,001 - 300,000)', () => {
      const result = calculateTax(200000);
      expect(result.totalTax).toBe(2500); // 50000 * 0.05
    });

    it('calculates across multiple brackets correctly (net income 600,000)', () => {
      const result = calculateTax(600000);
      // 0-150k = 0
      // 150k-300k = 7500
      // 300k-500k = 20000
      // 500k-600k = 15000
      // Total = 42500
      expect(result.totalTax).toBe(42500);
    });
    
    it('calculates high income brackets correctly (> 5,000,000)', () => {
      const result = calculateTax(6000000);
      // Max for brackets up to 5M is:
      // 0 + 7500 + 20000 + 37500 + 50000 + 250000 + 900000 = 1,265,000
      // Plus 1,000,000 * 0.35 = 350,000
      // Expected = 1,615,000
      expect(result.totalTax).toBe(1615000);
    });
  });

  describe('Deduction Calculations', () => {
    it('applies basic deductions correctly (single, no dependents)', () => {
      const result = calculateDeductions(
        { salaryPerMonth: 50000, bonus: 0, otherIncome: 0 }, // 600k total
        {
          status: 'Single',
          childrenEducating: 0, ownParents: 0, spouseParents: 0, disabledSupported: 0,
          socialSecurity: 9000, providentFundContrib: 0, homeLoanInterest: 0, lifeInsurance: 0,
          educationDonation: 0, economicStimulus: 0, otherDonation: 0
        }
      );
      // Total 600k
      // Emp expense: min(600k * 0.5, 100k) = 100k
      // Personal exemp: 60k
      // SSF: 9k
      // Result = 600k - 100k - 60k - 9k = 431,000
      expect(result.finalNetIncome).toBe(431000);
    });

    it('applies complex dependents and donation deductions caps', () => {
      const result = calculateDeductions(
        { salaryPerMonth: 100000, bonus: 0, otherIncome: 0 }, // 1.2M total
        {
          status: 'Spouse_No_Income', // 60k spouse exemp
          childrenEducating: 2, // 2 * (30k+30k) = 120k
          ownParents: 2, // 60k
          spouseParents: 2, // 60k
          disabledSupported: 0,
          socialSecurity: 9000,
          providentFundContrib: 0, 
          homeLoanInterest: 150000, // Caps at 100k
          lifeInsurance: 150000, // Caps at 100k
          educationDonation: 50000, // Base is 500k -> 10% cap is 50k. 50k*2 = 100k, capped at 50k.
          economicStimulus: 0, 
          otherDonation: 0
        }
      );
      // 1.2M
      // - 100k (emp expense)
      // - 60k (personal)
      // - 60k (spouse)
      // - 120k (children)
      // - 60k (own parents)
      // - 60k (spouse parents)
      // - 9k (SSF)
      // - 100k (home loan)
      // - 100k (life ins)
      // Income before donations = 531,000
      
      expect(result.incomeAfterExpenses).toBe(531000);
      
      // Edu donation cap = 10% of 531k = 53,100. Entered 50k (x2 = 100k), capped at 53,100
      // Income after edu donation = 531,000 - 53,100 = 477,900
      
      expect(result.incomeAfterEducation).toBe(477900);
      expect(result.finalNetIncome).toBe(477900);
    });
  });

  describe('Investment Limit Validations', () => {
    it('validates combined investment limit <= 500000', () => {
      expect(validateCombinedInvestmentLimit(100000, 100000, 100000, 100000)).toBe(true);
      expect(validateCombinedInvestmentLimit(200000, 200000, 200000, 0)).toBe(false); // 600k
      expect(validateCombinedInvestmentLimit(500000, 0, 0, 0)).toBe(true);
      expect(validateCombinedInvestmentLimit(0, 0, 0, 500001)).toBe(false);
    });
  });
});
