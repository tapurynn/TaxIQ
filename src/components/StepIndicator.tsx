import React from 'react';
import { useTaxContext } from '../context/TaxContext';
import { useTranslation } from '../context/I18nContext';

export const StepIndicator: React.FC = () => {
  const { state } = useTaxContext();
  const { t } = useTranslation();
  const currentStep = state.step;

  const steps = [
    { id: 1, title: t('steps.step1') },
    { id: 2, title: t('steps.step2') },
    { id: 3, title: t('steps.step3') }
  ];

  return (
    <div className="flex justify-between items-center mb-8" style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '2px', background: 'var(--surface-border)', zIndex: 0 }} />
      <div style={{ position: 'absolute', top: '15px', left: '10%', width: currentStep === 1 ? '0%' : currentStep === 2 ? '40%' : '80%', height: '2px', background: 'var(--primary)', zIndex: 0, transition: 'var(--transition)' }} />
      
      {steps.map(step => {
        const isActive = currentStep === step.id;
        const isCompleted = currentStep > step.id;
        
        return (
          <div key={step.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, width: '33%' }}>
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              background: isActive || isCompleted ? 'var(--primary)' : 'var(--surface)',
              border: `2px solid ${isActive || isCompleted ? 'var(--primary)' : 'var(--surface-border)'}`,
              color: isActive || isCompleted ? 'white' : 'var(--text-muted)',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              fontWeight: 600, marginBottom: '8px',
              boxShadow: isActive ? '0 0 12px rgba(99, 102, 241, 0.5)' : 'none',
              transition: 'var(--transition)'
            }}>
              {isCompleted ? '✓' : step.id}
            </div>
            <div style={{ 
              fontSize: '0.75rem', 
              color: isActive ? 'var(--primary)' : (isCompleted ? 'var(--text-primary)' : 'var(--text-muted)'),
              fontWeight: isActive ? 600 : 400,
              textAlign: 'center'
            }}>
              {step.title}
            </div>
          </div>
        );
      })}
    </div>
  );
};
