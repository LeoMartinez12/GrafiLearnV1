import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  GraduationCap,
  Link2,
  Sparkles,
  Trash2,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import { AppView } from '../../types/challenge';
import { ClassroomState, GamificationState, StudentAccount } from '../../types/gamification';
import { Navbar } from '../Navbar';

interface TeacherViewProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  gamification: GamificationState;
  totalChallenges: number;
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
  onToggleTeacherMode: () => void;
  onTestInviteLink: (inviteCode: string) => void;
}

export const TeacherView: React.FC<TeacherViewProps> = ({
  activeView,
  onSelectView,
  gamification,
  totalChallenges,
  classroom,
  currentStudent,
  onOpenAuthModal,
  onLogoutStudent,
  onEnrollStudent,
  onBulkEnroll,
  onRemoveStudent,
  onUpdateGroupSettings,
  onToggleTeacherMode,
  onTestInviteLink,
}) => {
  // Single student form state
  const [controlNumber, setControlNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [suggestedEmail, setSuggestedEmail] = useState('');

  // Bulk enrollment state
  const [bulkText, setBulkText] = useState('');

  // Group settings state
  const [groupNameInput, setGroupNameInput] = useState(classroom.groupName);
  const [inviteCodeInput, setInviteCodeInput] = useState(classroom.inviteCode);

  // Toast / Feedback notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formFeedback, setFormFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const inviteUrl = `${window.location.origin}/?invite=${encodeURIComponent(
    classroom.inviteCode
  )}`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleControlChange = (val: string) => {
    const clean = val.replace(/\D/g, '').slice(0, 8);
    setControlNumber(clean);
    if (clean.length > 0) {
      setSuggestedEmail(`l${clean}@morelia.tecnm.mx`);
    } else {
      setSuggestedEmail('');
    }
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

  const activeCount = classroom.students.filter((s) => s.status === 'active').length;
  const pendingCount = classroom.students.filter((s) => s.status === 'pending').length;

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F7F7] text-[#333333] flex flex-col lg:flex-row">
      {/* Left Navigation Sidebar / Mobile Top + Bottom Bar */}
      <Navbar
        activeView={activeView}
        onSelectView={onSelectView}
        gamification={gamification}
        totalChallenges={totalChallenges}
        currentStudent={currentStudent}
        onOpenAuthModal={onOpenAuthModal}
        onLogoutStudent={onLogoutStudent}
      />

      {/* Toast Floating Banner */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:right-6 z-50 px-5 py-3.5 rounded-2xl bg-[#10B981] border-b-4 border-[#047857] text-white font-display font-extrabold text-xs shadow-xl flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 pb-24 lg:pb-10 space-y-6 sm:space-y-8">
        {/* TOP HEADER & CLASSROOM DEMO MODE SWITCH */}
        <section className="p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#A50076] border-b-4 border-[#700050] flex items-center justify-center text-white shrink-0">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[11px] font-display font-extrabold uppercase text-[#A50076] bg-[#FDF2F8] px-2.5 py-0.5 rounded-full">
                Panel de Administración Docente · TecNM
              </span>
              <h1 className="font-display font-black text-2xl text-[#333333] mt-0.5">
                {classroom.groupName}
              </h1>
              <p className="text-xs text-[#6B7280]">
                Gestiona la lista oficial por Número de Control, comparte el enlace de invitación y supervisa el avance en los 5 retos.
              </p>
            </div>
          </div>

          {/* Classroom Demo Unlock Switch */}
          <div className="p-3.5 rounded-2xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center gap-3">
            <div>
              <div className="font-display font-extrabold text-xs text-[#333333] flex items-center gap-1.5">
                <Unlock className="w-3.5 h-3.5 text-[#A50076]" />
                <span>Modo Demostración (Desbloquear todos los retos activos)</span>
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Permite abrir los 5 retos jugables y ver sus soluciones en clase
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
        <section className="p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-[#333333] flex items-center gap-2">
                <Link2 className="w-5 h-5 text-[#A50076]" />
                Generador de Link de Invitación al Grupo
              </h2>
              <p className="text-xs text-[#6B7280]">
                Comparte este enlace en Teams, Moodle o WhatsApp para que tus alumnos creen su cuenta con correo <span className="font-mono text-[#A50076]">@morelia.tecnm.mx</span>
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#FDF2F8] text-[#A50076] border border-[#FBCFE8]">
              Código activo: {classroom.inviteCode}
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
                <span>COPIAR LINK DE INVITACIÓN</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdateGroupSettings(groupNameInput, inviteCodeInput);
                  onTestInviteLink(inviteCodeInput);
                }}
                title="Simular cómo ve el alumno el formulario al abrir el enlace de invitación"
                className="btn-duo-secondary py-3 px-3.5 text-xs flex items-center justify-center gap-1.5 shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
                <span>PROBAR LINK</span>
              </button>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between text-xs font-mono text-[#6B7280] break-all">
            <span>URL de Invitación: <strong className="text-[#A50076]">{inviteUrl}</strong></span>
          </div>
        </section>

        {/* SECTION 2: MANUAL & BULK STUDENT ENROLLMENT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Manual Single Student Form (6 cols) */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
            <div>
              <h2 className="font-display font-black text-base text-[#333333] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#A50076]" />
                Registro Manual de Alumno (Por No. de Control)
              </h2>
              <p className="text-xs text-[#6B7280]">
                Da de alta un alumno con su número de control de 8 dígitos; su correo institucional se autocompleta automáticamente.
              </p>
            </div>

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
                REGISTRAR ALUMNO EN EL GRUPO
              </button>
            </form>
          </div>

          {/* Fast Bulk Enrollment by Control Numbers (6 cols) */}
          <div className="lg:col-span-6 p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div>
                <h2 className="font-display font-black text-base text-[#333333] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#A50076]" />
                  Carga Masiva Rápida de Números de Control
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Pega varios números de control de 8 dígitos separados por coma o salto de línea (opcionalmente `22120701 - Nombre`).
                </p>
              </div>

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
              IMPORTAR LISTA DE NÚMEROS DE CONTROL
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

        {/* SECTION 3: GROUP TRACKING TABLE */}
        <section className="p-6 rounded-2xl bg-[#FFFFFF] border-2 border-[#E5E5E5] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-black text-lg text-[#333333] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#A50076]" />
                Tabla de Seguimiento del Grupo ({classroom.students.length} alumnos)
              </h2>
              <p className="text-xs text-[#6B7280]">
                Monitoreo en tiempo real de cuentas activas, pendientes de contraseña, retos completados y experiencia.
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
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F7F7F7] text-[#6B7280] font-display font-extrabold uppercase border-b-2 border-[#E5E5E5]">
                  <th className="py-3 px-4">No. Control</th>
                  <th className="py-3 px-4">Nombre del Alumno</th>
                  <th className="py-3 px-4">Correo Institucional</th>
                  <th className="py-3 px-4">Estado de Cuenta</th>
                  <th className="py-3 px-4 text-center">Retos (X/5)</th>
                  <th className="py-3 px-4 text-center">XP</th>
                  <th className="py-3 px-4 text-right">Acción</th>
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
                    <tr
                      key={st.controlNumber}
                      className="hover:bg-[#F7F7F7]/60 transition"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#A50076]">
                        {st.controlNumber}
                      </td>
                      <td className="py-3 px-4 font-display font-extrabold text-[#333333]">
                        {st.fullName}
                        {isCurrentSession && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-[#FDF2F8] text-[#A50076] border border-[#FBCFE8]">
                            Sesión actual
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#6B7280]">
                        {st.email}
                      </td>
                      <td className="py-3 px-4">
                        {st.status === 'active' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#10B981] border border-[#A7F3D0] font-display font-extrabold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" />
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#F59E0B] border border-[#FDE68A] font-display font-extrabold text-[11px]">
                            <Clock className="w-3 h-3" />
                            Pendiente de registro
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-display font-black text-[#333333]">
                        {challengesDone} / {totalChallenges}
                      </td>
                      <td className="py-3 px-4 text-center font-display font-extrabold text-[#F59E0B]">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {studentXp} XP
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onRemoveStudent(st.controlNumber)}
                          title="Eliminar alumno de la lista"
                          className="p-1.5 rounded-xl hover:bg-[#FEF2F2] text-[#6B7280] hover:text-[#EF4444] transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
