import React, { useState } from 'react';
import { TaxProvider, useTaxContext } from './context/TaxContext';
import { I18nProvider, useTranslation } from './context/I18nContext';
import { StepIndicator } from './components/StepIndicator';
import { Step1Income } from './components/Step1Income';
import { Step2Deductions } from './components/Step2Deductions';
import { Step3Calculation } from './components/Step3Calculation';
import { LandingPage } from './components/LandingPage';

const WizardRouter: React.FC = () => {
  const { state } = useTaxContext();

  return (
    <>
      <StepIndicator />
      <div style={{ position: 'relative', minHeight: '600px' }}>
        {state.step === 1 && <Step1Income />}
        {state.step === 2 && <Step2Deductions />}
        {state.step === 3 && <Step3Calculation />}
      </div>
    </>
  );
};

const Disclaimer: React.FC = () => {
  const { t } = useTranslation();
  
  return (
    <div className="mt-12 text-xs text-text-muted text-center border-t border-surface-border pt-6 pb-8" style={{ marginTop: '3rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid var(--surface-border)', paddingTop: '1.5rem', paddingBottom: '2rem' }}>
      <p>{t('footer.p1')}</p>
      <p className="mt-2" style={{ marginTop: '0.5rem' }}>{t('footer.p2')}</p>
    </div>
  );
};

// Internal wrapper to access Translation hook for the header
const AppContent: React.FC = () => {
  const { language, setLanguage } = useTranslation();
  const [showLanding, setShowLanding] = useState(true);

  if (showLanding) {
    return <LandingPage onStart={() => setShowLanding(false)} />;
  }

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
      
      {/* Top Header inside App for toggling language easily */}
      <div className="flex justify-end mb-4" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button 
          onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
          className="text-sm border border-surface-border bg-surface px-3 py-1 rounded-md hover:text-blue-300 transition text-white"
          style={{ color: 'white' }}
        >
          {language === 'en' ? '🇬🇧 Switch to Thai' : '🇹🇭 Switch to English'}
        </button>
      </div>

      <header className="mb-8 text-center" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <h1>TaxIQ</h1>
        <p className="text-text-secondary" style={{ color: 'var(--text-secondary)' }}>
          {language === 'en' ? 'Thai Personal Income Tax Calculator & Optimizer' : 'เครื่องมือคำนวณและวางแผนลดหย่อนภาษีเงินได้บุคคลธรรมดา'}
        </p>
      </header>

      <main>
        <WizardRouter />
      </main>

      <footer>
        <Disclaimer />
      </footer>
    </div>
  );
};

function App() {
  return (
    <I18nProvider>
      <TaxProvider>
        <AppContent />
      </TaxProvider>
    </I18nProvider>
  );
}

export default App;
