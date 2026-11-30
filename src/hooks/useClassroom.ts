import { useCallback, useEffect, useState } from 'react';
import { ClassroomState, StudentAccount } from '../types/gamification';

const CLASSROOM_STORAGE_KEY = 'grafilearn_classroom_v1';

const INITIAL_DEMO_STUDENTS: StudentAccount[] = [
  {
    controlNumber: '22120666',
    fullName: 'Alumno Demo TecNM',
    email: 'l22120666@morelia.tecnm.mx',
    password: 'tecnm2026',
    status: 'active',
    invitedGroupCode: 'SCC1010-2026',
    completedChallengesCount: 1,
    xp: 100,
    createdAt: '2026-08-20',
  },
  {
    controlNumber: '22120814',
    fullName: 'Sofía Hernández Mendoza',
    email: 'l22120814@morelia.tecnm.mx',
    status: 'pending',
    invitedGroupCode: 'SCC1010-2026',
    completedChallengesCount: 0,
    xp: 0,
    createdAt: '2026-08-21',
  },
];

export function isValidControlNumber(value: string): boolean {
  return /^\d{8}$/.test(value.trim());
}

export function isValidTecNMEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return (
    clean.endsWith('@morelia.tecnm.mx') ||
    clean.endsWith('@tecnm.mx')
  );
}

function loadClassroomState(): ClassroomState {
  try {
    const raw = window.localStorage.getItem(CLASSROOM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        groupName:
          typeof parsed.groupName === 'string'
            ? parsed.groupName
            : 'Graficación - Grupo A (SCC-1010)',
        subjectCode: 'SCC-1010',
        inviteCode:
          typeof parsed.inviteCode === 'string' ? parsed.inviteCode : 'SCC1010-2026',
        students: Array.isArray(parsed.students) ? parsed.students : INITIAL_DEMO_STUDENTS,
        currentUserControlNumber:
          typeof parsed.currentUserControlNumber === 'string'
            ? parsed.currentUserControlNumber
            : null,
      };
    }
  } catch {
    // Fallback to initial state
  }

  return {
    groupName: 'Graficación - Grupo A (SCC-1010)',
    subjectCode: 'SCC-1010',
    inviteCode: 'SCC1010-2026',
    students: INITIAL_DEMO_STUDENTS,
    currentUserControlNumber: null,
  };
}

export function useClassroom() {
  const [classroom, setClassroom] = useState<ClassroomState>(loadClassroomState);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLASSROOM_STORAGE_KEY, JSON.stringify(classroom));
    } catch {
      // Ignore storage quota errors
    }
  }, [classroom]);

  const currentStudent =
    classroom.students.find(
      (s) => s.controlNumber === classroom.currentUserControlNumber
    ) || null;

  // Teacher Action 1: Manually enroll single student by Control Number
  const enrollStudentByTeacher = useCallback(
    (
      controlNumber: string,
      fullName: string,
      customEmail?: string
    ): { ok: boolean; message: string } => {
      const cleanControl = controlNumber.trim();
      const cleanName = fullName.trim() || `Estudiante ${cleanControl}`;

      if (!isValidControlNumber(cleanControl)) {
        return {
          ok: false,
          message: 'El Número de Control debe contener exactamente 8 dígitos numéricos (ej. 22120666).',
        };
      }

      const emailToUse =
        customEmail && customEmail.trim()
          ? customEmail.trim().toLowerCase()
          : `l${cleanControl}@morelia.tecnm.mx`;

      if (!isValidTecNMEmail(emailToUse)) {
        return {
          ok: false,
          message: 'El correo debe pertenecer al dominio institucional @morelia.tecnm.mx o @tecnm.mx.',
        };
      }

      let alreadyExists = false;
      setClassroom((prev) => {
        if (prev.students.some((s) => s.controlNumber === cleanControl)) {
          alreadyExists = true;
          return prev;
        }
        const newStudent: StudentAccount = {
          controlNumber: cleanControl,
          fullName: cleanName,
          email: emailToUse,
          status: 'pending',
          invitedGroupCode: prev.inviteCode,
          completedChallengesCount: 0,
          xp: 0,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          students: [newStudent, ...prev.students],
        };
      });

      if (alreadyExists) {
        return {
          ok: false,
          message: `El número de control ${cleanControl} ya está registrado en la lista del grupo.`,
        };
      }

      return {
        ok: true,
        message: `Alumno ${cleanName} (${cleanControl}) dado de alta en la lista autorizada.`,
      };
    },
    []
  );

  // Teacher Action 2: Bulk enroll multiple control numbers separated by comma or newline
  const bulkEnrollStudents = useCallback(
    (rawText: string): { addedCount: number; skippedCount: number; message: string } => {
      const lines = rawText
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const validEntries: { controlNumber: string; fullName: string }[] = [];
      let skippedCount = 0;

      for (const token of lines) {
        // Support either "22120666" or "22120666 - Juan Perez"
        const match = token.match(/^(\d{8})(?:\s*[-:]?\s*(.+))?$/);
        if (match) {
          const ctrl = match[1];
          const name = match[2]?.trim() || `Alumno TecNM ${ctrl}`;
          validEntries.push({ controlNumber: ctrl, fullName: name });
        } else {
          skippedCount += 1;
        }
      }

      if (validEntries.length === 0) {
        return {
          addedCount: 0,
          skippedCount,
          message:
            'No se encontraron números de control válidos de 8 dígitos. Verifica el formato.',
        };
      }

      let addedCount = 0;
      setClassroom((prev) => {
        const existingControls = new Set(prev.students.map((s) => s.controlNumber));
        const newStudents: StudentAccount[] = [];

        for (const item of validEntries) {
          if (!existingControls.has(item.controlNumber)) {
            existingControls.add(item.controlNumber);
            addedCount += 1;
            newStudents.push({
              controlNumber: item.controlNumber,
              fullName: item.fullName,
              email: `l${item.controlNumber}@morelia.tecnm.mx`,
              status: 'pending',
              invitedGroupCode: prev.inviteCode,
              completedChallengesCount: 0,
              xp: 0,
              createdAt: new Date().toISOString().slice(0, 10),
            });
          } else {
            skippedCount += 1;
          }
        }

        return {
          ...prev,
          students: [...newStudents, ...prev.students],
        };
      });

      return {
        addedCount,
        skippedCount,
        message: `Carga masiva completada: ${addedCount} alumnos agregados${
          skippedCount > 0 ? ` (${skippedCount} omitidos o duplicados)` : ''
        }.`,
      };
    },
    []
  );

  // Teacher Action 3: Remove student from group
  const removeStudent = useCallback((controlNumber: string) => {
    setClassroom((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.controlNumber !== controlNumber),
      currentUserControlNumber:
        prev.currentUserControlNumber === controlNumber
          ? null
          : prev.currentUserControlNumber,
    }));
  }, []);

  // Teacher Action 4: Update Group Name or Invite Code
  const updateGroupSettings = useCallback((groupName: string, inviteCode: string) => {
    setClassroom((prev) => ({
      ...prev,
      groupName: groupName.trim() || prev.groupName,
      inviteCode: inviteCode.trim().toUpperCase() || prev.inviteCode,
    }));
  }, []);

  // Student Action 1: Register / Activate institutional account
  const registerStudentAccount = useCallback(
    (payload: {
      fullName: string;
      controlNumber: string;
      email: string;
      password: string;
      confirmPassword: string;
      inviteCode?: string;
    }): { ok: boolean; message: string } => {
      const cleanName = payload.fullName.trim();
      const cleanControl = payload.controlNumber.trim();
      const cleanEmail = payload.email.trim().toLowerCase();

      if (cleanName.length < 3) {
        return { ok: false, message: 'Por favor ingresa tu nombre completo.' };
      }

      if (!isValidControlNumber(cleanControl)) {
        return {
          ok: false,
          message: 'Tu Número de Control debe tener exactamente 8 dígitos (ej. 22120666).',
        };
      }

      if (!isValidTecNMEmail(cleanEmail)) {
        return {
          ok: false,
          message:
            'Usa exclusivamente tu correo institucional del TecNM (@morelia.tecnm.mx o @tecnm.mx). No se aceptan correos personales como Gmail o Hotmail.',
        };
      }

      if (payload.password.length < 6) {
        return {
          ok: false,
          message: 'La contraseña debe tener al menos 6 caracteres.',
        };
      }

      if (payload.password !== payload.confirmPassword) {
        return {
          ok: false,
          message: 'Las contraseñas no coinciden. Verifícalas e intenta de nuevo.',
        };
      }

      const existing = classroom.students.find(
        (s) =>
          s.controlNumber === cleanControl || s.email.toLowerCase() === cleanEmail
      );

      if (existing && existing.status === 'active') {
        return {
          ok: false,
          message:
            'Este Número de Control o correo institucional ya tiene una cuenta activa. Cambia a la pestaña "Iniciar Sesión".',
        };
      }

      setClassroom((prev) => {
        const idx = prev.students.findIndex((s) => s.controlNumber === cleanControl);
        let updatedList: StudentAccount[];

        if (idx >= 0) {
          // Activate pre-registered student from teacher's list
          updatedList = [...prev.students];
          updatedList[idx] = {
            ...updatedList[idx],
            fullName: cleanName,
            email: cleanEmail,
            password: payload.password,
            status: 'active',
            invitedGroupCode: payload.inviteCode || prev.inviteCode,
          };
        } else {
          const newAccount: StudentAccount = {
            controlNumber: cleanControl,
            fullName: cleanName,
            email: cleanEmail,
            password: payload.password,
            status: 'active',
            invitedGroupCode: payload.inviteCode || prev.inviteCode,
            completedChallengesCount: 0,
            xp: 0,
            createdAt: new Date().toISOString().slice(0, 10),
          };
          updatedList = [newAccount, ...prev.students];
        }

        return {
          ...prev,
          students: updatedList,
          currentUserControlNumber: cleanControl,
        };
      });

      return {
        ok: true,
        message: `¡Bienvenido(a), ${cleanName}! Tu cuenta institucional ha sido activada.`,
      };
    },
    [classroom.students]
  );

  // Student Action 2: Login with institutional email & password
  const loginStudent = useCallback(
    (emailOrControl: string, password: string): { ok: boolean; message: string } => {
      const cleanInput = emailOrControl.trim().toLowerCase();

      if (cleanInput.includes('@') && !isValidTecNMEmail(cleanInput)) {
        return {
          ok: false,
          message:
            'Recuerda ingresar con tu correo institucional (@morelia.tecnm.mx o @tecnm.mx).',
        };
      }

      const found = classroom.students.find(
        (s) =>
          s.email.toLowerCase() === cleanInput || s.controlNumber === cleanInput
      );

      if (!found) {
        return {
          ok: false,
          message:
            'No encontramos una cuenta con ese correo o número de control. Regístrate en la pestaña "Crear Cuenta de Alumno".',
        };
      }

      if (found.status === 'pending') {
        return {
          ok: false,
          message:
            'Tu docente ya registró tu Número de Control, pero aún debes crear tu contraseña en la pestaña "Crear Cuenta de Alumno".',
        };
      }

      if (found.password && found.password !== password) {
        return {
          ok: false,
          message: 'Contraseña incorrecta. Verifica tus datos.',
        };
      }

      setClassroom((prev) => ({
        ...prev,
        currentUserControlNumber: found.controlNumber,
      }));

      return {
        ok: true,
        message: `Sesión iniciada como ${found.fullName}.`,
      };
    },
    [classroom.students]
  );

  // Quick Demo Student Login
  const loginDemoStudent = useCallback(() => {
    setClassroom((prev) => {
      const hasDemo = prev.students.some((s) => s.controlNumber === '22120666');
      const nextStudents = hasDemo
        ? prev.students
        : [INITIAL_DEMO_STUDENTS[0], ...prev.students];
      return {
        ...prev,
        students: nextStudents,
        currentUserControlNumber: '22120666',
      };
    });
  }, []);

  const logoutStudent = useCallback(() => {
    setClassroom((prev) => ({
      ...prev,
      currentUserControlNumber: null,
    }));
  }, []);

  // Sync student progress (XP & Completed challenges) into teacher's table
  const syncStudentProgressToClassroom = useCallback(
    (controlNumber: string | null, completedCount: number, xp: number) => {
      if (!controlNumber) return;
      setClassroom((prev) => {
        const target = prev.students.find((s) => s.controlNumber === controlNumber);
        if (
          !target ||
          (target.completedChallengesCount === completedCount && target.xp === xp)
        ) {
          return prev;
        }
        return {
          ...prev,
          students: prev.students.map((s) =>
            s.controlNumber === controlNumber
              ? { ...s, completedChallengesCount: completedCount, xp }
              : s
          ),
        };
      });
    },
    []
  );

  return {
    classroom,
    currentStudent,
    enrollStudentByTeacher,
    bulkEnrollStudents,
    removeStudent,
    updateGroupSettings,
    registerStudentAccount,
    loginStudent,
    loginDemoStudent,
    logoutStudent,
    syncStudentProgressToClassroom,
  };
}
