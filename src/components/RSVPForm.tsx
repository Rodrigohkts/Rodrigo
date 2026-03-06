import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

// CPF Mask function
const maskCPF = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})/, '$1-$2')
        .replace(/(-\d{2})\d+?$/, '$1');
};

// Phone Mask function
const maskPhone = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2')
        .replace(/(-\d{4})\d+?$/, '$1');
};

export function RSVPForm({ onConfirm }: { onConfirm?: () => void }) {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        cpf: ''
    });
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (name === 'cpf') formattedValue = maskCPF(value);
        if (name === 'phone') formattedValue = maskPhone(value);

        setFormData(prev => ({ ...prev, [name]: formattedValue }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        try {
            const { error } = await supabase
                .from('guests')
                .insert([
                    {
                        name: formData.name,
                        phone: formData.phone.replace(/\D/g, ''),
                        cpf: formData.cpf.replace(/\D/g, '')
                    }
                ]);

            if (error) {
                console.error('Supabase error:', error);
                throw new Error(error.message || 'Erro ao confirmar presença. Tente novamente.');
            }

            setStatus('success');
            if (onConfirm) onConfirm();
        } catch (err: any) {
            console.error(err);
            setStatus('error');
            setErrorMessage(err.message || 'Erro ao salvar. Verifique sua conexão e tente novamente.');
        }
    };

    if (status === 'success') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-8 md:p-10 flex flex-col items-center justify-center text-center backdrop-blur-md min-h-[400px]"
            >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-10 h-10 text-primary-green" />
                </div>
                <h2 className="text-3xl font-serif text-white mb-4">Presença Confirmada!</h2>
                <p className="text-zinc-400">
                    Seu lugar no evento foi garantido. Nos vemos em breve para uma experiência transformadora.
                </p>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-zinc-900/60 border border-zinc-800/50 rounded-2xl p-8 md:p-10 backdrop-blur-xl shadow-2xl"
        >
            <div className="mb-8">
                <h2 className="text-3xl font-serif text-white mb-2">Confirme sua Presença</h2>
                <p className="text-zinc-400 text-sm">Preencha seus dados abaixo para garantir seu lugar.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label htmlFor="name" className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                        Nome Completo
                    </label>
                    <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Digite seu nome"
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary-green focus:border-primary-green transition-all"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="phone" className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                        Telefone (WhatsApp)
                    </label>
                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="(00) 00000-0000"
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary-green focus:border-primary-green transition-all"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="cpf" className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                        CPF
                    </label>
                    <input
                        id="cpf"
                        name="cpf"
                        type="text"
                        required
                        value={formData.cpf}
                        onChange={handleInputChange}
                        placeholder="000.000.000-00"
                        className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-primary-green focus:border-primary-green transition-all"
                    />
                </div>

                {status === 'error' && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                        <p className="text-red-400 text-sm text-center">{errorMessage}</p>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={status === 'loading'}
                    className={cn(
                        "w-full bg-white text-black font-semibold rounded-lg px-4 py-3",
                        "flex items-center justify-center gap-2",
                        "hover:bg-zinc-200 transition-colors duration-200",
                        "disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                    )}
                >
                    {status === 'loading' ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <>
                            Confirmar Presença
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </>
                    )}
                </button>
            </form>

            <p className="text-zinc-600 text-xs text-center mt-6 px-4">
                Seus dados estão seguros e serão utilizados apenas para a organização do evento.
            </p>
        </motion.div>
    );
}
