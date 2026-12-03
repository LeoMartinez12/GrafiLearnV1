import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogIn,
  Mail,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { isValidControlNumber } from '../hooks/useClassroom';

interface AuthModalProps {
  isOpen: boolean;
  initialTab: 'login' | 'register';
  prefilledInviteCode?: string;
  groupName: string;
  onClose: () => void;
  onLogin: (emailOrControl: string, password: string) => { ok: boolean; message: string };
  onRegister: (payload: {
    fullName: string;
    controlNumber: string;
    email: string;
    password: string;
    confirmPassword: string;
    inviteCode?: string;
  }) => { ok: boolean; message: string };
  onLoginDemo: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialTab,
  prefilledInviteCode,
  groupName,
  onClose,
  onLogin,
  onRegister,
  onLoginDemo,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);

  // Login Form State
  const [loginInput, setLoginInput] = useState('l22120666@morelia.tecnm.mx');
  const [loginPassword, setLoginPassword] = useState('tecnm2026');

  // Register Form State
  const [fullName, setFullName] = useState('');
  const [controlNumber, setControlNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(prefilledInviteCode || '');

  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  useEffect(() => {
    setTab(initialTab);
    setFeedback(null);
  }, [initialTab, isOpen]);

  useEffect(() => {
    if (prefilledInviteCode) {
      setInviteCode(prefilledInviteCode);
      setTab('register');
    }
  }, [prefilledInviteCode]);

  if (!isOpen) return null;

  const handleControlNumberChange = (val: string) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 8);
    setControlNumber(digitsOnly);
    if (digitsOnly.length === 8 && (!email || email.startsWith('l'))) {
      setEmail(`l${digitsOnly}@morelia.tecnm.mx`);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = onLogin(loginInput, loginPassword);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
    } else {
      setFeedback({ type: 'success', text: res.message });
      window.setTimeout(onClose, 500);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = onRegister({
      fullName,
      controlNumber,
      email,
      password,
      confirmPassword,
      inviteCode,
    });
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.message });
    } else {
      setFeedback({ type: 'success', text: res.message });
      window.setTimeout(onClose, 600);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#333333]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-md bg-[#FFFFFF] border-2 border-[#E5E5E5] rounded-3xl shadow-2xl p-6 space-y-5">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl hover:bg-[#F7F7F7] text-[#6B7280] hover:text-[#333333]"
          aria-label="Cerrar ventana de acceso"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Brand Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#A50076] border-b-4 border-[#700050] overflow-hidden flex items-center justify-center shrink-0">
            <img
              src="/logo.png"
              alt="Logo GrafiLearn"
              className="w-full h-full object-cover [image-rendering:pixelated]"
            />
          </div>
          <div>
            <span className="text-[11px] font-display font-extrabold uppercase text-[#A50076] bg-[#FDF2F8] px-2.5 py-0.5 rounded-full">
              Acceso Institucional TecNM
            </span>
            <h2 className="font-display font-black text-xl text-[#333333] mt-0.5">
              {groupName}
            </h2>
          </div>
        </div>

        {/* Invite Link Banner if opened via ?invite=CODE */}
        {prefilledInviteCode && (
          <div className="p-3 rounded-2xl bg-[#FDF2F8] border-2 border-[#FBCFE8] flex items-center gap-2.5 text-xs">
            <Sparkles className="w-4 h-4 text-[#A50076] shrink-0" />
            <div className="text-[#333333]">
              Enlace de invitación detectado:{' '}
              <strong className="font-mono text-[#A50076]">{prefilledInviteCode}</strong>.
              Completa tu registro para unirte al grupo.
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5]">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setFeedback(null);
            }}
            className={`py-2.5 px-3 rounded-xl font-display font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 transition ${
              tab === 'login'
                ? 'bg-[#FFFFFF] text-[#A50076] shadow-xs border border-[#E5E5E5]'
                : 'text-[#6B7280] hover:text-[#333333]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Iniciar Sesión</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('register');
              setFeedback(null);
            }}
            className={`py-2.5 px-3 rounded-xl font-display font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 transition ${
              tab === 'register'
                ? 'bg-[#FFFFFF] text-[#A50076] shadow-xs border border-[#E5E5E5]'
                : 'text-[#6B7280] hover:text-[#333333]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Crear Cuenta de Alumno</span>
          </button>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border flex items-start gap-2.5 text-xs font-medium ${
              feedback.type === 'error'
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#EF4444]'
                : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* TAB 1: LOGIN */}
        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Correo Institucional o Número de Control
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="l22120666@morelia.tecnm.mx"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>
            </div>

            <div>
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Contraseña
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>
            </div>

            <button type="submit" className="btn-duo-primary w-full py-3.5 text-xs">
              ENTRAR A GRAFILEARN
            </button>
          </form>
        ) : (
          /* TAB 2: CREATE STUDENT ACCOUNT */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Nombre Completo
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Luis Hernández Barrera"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                  Número de Control (8 dígitos)
                </label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={controlNumber}
                  onChange={(e) => handleControlNumberChange(e.target.value)}
                  placeholder="22120666"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
                {controlNumber.length > 0 && !isValidControlNumber(controlNumber) && (
                  <span className="text-[10px] text-[#F59E0B] font-bold">
                    Faltan {8 - controlNumber.length} dígitos
                  </span>
                )}
              </div>

              <div>
                <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                  Código de Grupo (Opcional)
                </label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="SCC1010-2026"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#A50076] font-bold focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>
            </div>

            <div>
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Correo Institucional (@morelia.tecnm.mx o @tecnm.mx)
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="l22120666@morelia.tecnm.mx"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                  Crear Contraseña (mín. 6)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>

              <div>
                <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>
            </div>

            <button type="submit" className="btn-duo-primary w-full py-3.5 text-xs">
              REGISTRAR CUENTA INSTITUCIONAL
            </button>
          </form>
        )}

        {/* Quick Demo Student Access Button */}
        <div className="pt-3 border-t-2 border-[#E5E5E5] flex items-center justify-between gap-2">
          <span className="text-xs text-[#6B7280]">¿Solo deseas probar rápido?</span>
          <button
            type="button"
            onClick={() => {
              onLoginDemo();
              onClose();
            }}
            className="btn-duo-secondary px-3.5 py-2 text-xs"
          >
            CUENTA DEMO ALUMNO
          </button>
        </div>
      </div>
    </div>
  );
};
