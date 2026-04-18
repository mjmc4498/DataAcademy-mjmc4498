import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Download, Award, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { modules } from '../data/modules';

export default function Certificate({ userId, userName }: { userId: string, userName: string }) {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function checkEligibility() {
      try {
        const user = await api.getUser(userId);
        const passedModules = user.progress?.filter((p: any) => p.passed).map((p: any) => p.module_id) || [];
        const allPassed = modules.every(m => passedModules.includes(m.id));
        setEligible(allPassed);
      } catch (e: any) {
        console.error(e);
        if (e.message === 'User not found') {
          localStorage.removeItem('dm_userId');
          localStorage.removeItem('dm_userName');
          window.location.href = '/';
        }
      } finally {
        setLoading(false);
      }
    }
    checkEligibility();
  }, [userId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Verificando...</div>;

  if (!eligible) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-[15px] p-8 rounded-[32px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] max-w-md w-full text-center border border-white/30">
          <div className="w-16 h-16 bg-white/5 text-accent rounded-full flex items-center justify-center mx-auto mb-4 border border-accent/20">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl font-bold mb-2 text-white">Aún no eres elegible</h2>
          <p className="text-white/70 font-light mb-6">
            Debes completar y aprobar con un mínimo de 70% todos los módulos de la academia para poder descargar tu certificado corporativo.
          </p>
          <button onClick={() => navigate('/dashboard')} className="w-full py-[14px] bg-white text-[#0f2027] rounded-xl font-bold hover:bg-gray-100 transition-colors">
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="bg-white/10 backdrop-blur-[15px] border border-white/20 rounded-2xl mx-4 sm:mx-6 lg:mx-8 mt-4 sticky top-4 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center text-white/70 hover:text-white transition-colors">
            <ArrowLeft size={20} className="mr-2" /> Volver
          </Link>
          <div className="font-bold text-white">Centro de Certificación</div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-[15px] p-8 md:p-12 rounded-[32px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border border-white/30 text-center relative overflow-hidden"
        >
          {/* Confetti / background decorations could go here */}
          <div className="absolute -top-10 -left-10 text-white/10 opacity-50 mix-blend-overlay">
            <Award size={200} />
          </div>
          
          <div className="relative z-10">
            <div className="w-20 h-20 bg-primary/20 border border-primary/30 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Award size={40} className="text-primary" />
            </div>
            
            <h1 className="text-3xl md:text-5xl font-light text-white mb-4">
              ¡Misión Cumplida!
            </h1>
            <p className="text-lg text-white/70 font-light max-w-2xl mx-auto mb-10">
              Has demostrado dominio sobre los fundamentos técnicos, organizativos y estratégicos del Data Management moderno. Eres oficialmente elegible para recibir tu certificado de culminación.
            </p>

            {/* Visual Certificate Mockup */}
            <div className="max-w-2xl mx-auto aspect-[1.414/1] bg-white/5 backdrop-blur-md border-8 border-double border-white/20 p-8 flex flex-col items-center justify-center mb-10 shadow-inner rounded-md transform rotate-1 hover:rotate-0 transition-transform">
              <h2 className="text-xl md:text-3xl font-serif text-primary mb-2 uppercase tracking-widest text-center">Certificado de Excelencia</h2>
              <div className="w-16 h-1 bg-primary mb-6"></div>
              <p className="text-white/60 text-sm md:text-base mb-4 font-light">Otorgado a</p>
              <h3 className="text-2xl md:text-4xl font-serif font-bold text-white mb-6 italic">{userName}</h3>
              <p className="text-center text-white/70 font-light text-xs md:text-sm px-4">
                En reconocimiento por haber completado satisfactoriamente los 15 módulos de formación en Gobierno Ejecutivo, Arquitectura Cloud y Data Management estructurado corporativo.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href={api.getCertificateUrl(userId)}
                download
                className="inline-flex items-center justify-center px-8 py-[14px] bg-white text-[#0f2027] hover:bg-gray-100 font-bold rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:shadow-[0_0_25px_rgba(255,255,255,0.5)] transition-all text-lg"
              >
                <Download className="mr-2" size={24} /> Descargar PDF Oficial
              </a>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
