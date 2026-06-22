import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  sendPasswordResetEmail,
} from 'firebase/auth';

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';

import { auth, db } from './firebaseConfig';

export async function registerUser(
  nome: string,
  cpf: string,
  dataNascimento: string,
  email: string,
  senha: string
) {
  const userCredential =
    await createUserWithEmailAndPassword(
      auth,
      email,
      senha
    );

  const uid = userCredential.user.uid;

  await setDoc(doc(db, 'usuarios', uid), {
    nome,
    cpf,
    dataNascimento,
    email,
    criadoEm: new Date(),
  });

  return userCredential.user;
}

export async function loginUser(
  email: string,
  senha: string
) {
  const userCredential =
    await signInWithEmailAndPassword(
      auth,
      email,
      senha
    );

  return userCredential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function deleteCurrentUser() {
  if (!auth.currentUser) {
    throw new Error('Usuário não está logado.');
  }

  const userId = auth.currentUser.uid;

  const consultasQuery = query(
    collection(db, 'consultas'),
    where('userId', '==', userId)
  );

  const consultasSnapshot = await getDocs(consultasQuery);

  const deletePromises = consultasSnapshot.docs.map((consultaDoc) =>
    deleteDoc(doc(db, 'consultas', consultaDoc.id))
  );

  await Promise.all(deletePromises);

  await deleteDoc(doc(db, 'usuarios', userId));

  await deleteUser(auth.currentUser);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(
    auth,
    email.trim().toLowerCase()
  );
}

export async function updateUserProfile(
  nome: string,
  dataNascimento: string
) {
  if (!auth.currentUser) {
    throw new Error('Usuário não está logado.');
  }

  await setDoc(
    doc(db, 'usuarios', auth.currentUser.uid),
    {
      nome,
      dataNascimento,
    },
    { merge: true }
  );
}