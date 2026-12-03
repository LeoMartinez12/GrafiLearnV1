import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  Link2,
  PlusCircle,
  Sparkles,
  Trash2,
  Unlock,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { AppView } from '../../types/challenge';
import {
  ClassroomState,
  GamificationState,
  StudentAccount,
  TeacherMultiplier,
} from '../../types/gamification';
import { Navbar } from '../Navbar';

interface TeacherViewProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  totalChallenges: number;
  xpMultiplier: TeacherMultiplier;
  classroom: ClassroomState;
  currentStudent: StudentAccount | null;
  onOpenAuthModal: () => void;
  onLogoutStudent: () => void;
  onEnrollStudent: (
    controlNumber: string,
    fullName: string,
    customEmail?: string
  ) => { ok: boolean; message: string };
  onBulkEnroll: (rawText: string) => {
    addedCount: number;
    skippedCount: number;
    message: string;
  };
  onRemoveStudent: (controlNumber: string) => void;
  onUpdateGroupSettings: (groupName: string, inviteCode: string) => void;
  onSetStudentMultiplier: (controlNumber: string, multiplier: TeacherMultiplier) => void;
  onAwardBonusXp: (controlNumber: string, amount: number, reason: string) => void;
  onToggleTeacherMode: () => void;
  onTestInviteLink: (inviteCode: string) => void;
}

const MULTIPLIER_OPTIONS: TeacherMultiplier[] = [1, 1.25, 1.5, 2];

export const TeacherView: React.FC<TeacherViewProps> = ({
  activeView,
  onSelectView,
  gamification,
  totalChallenges,
  xpMultiplier,
  classroom,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
  onEnrollStudent,
  onBulkEnroll,
  onRemoveStudent,
  onUpdateGroupSettings,
  onSetStudentMultiplier,
  onAwardBonusXp,
  onToggleTeacherMode,
  onTestInviteLink,
}) => {
  const [controlNumber, setControlNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [suggestedEmail, setSuggestedEmail] = useState('');
  const [bulkText, setBulkText] = useState('');

  const [groupNameInput, setGroupNameInput] = useState(classroom.groupName);
  const [inviteCodeInput, setInviteCodeInput] = useState(classroom.inviteCode);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formFeedback, setFormFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Bonus XP Popover Modal State
  const [bonusTarget, setBonusTarget] = useState<StudentAccount | null>(null);
  const [bonusAmount, setBonusAmount] = useState<number>(50);
  const [bonusReason, setBonusReason] = useState<string>('');

  const inviteUrl = `${window.location.origin}/?invite=${encodeURIComponent(
    classroom.inviteCode
  )}`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3200);
  };

  const handleControlChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 8);
    setControlNumber(clean);
    setSuggestedEmail(clean.length > 0 ? `l${clean}@morelia.tecnm.mx` : '');
  };

  const handleSingleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onEnrollStudent(controlNumber, fullName, suggestedEmail);
    setFormFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setControlNumber('');
      setFullName('');
      setSuggestedEmail('');
      showToast(res.message);
    }
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onBulkEnroll(bulkText);
    setFormFeedback({ ok: res.addedCount > 0, text: res.message });
    if (res.addedCount > 0) {
      setBulkText('');
      showToast(res.message);
    }
  };

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      showToast('¡Link de invitación copiado al portapapeles!');
    } catch {
      showToast(`Link generado: ${inviteUrl}`);
    }
  };

  const handleConfirmBonusXp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bonusTarget || bonusAmount <= 0) return;
    onAwardBonusXp(bonusTarget.controlNumber, bonusAmount, bonusReason);
    showToast(`+${bonusAmount} XP asignados a ${bonusTarget.fullName}`);
    setBonusTarget(null);
    setBonusAmount(50);
    setBonusReason('');
  };

  const activeCount = classroom.students.filter((s) => s.status === 'active').length;
  const pendingCount = classroom.students.filter((s) => s.status === 'pending').length;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F7F7] text-[#333333] flex flex-col md:flex-row">
      <Navbar
        activeView={activeView}
        onSelectView={onSelectView}
        gamification={gamification}
        totalChallenges={totalChallenges}
        xpMultiplier={xpMultiplier}
        currentStudent={currentStudent}
        onOpenAuthModal={onOpenAuthModal}
        onLogoutStudent={onLogoutStudent}
      />

      {toastMessage && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 px-5 py-3.5 rounded-2xl bg-[#10B981] border-b-4 border-[#047857] text-white font-display font-extrabold text-xs shadow-xl flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="flex-1 min-w-0 max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 pb-28 md:pb-8 space-y-6 sm:space-y-8">
        {/* TOP HEADER & CLASSROOM DEMO MODE SWITCH */}
        <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#A50076] border-b-4 border-[#700050] flex items-center justify-center text-white shrink-0">
              <GraduationCap className="w-7 h-7 sm:w-8 sm:h-8" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-display font-extrabold uppercase text-[#A50076] bg-[#FDF2F8] px-2.5 py-0.5 rounded-full">
                Panel Docente · MAP-EDIMC
              </span>
              <h1 className="font-display font-black text-xl sm:text-2xl text-[#333333] mt-0.5 truncate">
                {classroom.groupName}
              </h1>
              <p className="text-xs text-[#6B7280]">
                Gestiona listas por No. de Control, enlaces de invitación, multiplicadores y puntos extra (+XP).
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center gap-3 w-full sm:w-auto justify-between">
            <div>
              <div className="font-display font-extrabold text-xs text-[#333333] flex items-center gap-1.5">
                <Unlock className="w-3.5 h-3.5 text-[#A50076]" />
                <span>Modo Demostración (12 retos)</span>
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Desbloquea todos los retos y soluciones
              </div>
            </div>
            <button
              onClick={onToggleTeacherMode}
              className={`px-4 py-2 rounded-xl font-display font-extrabold text-xs uppercase border-b-4 transition-all active:translate-y-[2px] active:border-b-2 shrink-0 ${
                gamification.teacherMode
                  ? 'bg-[#A50076] text-white border-[#700050]'
                  : 'bg-[#FFFFFF] text-[#333333] border-2 border-[#E5E5E5] border-b-4 border-b-[#D4D4D8]'
              }`}
            >
              {gamification.teacherMode ? 'ACTIVO' : 'ACTIVAR'}
            </button>
          </div>
        </section>

        {/* SECTION 1: INVITE LINK GENERATOR CARD */}
        <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-[#333333] flex items-center gap-2">
                <Link2 className="w-5 h-5 text-[#A50076]" />
                Generador de Link de Invitación al Grupo
              </h2>
              <p className="text-xs text-[#6B7280]">
                Comparte este enlace para que tus alumnos creen su cuenta institucional.
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#FDF2F8] text-[#A50076] border border-[#FBCFE8]">
              Código: {classroom.inviteCode}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-4">
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Nombre de la Materia / Grupo
              </label>
              <input
                type="text"
                value={groupNameInput}
                onChange={(e) => setGroupNameInput(e.target.value)}
                onBlur={() => onUpdateGroupSettings(groupNameInput, inviteCodeInput)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-semibold text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Código de Invitación
              </label>
              <input
                type="text"
                value={inviteCodeInput}
                onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                onBlur={() => onUpdateGroupSettings(groupNameInput, inviteCodeInput)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono font-bold text-[#A50076] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateGroupSettings(groupNameInput, inviteCodeInput);
                  handleCopyInviteLink();
                }}
                className="btn-duo-primary flex-1 py-3 px-4 text-xs flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                <span>COPIAR LINK</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdateGroupSettings(groupNameInput, inviteCodeInput);
                  onTestInviteLink(inviteCodeInput);
                }}
                className="btn-duo-secondary py-3 px-3.5 text-xs flex items-center justify-center gap-1.5 shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
                <span>PROBAR</span>
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] text-xs font-mono text-[#6B7280] break-all">
            URL de Invitación: <strong className="text-[#A50076]">{inviteUrl}</strong>
          </div>
        </section>

        {/* SECTION 2: MANUAL & BULK ENROLLMENT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
            <h2 className="font-display font-black text-base text-[#333333] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#A50076]" />
              Registro Manual (No. de Control)
            </h2>

            <form onSubmit={handleSingleEnroll} className="space-y-3.5">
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
                    onChange={(e) => handleControlChange(e.target.value)}
                    placeholder="Ej. 22120950"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                  />
                </div>

                <div>
                  <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ej. Mariana López Silva"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                  Correo Institucional Sugerido
                </label>
                <input
                  type="email"
                  value={suggestedEmail}
                  onChange={(e) => setSuggestedEmail(e.target.value)}
                  placeholder="l22120950@morelia.tecnm.mx"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#A50076] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
                />
              </div>

              <button type="submit" className="btn-duo-primary w-full py-3 text-xs">
                REGISTRAR ALUMNO
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h2 className="font-display font-black text-base text-[#333333] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#A50076]" />
                Carga Masiva Rápida
              </h2>
              <textarea
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'22120701 - Carlos Ramírez\n22120702 - Andrea Morales\n22120703, 22120704'}
                className="w-full p-3.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs font-mono text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <button
              type="button"
              onClick={handleBulkSubmit}
              className="btn-duo-secondary w-full py-3 text-xs"
            >
              IMPORTAR LISTA
            </button>
          </div>
        </section>

        {formFeedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-display font-bold ${
              formFeedback.ok
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#EF4444]'
            }`}
          >
            {formFeedback.text}
          </div>
        )}

        {/* SECTION 3: GROUP TRACKING TABLE WITH MULTIPLIER SELECTOR & +XP BUTTON */}
        <section className="p-5 sm:p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-black text-lg text-[#333333] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#A50076]" />
                Seguimiento e Incentivos del Grupo ({classroom.students.length})
              </h2>
              <p className="text-xs text-[#6B7280]">
                Ajusta multiplicadores de XP (1x–2x) o asigna puntos extra (+XP) al instante por participación.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-display font-extrabold">
              <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0]">
                Activos: {activeCount}
              </span>
              <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A]">
                Pendientes: {pendingCount}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto border-2 border-[#E5E5E5] rounded-2xl">
            <table className="w-full text-left border-collapse text-xs min-w-[780px]">
              <thead>
                <tr className="bg-[#F7F7F7] text-[#6B7280] font-display font-extrabold uppercase border-b-2 border-[#E5E5E5]">
                  <th className="py-3 px-3.5">No. Control</th>
                  <th className="py-3 px-3.5">Alumno</th>
                  <th className="py-3 px-3.5">Estado</th>
                  <th className="py-3 px-3.5 text-center">Retos</th>
                  <th className="py-3 px-3.5 text-center">XP</th>
                  <th className="py-3 px-3.5 text-center">Multiplicador</th>
                  <th className="py-3 px-3.5 text-right">Puntos Extra / Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {classroom.students.map((st) => {
                  const isCurrentSession =
                    currentStudent?.controlNumber === st.controlNumber;
                  const challengesDone = isCurrentSession
                    ? gamification.completedChallenges.length
                    : st.completedChallengesCount;
                  const studentXp = isCurrentSession ? gamification.xp : st.xp;

                  return (
                    <tr key={st.controlNumber} className="hover:bg-[#F7F7F7]/60 transition">
                      <td className="py-3 px-3.5 font-mono font-bold text-[#A50076]">
                        {st.controlNumber}
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="font-display font-extrabold text-[#333333] flex items-center gap-1.5 flex-wrap">
                          <span>{st.fullName}</span>
                          {isCurrentSession && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FDF2F8] text-[#A50076] border border-[#FBCFE8]">
                              Actual
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-[#6B7280]">{st.email}</div>
                      </td>
                      <td className="py-3 px-3.5">
                        {st.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0] font-display font-extrabold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A] font-display font-extrabold text-[11px]">
                            <Clock className="w-3 h-3" />
                            Pendiente
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-center font-display font-black text-[#333333]">
                        {challengesDone} / {totalChallenges}
                      </td>
                      <td className="py-3 px-3.5 text-center font-display font-extrabold text-[#F59E0B]">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {studentXp} XP
                        </span>
                        {st.bonusXp > 0 && (
                          <div className="text-[10px] text-[#10B981]">
                            (+{st.bonusXp} extra)
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <select
                          aria-label={`Multiplicador XP para ${st.fullName}`}
                          value={st.xpMultiplier}
                          onChange={(e) => {
                            const nextMult = Number(e.target.value) as TeacherMultiplier;
                            onSetStudentMultiplier(st.controlNumber, nextMult);
                            showToast(
                              `Multiplicador de ${st.fullName} actualizado a ${nextMult}x`
                            );
                          }}
                          className={`px-2.5 py-1.5 rounded-xl border-2 font-display font-extrabold text-xs focus:outline-none ${
                            st.xpMultiplier > 1
                              ? 'bg-[#FDF2F8] border-[#A50076] text-[#A50076]'
                              : 'bg-[#F7F7F7] border-[#E5E5E5] text-[#333333]'
                          }`}
                        >
                          {MULTIPLIER_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {m}x XP
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setBonusTarget(st);
                              setBonusAmount(50);
                              setBonusReason('');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-[#FDF2F8] hover:bg-[#FBCFE8]/60 text-[#A50076] border border-[#FBCFE8] font-display font-extrabold text-xs inline-flex items-center gap-1 transition"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>+ XP</span>
                          </button>

                          <button
                            onClick={() => onRemoveStudent(st.controlNumber)}
                            title="Eliminar alumno de la lista"
                            className="p-1.5 rounded-xl hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* BONUS XP POPOVER / MODAL */}
      {bonusTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#333333]/50 flex items-center justify-center p-4"
          onClick={() => setBonusTarget(null)}
        >
          <form
            onSubmit={handleConfirmBonusXp}
            onClick={(e) => e.stopPropagation()}
            className="w-[calc(100vw-2rem)] max-w-md rounded-3xl bg-[#FFFFFF] border-2 border-[#E5E5E5] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-display font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FDF2F8] text-[#A50076]">
                  <Zap className="w-3 h-3" /> Asignar Puntos Extra
                </span>
                <h3 className="font-display font-black text-lg text-[#333333] mt-1">
                  {bonusTarget.fullName}
                </h3>
                <p className="text-xs font-mono text-[#6B7280]">
                  No. Control: {bonusTarget.controlNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBonusTarget(null)}
                className="p-1.5 rounded-xl hover:bg-[#F7F7F7] text-[#6B7280]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Presets (+25, +50, +100) */}
            <div className="space-y-2">
              <label className="block font-display font-extrabold text-xs text-[#333333]">
                Cantidad rápida o personalizada (XP)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[25, 50, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBonusAmount(val)}
                    className={`py-2.5 rounded-2xl font-display font-black text-sm border-2 transition ${
                      bonusAmount === val
                        ? 'bg-[#FDF2F8] text-[#A50076] border-[#A50076]'
                        : 'bg-[#F7F7F7] text-[#333333] border-[#E5E5E5]'
                    }`}
                  >
                    +{val} XP
                  </button>
                ))}
              </div>

              <input
                type="number"
                min={1}
                max={2000}
                required
                value={bonusAmount}
                onChange={(e) => setBonusAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-sm font-mono font-bold text-[#A50076] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <div>
              <label className="block font-display font-extrabold text-xs text-[#333333] mb-1">
                Motivo (Opcional)
              </label>
              <input
                type="text"
                value={bonusReason}
                onChange={(e) => setBonusReason(e.target.value)}
                placeholder="Ej. Excelente exposición del algoritmo de Bresenham"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-xs text-[#333333] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#A50076]"
              />
            </div>

            <button type="submit" className="btn-duo-primary w-full py-3.5 text-sm">
              ASIGNAR +{bonusAmount} XP AL INSTANTE
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
