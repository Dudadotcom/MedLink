import React, { useEffect, useState } from 'react';

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import MaskInput from 'react-native-mask-input';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';
import {
  logoutUser,
  deleteCurrentUser,
  updateUserProfile,
  resetPassword,
} from '../services/authService';

import { useTheme } from '../contexts/ThemeContext';

const dateMask = [
  /\d/, /\d/, '/', /\d/, /\d/, '/', /\d/, /\d/, /\d/, /\d/,
];

type Usuario = {
  nome?: string;
  email?: string;
  cpf?: string;
  dataNascimento?: string;
};

function validarNomeCompleto(nome: string) {
  const nomeLimpo = nome.trim().replace(/\s+/g, ' ');
  const partesNome = nomeLimpo.split(' ');

  return nomeLimpo.length >= 6 && partesNome.length >= 2;
}

function validarDataNascimento(data: string) {
  const partes = data.split('/');

  if (partes.length !== 3) return false;

  const dia = Number(partes[0]);
  const mes = Number(partes[1]);
  const ano = Number(partes[2]);

  if (!dia || !mes || !ano) return false;
  if (ano < 1900) return false;

  const dataNascimento = new Date(ano, mes - 1, dia);

  const dataValida =
    dataNascimento.getFullYear() === ano &&
    dataNascimento.getMonth() === mes - 1 &&
    dataNascimento.getDate() === dia;

  if (!dataValida) return false;

  const hoje = new Date();

  if (dataNascimento > hoje) return false;

  return true;
}

export default function ProfileScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [nome, setNome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');

  async function carregarUsuario() {
    try {
      if (!auth.currentUser) {
        Alert.alert('Erro', 'Usuário não está logado.');
        navigation.navigate('Login');
        return;
      }

      const usuarioRef = doc(db, 'usuarios', auth.currentUser.uid);
      const usuarioSnap = await getDoc(usuarioRef);

      if (usuarioSnap.exists()) {
        const dados = usuarioSnap.data() as Usuario;

        setUsuario(dados);
        setNome(dados.nome || '');
        setDataNascimento(dados.dataNascimento || '');
      } else {
        setUsuario({
          email: auth.currentUser.email || '',
        });
      }
    } catch (error: any) {
      Alert.alert(
        'Erro',
        'Não foi possível carregar os dados do perfil.'
      );
    } finally {
      setCarregando(false);
    }
  }

  async function handleSaveProfile() {
    try {
      const nomeFormatado = nome.trim().replace(/\s+/g, ' ');

      if (!nomeFormatado || !dataNascimento) {
        Alert.alert('Atenção', 'Preencha os campos editáveis.');
        return;
      }

      if (!validarNomeCompleto(nomeFormatado)) {
        Alert.alert(
          'Nome inválido',
          'Digite seu nome completo, com nome e sobrenome.'
        );
        return;
      }

      if (!validarDataNascimento(dataNascimento)) {
        Alert.alert(
          'Data inválida',
          'Digite uma data de nascimento válida.'
        );
        return;
      }

      setSalvando(true);

      await updateUserProfile(nomeFormatado, dataNascimento);

      setUsuario((dadosAtuais) => ({
        ...dadosAtuais,
        nome: nomeFormatado,
        dataNascimento,
      }));

      setNome(nomeFormatado);

      Alert.alert(
        'Perfil atualizado',
        'Seus dados foram salvos com sucesso.'
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        error.message || 'Não foi possível salvar as alterações.'
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleResetPassword() {
    try {
      const emailAtual = auth.currentUser?.email;

      if (!emailAtual) {
        Alert.alert(
          'Erro',
          'Nenhum e-mail encontrado para esta conta.'
        );
        return;
      }

      await resetPassword(emailAtual);

      Alert.alert(
        'E-mail enviado',
        'Foi enviado um link para redefinição de senha para seu e-mail.'
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        'Não foi possível enviar o e-mail de redefinição.'
      );
    }
  }

  async function handleLogout() {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que deseja sair?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
          await logoutUser();

          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
        });
        },
        },
      ]
    );
  }

  async function handleDeleteAccount() {
    Alert.alert(
      'Excluir conta',
      'Tem certeza que deseja excluir sua conta? Esta ação não poderá ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCurrentUser();

              Alert.alert(
                'Conta excluída',
                'Sua conta foi removida com sucesso.'
              );

              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            } catch (error: any) {
              Alert.alert(
                'Erro',
                error.message ||
                  'Não foi possível excluir a conta.'
              );
            }
          },
        },
      ]
    );
  }

  useEffect(() => {
    carregarUsuario();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>○</Text>

        <Text style={styles.title}>
          Meu Perfil
        </Text>

        <Text style={styles.subtitle}>
          Gerencie seus dados e sua conta
        </Text>
      </View>

      <View style={styles.card}>
        {carregando ? (
          <Text style={styles.loadingText}>
            Carregando dados...
          </Text>
        ) : (
          <>
            <View style={styles.infoGroup}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Nome completo"
                placeholderTextColor={colors.subtitle}
              />
            </View>

            <View style={styles.infoGroup}>
              <Text style={styles.label}>E-mail</Text>
              <Text style={styles.readOnlyValue}>
                {auth.currentUser?.email || usuario?.email || 'Não informado'}
              </Text>
              <Text style={styles.helperText}>
                O e-mail não pode ser alterado pelo aplicativo.
              </Text>
            </View>

            <View style={styles.infoGroup}>
              <Text style={styles.label}>CPF</Text>
              <Text style={styles.readOnlyValue}>
                {usuario?.cpf || 'Não informado'}
              </Text>
              <Text style={styles.helperText}>
                O CPF não pode ser alterado pelo aplicativo.
              </Text>
            </View>

            <View style={styles.infoGroup}>
              <Text style={styles.label}>Data de nascimento</Text>
              <MaskInput
                style={styles.input}
                value={dataNascimento}
                onChangeText={(masked) => setDataNascimento(masked)}
                mask={dateMask}
                keyboardType="numeric"
                placeholder="dd/mm/aaaa"
                placeholderTextColor={colors.subtitle}
              />
            </View>

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveProfile}
              disabled={salvando}
            >
              <Text style={styles.saveButtonText}>
                {salvando ? 'Salvando...' : 'Salvar Alterações'}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

    

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Conta
        </Text>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleResetPassword}
        >
          <Text style={styles.secondaryButtonText}>
            Alterar Senha
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutButtonText}>
            Sair da Conta
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.deleteButtonText}>
            Excluir Conta
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate('Dashboard')}
      >
        <Text style={styles.backText}>
          Voltar para Dashboard
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      alignItems: 'center',
      paddingTop: 70,
      paddingBottom: 25,
    },

    logo: {
      fontSize: 54,
      marginBottom: 8,
      color: colors.primary,
    },

    title: {
      fontSize: 34,
      fontWeight: 'bold',
      color: colors.text,
    },

    subtitle: {
      fontSize: 18,
      color: colors.subtitle,
      marginTop: 8,
      textAlign: 'center',
    },

    card: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 20,
      padding: 24,
    },

    loadingText: {
      fontSize: 16,
      color: colors.subtitle,
      textAlign: 'center',
    },

    infoGroup: {
      marginBottom: 18,
    },

    label: {
      fontSize: 15,
      color: colors.subtitle,
      marginBottom: 5,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      color: colors.text,
      backgroundColor: colors.input,
    },

    readOnlyValue: {
      fontSize: 18,
      color: colors.text,
      fontWeight: '600',
      backgroundColor: colors.input,
      padding: 14,
      borderRadius: 12,
    },

    helperText: {
      fontSize: 13,
      color: colors.subtitle,
      marginTop: 7,
    },

    sectionTitle: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 18,
    },

    saveButton: {
      backgroundColor: colors.primary,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 8,
    },

    saveButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },

    secondaryButton: {
      borderWidth: 1,
      borderColor: colors.primary,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      marginBottom: 12,
    },

    secondaryButtonText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: 'bold',
    },

    logoutButton: {
      backgroundColor: colors.primary,
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
      marginBottom: 12,
    },

    logoutButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },

    deleteButton: {
      borderWidth: 1,
      borderColor: '#DC2626',
      padding: 15,
      borderRadius: 12,
      alignItems: 'center',
    },

    deleteButtonText: {
      color: '#DC2626',
      fontSize: 16,
      fontWeight: 'bold',
    },

    backButton: {
      alignItems: 'center',
      marginTop: 5,
      marginBottom: 40,
    },

    backText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },
  });
}