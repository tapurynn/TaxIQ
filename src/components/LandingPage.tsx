import React from 'react';
import { useTranslation } from '../context/I18nContext';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const { t, language, setLanguage } = useTranslation();

  return (
    <div className="min-h-screen text-white flex flex-col font-sans relative overflow-hidden" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Background Gradients */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1,
        background: 'radial-gradient(circle at 50% 0%, #17387a 0%, #030a1c 60%, #000000 100%)'
      }} />

      {/* Navigation Bar */}
      <nav className="flex justify-between items-center px-8 py-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem' }}>
        <div className="flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {/* Logo Placeholder */}
          <div style={{ width: '30px', height: '30px', background: 'linear-gradient(135deg, white 0%, #aaa 100%)', borderRadius: '4px', transform: 'rotate(45deg)' }}></div>
          <span className="text-2xl font-bold tracking-tight" style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.025em' }}>TaxIQ</span>
        </div>



        <div className="flex items-center gap-4" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          
          {/* Language Toggle */}
          <button 
            onClick={() => setLanguage(language === 'en' ? 'th' : 'en')}
            className="flex items-center gap-1 text-sm font-medium hover:text-blue-400 transition"
            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem' }}
          >
            <span>{language === 'en' ? '🇬🇧 EN' : '🇹🇭 TH'}</span>
          </button>


        </div>
      </nav>

      {/* Main Hero Section */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-4 mt-20" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 1rem', marginTop: '5rem' }}>
        


        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-none mb-6 max-w-5xl" style={{ fontSize: 'clamp(3rem, 8vw, 6rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', maxWidth: '64rem', margin: '0 0 1.5rem 0', background: 'white', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {t('landing.title1')}<br/>
          {t('landing.title2')}
        </h1>

        <p className="text-lg md:text-xl text-slate-300 max-w-2xl mb-10" style={{ fontSize: 'clamp(1.125rem, 2vw, 1.25rem)', color: '#cbd5e1', maxWidth: '42rem', marginBottom: '2.5rem' }}>
          {t('landing.description')}
        </p>

        <div className="flex flex-col sm:flex-row gap-4" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button 
            onClick={onStart}
            className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 rounded-md text-lg font-bold transition shadow-lg shadow-blue-500/30 transform hover:-translate-y-1"
            style={{ backgroundColor: '#2563eb', padding: '1rem 2rem', borderRadius: '0.375rem', fontSize: '1.125rem', fontWeight: 700, boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)', transition: 'all 0.2s transform' }}
          >
            {t('landing.startBtn')}
          </button>

        </div>
      </main>
      
      {/* Decorative Bottom Glow */}
      <div style={{
        position: 'absolute', bottom: '-20%', left: '10%', right: '10%', height: '40%', zIndex: -1,
        background: 'radial-gradient(ellipse at 50% 100%, rgba(37, 99, 235, 0.3) 0%, transparent 70%)',
        filter: 'blur(40px)'
      }} />

    </div>
  );
};
