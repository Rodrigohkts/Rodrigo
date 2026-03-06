import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Settings, Users, LogOut } from 'lucide-react';

export function Admin() {
    const [isRsvpOpen, setIsRsvpOpen] = useState<boolean>(true);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // Authentication state (simple password protection for this page, optional but recommended)
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');

    // Use a simple hardcoded password or env var for the admin page
    const ADMIN_PWD = 'admin'; // In a real app, use Supabase Auth or .env variable

    useEffect(() => {
        if (isAuthenticated) {
            fetchSettings();
        }
    }, [isAuthenticated]);

    const fetchSettings = async () => {
        try {
            setIsLoading(true);
            const { data, error } = await supabase
                .from('settings')
                .select('is_rsvp_open')
                .eq('id', 1)
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    // No row found, but we know it's fine if the table is empty initially
                    setIsRsvpOpen(true);
                } else {
                    throw error;
                }
            } else if (data) {
                setIsRsvpOpen(data.is_rsvp_open);
            }
        } catch (error) {
            console.error('Error fetching settings:', error);
            setMessage({ text: 'Erro ao carregar configurações do banco de dados.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle = async () => {
        const newValue = !isRsvpOpen;
        setIsSaving(true);
        setMessage(null);

        try {
            const { error } = await supabase
                .from('settings')
                .update({ is_rsvp_open: newValue })
                .eq('id', 1);

            if (error) throw error;

            setIsRsvpOpen(newValue);
            setMessage({ text: `Lista de convidados ${newValue ? 'aberta' : 'fechada'} com sucesso!`, type: 'success' });

            // Clear message after 3 seconds
            setTimeout(() => setMessage(null), 3000);
        } catch (error) {
            console.error('Error updating settings:', error);
            setMessage({ text: 'Erro ao salvar configuração.', type: 'error' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PWD) {
            setIsAuthenticated(true);
            setPassword('');
        } else {
            setMessage({ text: 'Senha incorreta', type: 'error' });
            setTimeout(() => setMessage(null), 3000);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-[#070707] flex items-center justify-center p-4">
                <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl w-full max-w-sm">
                    <div className="flex flex-col items-center mb-6">
                        <div className="w-12 h-12 bg-primary-green/20 rounded-full flex items-center justify-center mb-4">
                            <Settings className="w-6 h-6 text-primary-green" />
                        </div>
                        <h1 className="text-2xl font-serif text-white">Administração</h1>
                        <p className="text-zinc-400 text-sm mt-1">Acesso restrito</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Senha de acesso"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:border-primary-green"
                            />
                        </div>

                        {message && message.type === 'error' && (
                            <p className="text-red-400 text-sm text-center">{message.text}</p>
                        )}

                        <button
                            type="submit"
                            className="w-full bg-white text-black font-semibold rounded-lg px-4 py-3 hover:bg-zinc-200 transition-colors"
                        >
                            Entrar
                        </button>
                    </form>
                    <p className="text-zinc-600 text-xs text-center mt-6">
                        Para fins de teste, a senha é <span className="text-zinc-400 font-mono">admin</span>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#070707] text-zinc-300 font-sans p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-12">
                    <div>
                        <h1 className="text-3xl font-serif text-white flex items-center gap-3">
                            <Settings className="w-8 h-8 text-primary-green" />
                            Painel de Administração
                        </h1>
                        <p className="text-zinc-400 mt-2">Gerencie as configurações do evento.</p>
                    </div>
                    <button
                        onClick={() => setIsAuthenticated(false)}
                        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800"
                    >
                        <LogOut className="w-4 h-4" />
                        Sair
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-2xl p-8">
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-1">
                                    <Users className="w-5 h-5 text-zinc-400" />
                                    Status da Lista de Convidados
                                </h2>
                                <p className="text-zinc-400 text-sm">
                                    Ative ou desative o recebimento de novas confirmações através do site principal.
                                </p>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="flex items-center justify-center p-6">
                                <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                            </div>
                        ) : (
                            <div className="flex flex-col space-y-6">
                                <div className="p-4 rounded-xl border flex items-center justify-between transition-colors bg-zinc-950/50 border-zinc-800">
                                    <div>
                                        <span className="block font-medium text-white mb-1">
                                            {isRsvpOpen ? 'Lista Aberta' : 'Lista Fechada'}
                                        </span>
                                        <span className="text-xs text-zinc-500">
                                            {isRsvpOpen
                                                ? 'O formulário de RSVP está visível permitindo novos cadastros.'
                                                : 'O formulário está oculto e uma mensagem de bloqueio é exibida.'}
                                        </span>
                                    </div>

                                    <button
                                        onClick={handleToggle}
                                        disabled={isSaving}
                                        className={`relative inline-flex h-8 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isRsvpOpen ? 'bg-primary-green' : 'bg-zinc-600'
                                            }`}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isRsvpOpen ? 'translate-x-6' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>

                                {message && (
                                    <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-primary-green/10 text-primary-green border border-primary-green/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                                        }`}>
                                        {message.text}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-2xl p-8 flex flex-col justify-center items-center text-center">
                        <span className="text-zinc-500 mb-4">Informações do Evento</span>
                        <div className="space-y-2">
                            <p className="text-xl text-white font-serif">Saia da Torre</p>
                            <p className="text-zinc-400">06 de Março de 2026</p>
                            <div className="mt-6 pt-6 border-t border-zinc-800">
                                <a
                                    href="/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary-green hover:underline text-sm flex items-center justify-center gap-1"
                                >
                                    Ver página do convite →
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
