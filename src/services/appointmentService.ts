import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import { auth, db } from './firebaseConfig';

const LIMITE_CONSULTAS_ATIVAS = 3;

export async function createAppointment(
  especialidade: string,
  medico: string,
  data: string,
  horario: string
) {
  if (!auth.currentUser) {
    throw new Error('Usuário não está logado.');
  }

  const userId = auth.currentUser.uid;

  const consultaHorarioQuery = query(
    collection(db, 'consultas'),
    where('medico', '==', medico),
    where('data', '==', data),
    where('horario', '==', horario),
    where('status', '==', 'agendada')
  );

  const consultaHorarioSnapshot = await getDocs(consultaHorarioQuery);

  if (!consultaHorarioSnapshot.empty) {
    throw new Error(
      'Este horário acabou de ser ocupado. Escolha outro horário.'
    );
  }

  const consultasUsuarioQuery = query(
    collection(db, 'consultas'),
    where('userId', '==', userId),
    where('status', '==', 'agendada')
  );

  const consultasUsuarioSnapshot = await getDocs(consultasUsuarioQuery);

  if (consultasUsuarioSnapshot.size >= LIMITE_CONSULTAS_ATIVAS) {
    throw new Error(
      'Você já possui 3 consultas agendadas. Cancele uma consulta antes de marcar outra.'
    );
  }

  const consultaMesmoDia = consultasUsuarioSnapshot.docs.some((documento) => {
    const consulta = documento.data();
    return consulta.data === data;
  });

  if (consultaMesmoDia) {
    throw new Error(
      'Você já possui uma consulta agendada para esta data.'
    );
  }

  await addDoc(collection(db, 'consultas'), {
    userId,
    userEmail: auth.currentUser.email,
    especialidade,
    medico,
    data,
    horario,
    status: 'agendada',
    criadoEm: serverTimestamp(),
  });
}

export async function getMyAppointments() {
  if (!auth.currentUser) {
    throw new Error('Usuário não está logado.');
  }

  const consultaQuery = query(
    collection(db, 'consultas'),
    where('userId', '==', auth.currentUser.uid),
    where('status', '==', 'agendada')
  );

  const snapshot = await getDocs(consultaQuery);

  return snapshot.docs.map((documento) => ({
    id: documento.id,
    ...documento.data(),
  }));
}

export async function cancelAppointment(consultaId: string) {
  await updateDoc(doc(db, 'consultas', consultaId), {
    status: 'cancelada',
    canceladoEm: serverTimestamp(),
  });
}

export async function getUnavailableHours(
  especialidade: string,
  medico: string,
  data: string
) {
  const consultaQuery = query(
    collection(db, 'consultas'),
    where('especialidade', '==', especialidade),
    where('medico', '==', medico),
    where('data', '==', data),
    where('status', '==', 'agendada')
  );

  const snapshot = await getDocs(consultaQuery);

  return snapshot.docs.map((documento) => documento.data().horario);
}

export async function getFullDates(
  especialidade: string,
  medico: string,
  datasDisponiveis: string[],
  horariosDisponiveis: string[]
) {
  const datasLotadas: string[] = [];

  for (const data of datasDisponiveis) {
    const horariosOcupados = await getUnavailableHours(
      especialidade,
      medico,
      data
    );

    const todosHorariosOcupados = horariosDisponiveis.every((horario) =>
      horariosOcupados.includes(horario)
    );

    if (todosHorariosOcupados) {
      datasLotadas.push(data);
    }
  }

  return datasLotadas;
}