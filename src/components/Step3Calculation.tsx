import React, { useState, useRef } from 'react';
import { useTaxContext } from '../context/TaxContext';
import { useTranslation } from '../context/I18nContext';
import { FormattedNumberInput } from './FormattedNumberInput';
import { calculateInvestmentLimits, validateCombinedInvestmentLimit } from '../lib/taxEngine';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const Step3Calculation: React.FC = () => {
  const { state, updateInvestments, setStep, calculations, resetFast } = useTaxContext();
  const { t } = useTranslation();
  const [showTable, setShowTable] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const { totalIncome, baseDeductions, baseTax, investmentSavings } = calculations;
  const limits = calculateInvestmentLimits(totalIncome);

  const isCombinedLimitValid = validateCombinedInvestmentLimit(
    state.investments.rmf,
    state.investments.thaiEsgx,
    state.investments.annuity,
    state.deductions.providentFundContrib
  );

  const handleReset = () => {
    if (window.confirm(t('invest.resetConfirm'))) {
      resetFast();
    }
  };

  const handleExportPDF = async () => {
    if (!exportRef.current) return;
    setIsExporting(true);
    
    try {
      // Small artificially delay to ensure any UI states settle before capture
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        backgroundColor: '#0f172a', // match dark theme
        logging: false,
        useCORS: true
      });
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      pdf.addImage(imgData, 'JPEG', 0, 10, imgWidth, Math.min(imgHeight, pageHeight - 20));
      pdf.save(`TaxIQ_Report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Failed to export PDF:', error);
      alert('Failed to generate PDF report.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="animate-fade-in" ref={exportRef}>
      <h2 className="mb-6">{t('tax.title')}</h2>

      <div className="grid md:grid-cols-2 gap-6" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: '1.5rem', alignItems: 'start' }}>
        
        {/* PANEL A: Base Tax */}
        <div className="glass-panel p-6">
          <h3 className="text-xl mb-4 text-primary border-b border-surface-border pb-2">{t('tax.baseTax')}</h3>
          
          <div className="flex justify-between mb-2">
            <span className="text-text-secondary">{t('tax.grossIncome')}</span>
            <span>{totalIncome.toLocaleString('th-TH')}</span>
          </div>
          
          <div className="flex justify-between mb-2">
            <span className="text-text-secondary">{t('tax.totalDeductions')}</span>
            <span>{baseDeductions.totalDeductionsAndExemptions.toLocaleString('th-TH')}</span>
          </div>

          <div className="flex justify-between mb-4 pt-2 border-t border-surface-border">
            <span className="font-medium">{t('tax.netTaxable')}</span>
            <span className="font-bold">{baseDeductions.finalNetIncome.toLocaleString('th-TH')}</span>
          </div>

          <div className="p-4 bg-error/10 border border-error/30 rounded mb-4" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <p className="text-sm font-medium mb-1 text-error">{t('tax.baseTaxPay')}</p>
            <div className="text-3xl font-bold text-error">
              {baseTax.totalTax.toLocaleString('th-TH')} <span className="text-base font-normal">{t('income.baht')}</span>
            </div>
          </div>

          {!isExporting && (
            <button 
              className="w-full text-center text-sm py-2 hover:bg-surface rounded transition text-white"
              style={{ color: 'white' }}
              onClick={() => setShowTable(!showTable)}
            >
              {showTable ? t('tax.hideBracket') : t('tax.showBracket')}
            </button>
          )}

          {(showTable || isExporting) && (
            <div className="mt-4 overflow-x-auto rounded border border-surface-border text-xs">
              <table style={{ minWidth: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>{t('tax.range')}</th>
                    <th style={{ padding: '8px' }}>{t('tax.rate')}</th>
                    <th style={{ padding: '8px' }}>{t('tax.tax')}</th>
                  </tr>
                </thead>
                <tbody>
                  {baseTax.bracketDetails.map((b, i) => (
                    <tr key={i} style={{ borderTop: '1px solid var(--surface-border)', background: b.taxAmount > 0 ? 'rgba(99, 102, 241, 0.1)' : 'transparent' }}>
                      <td style={{ padding: '8px', textAlign: 'left' }}>
                        {b.min.toLocaleString('th-TH')} - {b.max === Infinity ? t('tax.up') : b.max.toLocaleString('th-TH')}
                      </td>
                      <td style={{ padding: '8px' }}>{(b.rate * 100)}%</td>
                      <td style={{ padding: '8px', fontWeight: b.taxAmount > 0 ? 'bold' : 'normal', color: b.taxAmount > 0 ? 'var(--primary)' : 'inherit' }}>
                        {b.taxAmount.toLocaleString('th-TH')}
                      </td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '2px solid var(--surface-border)', background: 'rgba(255,255,255,0.05)', fontWeight: 'bold' }}>
                    <td colSpan={2} style={{ padding: '8px', textAlign: 'left' }}>{t('tax.totalTax')}</td>
                    <td style={{ padding: '8px', color: 'var(--error)' }}>{baseTax.totalTax.toLocaleString('th-TH')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* PANEL B: Investment Optimizer */}
        <div className="glass-panel p-6" style={{ border: '1px solid var(--success)' }}>
          <h3 className="text-xl mb-4 text-success border-b border-surface-border pb-2 flex items-center justify-between">
            <span>{t('invest.title')}</span>
            <span className="text-xs bg-success text-white px-2 py-1 rounded">{t('invest.badge')}</span>
          </h3>
          
          {!isCombinedLimitValid && (
            <div className="mb-4 p-3 bg-error/20 border border-error text-sm text-white rounded" style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--error)' }}>
              <strong>{t('invest.warning').split(':')[0]}:</strong> {t('invest.warning').split(':')[1]}
              <br/>
              <span className="text-xs opacity-80">({t('invest.currentPvd')}{state.deductions.providentFundContrib.toLocaleString('th-TH')} {t('income.baht')})</span>
            </div>
          )}

          <div className="mb-4">
            <FormattedNumberInput
              label={t('invest.rmf').replace('{0}', limits.rmfMax.toLocaleString('th-TH'))}
              value={state.investments.rmf}
              onChange={(v) => updateInvestments('rmf', Math.min(v, limits.rmfMax))}
              suffix={t('income.baht')}
            />
            <FormattedNumberInput
              label={t('invest.thaiEsg').replace('{0}', limits.thaiEsgMax.toLocaleString('th-TH'))}
              value={state.investments.thaiEsg}
              onChange={(v) => updateInvestments('thaiEsg', Math.min(v, limits.thaiEsgMax))}
              suffix={t('income.baht')}
            />
            <p className="text-xs text-muted mb-4 -mt-2">{t('invest.thaiEsgNote')}</p>
            
            <FormattedNumberInput
              label={t('invest.thaiEsgx').replace('{0}', limits.thaiEsgxMax.toLocaleString('th-TH'))}
              value={state.investments.thaiEsgx}
              onChange={(v) => updateInvestments('thaiEsgx', Math.min(v, limits.thaiEsgxMax))}
              suffix={t('income.baht')}
            />
            <FormattedNumberInput
              label={t('invest.annuity').replace('{0}', limits.annuityMax.toLocaleString('th-TH'))}
              value={state.investments.annuity}
              onChange={(v) => updateInvestments('annuity', Math.min(v, limits.annuityMax))}
              suffix={t('income.baht')}
            />
          </div>

          <div className="bg-success/10 border border-success/30 rounded p-5 mb-4" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <p className="text-sm font-medium mb-1 text-success">{t('invest.totalSaved')}</p>
            <div className="text-4xl font-bold text-success mb-2 drop-shadow-md">
              {investmentSavings.taxSaved.toLocaleString('th-TH')} <span className="text-lg font-normal">{t('income.baht')}</span>
            </div>
            
            <div className="flex justify-between text-sm border-t border-success/20 pt-2 mt-2" style={{ borderTop: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <span>{t('invest.finalTax')}</span>
              <span className="font-bold">{investmentSavings.finalTax.toLocaleString('th-TH')} {t('income.baht')}</span>
            </div>
            <div className="flex justify-between text-sm text-text-secondary">
              <span>{t('invest.finalIncome')}</span>
              <span>{investmentSavings.newNetIncome.toLocaleString('th-TH')} {t('income.baht')}</span>
            </div>
          </div>

          {!isExporting && (
            <a href="#" className="block w-full text-center py-3 bg-white text-success font-semibold rounded-md shadow-lg hover:shadow-xl transition transform hover:-translate-y-1">
              {t('invest.seeFunds')}
            </a>
          )}
        </div>
      </div>

      {!isExporting && (
        <div data-html2canvas-ignore="true" className="flex justify-between border-t border-surface-border pt-6 mt-8 flex-wrap gap-4">
          <button className="btn-secondary" onClick={() => setStep(2)}>
            <span style={{ marginRight: '8px' }}>←</span> {t('invest.back').replace('← ', '')}
          </button>
          
          <div className="flex gap-4">
            <button 
              className="transition px-4 py-2 border border-surface-border rounded-md text-white hover:bg-white/10" 
              style={{ color: 'white' }}
              onClick={handleReset}
            >
              {t('invest.reset')}
            </button>
            <button 
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-md font-medium transition shadow-lg shadow-purple-500/30"
              style={{ backgroundColor: '#9333ea', color: 'white', boxShadow: '0 4px 6px -1px rgba(147, 51, 234, 0.3)' }}
              onClick={handleExportPDF}
              disabled={isExporting}
            >
              {isExporting ? 'Generating...' : `📋 ${t('invest.exportPdf')}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
