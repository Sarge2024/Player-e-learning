import React, { useState, useEffect } from 'react';
import { usePlayerStore } from '../store/usePlayerStore';
import { TENANT_ID } from '../services/supabaseClient';
import { isFirebaseAuthConfigured } from '../services/firebaseClient';

export const HandshakeView: React.FC = () => {
  const { runDualAuthHandshake, isLoading, errorMessage, setCurrentView, statusMessage, session } = usePlayerStore();
  
  const [authMode, setAuthMode] = useState<'quick' | 'email' | 'token'>('quick');
  const [emailInput, setEmailInput] = useState<string>('aluno.sagacitas@empresa.com.br');
  const [passwordInput, setPasswordInput] = useState<string>('sagacitas123');
  const [tokenInput, setTokenInput] = useState<string>('');
  const [hasRunInitial, setHasRunInitial] = useState<boolean>(false);

  useEffect(() => {
    if (!hasRunInitial) {
      setHasRunInitial(true);
      runDualAuthHandshake();
    }
  }, []);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runDualAuthHandshake({
      email: emailInput.trim(),
      pass: passwordInput.trim(),
    });
  };

  const handleGoogleSubmit = () => {
    runDualAuthHandshake({
      useGoogle: true,
    });
  };

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runDualAuthHandshake({
      customToken: tokenInput.trim() || undefined,
    });
  };

  return (
    <div className="min-h-screen w-screen bg-[#f8f9ff] text-[#0b1c30] flex items-center justify-center p-4 font-['Inter']">
      <main className="bg-white border border-[#c0c7d6] shadow-md rounded-xl p-6 sm:p-8 max-w-[480px] w-full flex flex-col items-center text-center relative overflow-hidden">
        {/* Top Accent Strip */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#005daa]" />

        {/* Brand Logo & Header */}
        <div className="mb-4 mt-2">
          <h1 className="font-['Hanken_Grotesk'] text-2xl sm:text-3xl font-bold text-[#005daa] flex items-center gap-2 justify-center">
            <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              play_circle
            </span>
            Sagacitas Player
          </h1>
          <p className="text-xs text-[#707785] font-mono mt-1">
            Autenticação em Duas Etapas (Dual-Auth Handshake)
          </p>
        </div>

        {/* Architecture Flow Diagram Badge */}
        <div className="w-full bg-[#eff4ff] border border-[#a5c8ff] rounded-lg p-3 mb-5 text-left text-xs font-mono">
          <div className="font-bold text-[#004785] flex items-center gap-1.5 mb-2">
            <span className="material-symbols-outlined text-base">shield_lock</span>
            Fluxo de Segurança B2B (Fail-Fast)
          </div>
          <div className="flex items-center justify-between gap-1 text-[11px]">
            <div className={`p-2 rounded flex-1 text-center ${session ? 'bg-[#6cf8bb]/30 text-[#005137] font-bold border border-[#006c49]/40' : 'bg-white text-[#404753] border border-[#c0c7d6]'}`}>
              1. Firebase Auth
              <span className="block text-[9px] font-normal text-gray-500">JWT Token</span>
            </div>
            <span className="text-[#005daa] font-bold">➔</span>
            <div className={`p-2 rounded flex-1 text-center ${session ? 'bg-[#6cf8bb]/30 text-[#005137] font-bold border border-[#006c49]/40' : 'bg-white text-[#404753] border border-[#c0c7d6]'}`}>
              2. Supabase RLS
              <span className="block text-[9px] font-normal text-gray-500">Tenant &amp; Contrato</span>
            </div>
          </div>
        </div>

        {/* Loading / Error / Success States */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 my-4 w-full py-4 bg-[#f8f9ff] rounded-lg border border-[#c0c7d6]">
            <div className="w-9 h-9 border-3 border-[#005daa]/20 border-t-[#005daa] rounded-full animate-spin" />
            <h2 className="font-['Hanken_Grotesk'] text-base font-semibold text-[#0b1c30] animate-pulse">
              {statusMessage || 'Processando Handshake...'}
            </h2>
            <p className="text-xs text-[#404753] font-mono">Validando Tenant: {TENANT_ID}</p>
          </div>
        ) : errorMessage ? (
          <div className="my-3 p-4 bg-[#ffdad6] border border-[#ba1a1a] rounded-md text-left w-full text-xs text-[#93000a]">
            <div className="font-bold flex items-center gap-1.5 mb-1 text-sm">
              <span className="material-symbols-outlined text-base">error</span>
              Fail-Fast: Erro no Handshake
            </div>
            <p className="font-mono leading-relaxed">{errorMessage}</p>
          </div>
        ) : session ? (
          <div className="my-3 p-3 bg-[#6cf8bb]/20 border border-[#006c49]/40 rounded-md w-full text-left text-xs font-['Inter']">
            <div className="flex items-center justify-between font-bold text-[#005137] mb-1">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base">verified</span>
                Dual-Auth Handshake Ativo!
              </span>
              <span className="text-[10px] font-mono bg-[#006c49] text-white px-1.5 py-0.5 rounded">
                RLS OK
              </span>
            </div>
            <div className="text-[#404753] font-mono text-[11px] space-y-0.5">
              <div><strong>Usuário:</strong> {session.user.email}</div>
              <div><strong>Tenant:</strong> {session.user.tenant_id}</div>
              {session.authDetails && (
                <div><strong>Contrato:</strong> {session.authDetails.tenantContract.company_name} ({session.authDetails.tenantContract.status})</div>
              )}
            </div>
          </div>
        ) : null}

        {/* Auth Mode Selection Tabs */}
        <div className="w-full flex border-b border-[#c0c7d6] mb-4 text-xs font-medium">
          <button
            onClick={() => setAuthMode('quick')}
            className={`flex-1 py-2 text-center border-b-2 ${
              authMode === 'quick'
                ? 'border-[#005daa] text-[#005daa] font-bold'
                : 'border-transparent text-[#707785] hover:text-[#0b1c30]'
            }`}
          >
            Handshake Rápido
          </button>
          <button
            onClick={() => setAuthMode('email')}
            className={`flex-1 py-2 text-center border-b-2 ${
              authMode === 'email'
                ? 'border-[#005daa] text-[#005daa] font-bold'
                : 'border-transparent text-[#707785] hover:text-[#0b1c30]'
            }`}
          >
            Firebase E-mail/Senha
          </button>
          <button
            onClick={() => setAuthMode('token')}
            className={`flex-1 py-2 text-center border-b-2 ${
              authMode === 'token'
                ? 'border-[#005daa] text-[#005daa] font-bold'
                : 'border-transparent text-[#707785] hover:text-[#0b1c30]'
            }`}
          >
            Token Cross-Domain
          </button>
        </div>

        {/* Auth Mode 1: Quick Auto Handshake */}
        {authMode === 'quick' && (
          <div className="w-full space-y-3">
            <button
              onClick={() => runDualAuthHandshake()}
              disabled={isLoading}
              className="w-full py-3 px-4 bg-[#005daa] text-white text-xs font-semibold rounded-lg hover:bg-[#0075d5] transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">vpn_key</span>
              Executar Dual-Auth Handshake Completo
            </button>

            {isFirebaseAuthConfigured() && (
              <button
                onClick={handleGoogleSubmit}
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-white border border-[#c0c7d6] text-[#0b1c30] text-xs font-medium rounded-lg hover:bg-[#eff4ff] transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="Google" />
                Autenticar com Google OAuth (Firebase)
              </button>
            )}

            <button
              onClick={() => setCurrentView('dashboard')}
              className="w-full py-2.5 px-4 bg-[#d3e4fe] text-[#004785] text-xs font-semibold rounded-lg hover:bg-[#0075d5] hover:text-white transition-colors shadow-xs flex items-center justify-center gap-1.5"
            >
              <span>Entrar no Player (Painel)</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        )}

        {/* Auth Mode 2: Firebase Email/Password Form */}
        {authMode === 'email' && (
          <form onSubmit={handleEmailSubmit} className="w-full space-y-3 text-left">
            <div>
              <label className="block text-xs font-medium text-[#404753] mb-1">
                E-mail do Aluno (Firebase Auth):
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full text-xs p-2.5 border border-[#c0c7d6] rounded bg-[#eff4ff] text-[#0b1c30] focus:ring-1 focus:ring-[#005daa] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#404753] mb-1">
                Senha:
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full text-xs p-2.5 border border-[#c0c7d6] rounded bg-[#eff4ff] text-[#0b1c30] focus:ring-1 focus:ring-[#005daa] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-[#005daa] text-white text-xs font-medium rounded-lg hover:bg-[#0075d5] transition-colors shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">login</span>
              Autenticar Fase 1 + Fase 2
            </button>
          </form>
        )}

        {/* Auth Mode 3: Manual Token / Cross-Domain Input */}
        {authMode === 'token' && (
          <form onSubmit={handleTokenSubmit} className="w-full space-y-3 text-left">
            <div>
              <label className="block text-xs font-mono font-medium text-[#404753] mb-1">
                Token JWT (Cross-Domain postMessage / Query):
              </label>
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                className="w-full text-xs font-mono p-2.5 border border-[#c0c7d6] rounded bg-[#eff4ff] text-[#0b1c30] focus:ring-1 focus:ring-[#005daa] focus:outline-none"
              />
            </div>

            <div className="text-[11px] font-mono text-[#707785] bg-[#e5eeff] p-2 rounded flex justify-between items-center">
              <span>VITE_TENANT_ID:</span>
              <span className="font-bold text-[#005daa]">{TENANT_ID || 'tenant_sagacitas_corporate_01'}</span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-[#005daa] text-white text-xs font-medium rounded-lg hover:bg-[#0075d5] transition-colors shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">key</span>
              Injetar Token no Supabase Client
            </button>
          </form>
        )}

        {/* Footer Subtext */}
        <div className="mt-6 border-t border-[#c0c7d6] pt-4 w-full">
          <p className="font-['JetBrains_Mono'] text-[10px] font-medium text-[#707785] uppercase tracking-wider">
            Sagacitas B2B Headless LMS Engine
          </p>
        </div>
      </main>
    </div>
  );
};
