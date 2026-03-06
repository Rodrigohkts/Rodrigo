import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Loader2 } from 'lucide-react';
import { RSVPForm } from '../components/RSVPForm';
import { motion } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { Rook } from '../components/Rook';
import { supabase } from '../lib/supabase';

export function Home() {
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [isRsvpOpen, setIsRsvpOpen] = useState<boolean | null>(null);

    useEffect(() => {
        async function checkRsvpStatus() {
            try {
                const { data, error } = await supabase
                    .from('settings')
                    .select('is_rsvp_open')
                    .eq('id', 1)
                    .single();

                if (error) throw error;
                setIsRsvpOpen(data.is_rsvp_open);
            } catch (error) {
                console.error('Error fetching RSVP status:', error);
                // Fallback to true if there's an error so we don't block users by mistake (or fallback to false depending on preference)
                setIsRsvpOpen(true);
            }
        }

        checkRsvpStatus();
    }, []);

    return (
        <div className="min-h-screen bg-[#070707] flex flex-col lg:flex-row text-zinc-300 font-sans relative overflow-hidden">
            {/* Background glowing effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#7CD000]/10 blur-[120px] rounded-full mix-blend-screen" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#7CD000]/5 blur-[100px] rounded-full mix-blend-screen" />
            </div>

            {/* 3D Background */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <Canvas camera={{ position: [0, 4, 12], fov: 45 }} style={{ pointerEvents: 'auto' }}>
                    <ambientLight intensity={0.5} />
                    <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
                    <Environment preset="city" />
                    {/* Positioned on the left side, smaller, lower down */}
                    <Rook
                        position={[-3.5, -4, -2]}
                        scale={new Array(3).fill(0.4) as [number, number, number]}
                        isConfirmed={isConfirmed}
                    />
                </Canvas>
            </div>

            <div className="flex-1 flex flex-col justify-center px-8 py-12 lg:px-24 lg:py-20 z-10 relative pointer-events-none">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="max-w-xl pointer-events-auto"
                >
                    <div className="mb-8">
                        <span className="text-xs font-bold tracking-[0.2em] text-zinc-400 uppercase">
                            Convite Exclusivo
                        </span>
                    </div>

                    <h1 className="text-5xl lg:text-7xl font-serif text-white mb-6 leading-tight">
                        Saia da <br />
                        <span className="italic font-light text-zinc-300">Torre</span>
                    </h1>

                    <p className="text-zinc-400 text-lg md:text-xl leading-relaxed mb-12 max-w-lg">
                        Um evento transformador projetado para quebrar barreiras e expandir
                        seus horizontes. Confirme sua presença e prepare-se para uma nova
                        perspectiva.
                    </p>

                    <div className="space-y-6">
                        <div className="flex items-start gap-4">
                            <Calendar className="w-6 h-6 text-zinc-500 mt-0.5" strokeWidth={1.5} />
                            <div className="flex-1 pb-6 border-b border-zinc-800/60">
                                <p className="text-white text-lg">06/03/2026</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <Clock className="w-6 h-6 text-zinc-500 mt-0.5" strokeWidth={1.5} />
                            <div className="flex-1 pb-6 border-b border-zinc-800/60">
                                <p className="text-white text-lg">18:00H</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <MapPin className="w-6 h-6 text-zinc-500 mt-1" strokeWidth={1.5} />
                            <div className="flex-1">
                                <p className="text-white text-lg leading-snug">Na loja Zem Multimarcas</p>
                                <p className="text-zinc-500 mt-1">
                                    R. Tesouro, 355 - Vale do Sol, Campo Verde - MT
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="flex-1 flex items-center justify-center p-6 lg:p-20 z-10 bg-zinc-950/30 backdrop-blur-sm lg:backdrop-blur-none lg:bg-transparent relative border-t border-zinc-800/50 lg:border-t-0 lg:border-l pointer-events-none">
                <div className="w-full max-w-md pointer-events-auto">
                    {isRsvpOpen === null ? (
                        <div className="flex flex-col items-center justify-center h-64">
                            <Loader2 className="w-8 h-8 text-primary-green animate-spin mb-4" />
                            <p className="text-zinc-400">Carregando...</p>
                        </div>
                    ) : isRsvpOpen ? (
                        <RSVPForm onConfirm={() => setIsConfirmed(true)} />
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-zinc-900/60 border border-zinc-800/50 rounded-2xl p-8 md:p-10 backdrop-blur-xl shadow-2xl text-center"
                        >
                            <h2 className="text-3xl font-serif text-white mb-4">Lista Encerrada</h2>
                            <p className="text-zinc-400">
                                Infelizmente, não estamos mais recebendo confirmações de presença no momento. Agradecemos o seu interesse!
                            </p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
}
