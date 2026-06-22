import React, { useState } from 'react';

import {
  Alert,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import MaskInput from 'react-native-mask-input';

import { registerUser } from '../services/authService';
import { useTheme } from '../contexts/ThemeContext';

const cpfMask = [
  /\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '.', /\d/, /\d/, /\d/, '-', /\d/, /\d/,
];

const dateMask = [
  /\d/, /\d/, '/', /\d/, /\d/, '/', /\d/, /\d/, /\d/, /\d/,
];

function validarCPF(cpf: string) {
  const cpfLimpo = cpf.replace(/\D/g, '');

  if (cpfLimpo.length !== 11) return false;
  if (/^(\d)\1+$/.test(cpfLimpo)) return false;

  let soma = 0;

  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpfLimpo.charAt(i), 10) * (10 - i);
  }

  let resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) resto = 0;

  if (resto !== parseInt(cpfLimpo.charAt(9), 10)) return false;

  soma = 0;

  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpfLimpo.charAt(i), 10) * (11 - i);
  }

  resto = (soma * 10) % 11;

  if (resto === 10 || resto === 11) resto = 0;

  return resto === parseInt(cpfLimpo.charAt(10), 10);
}

function validarNomeCompleto(nome: string) {
  const nomeLimpo = nome.trim().replace(/\s+/g, ' ');
  const partesNome = nomeLimpo.split(' ');

  return nomeLimpo.length >= 6 && partesNome.length >= 2;
}

function validarEmail(email: string) {
  const emailLimpo = email.trim();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regexEmail.test(emailLimpo);
}

function validarSenha(senha: string) {
  const temLetra = /[A-Za-zÀ-ÿ]/.test(senha);
  const temNumero = /\d/.test(senha);

  return senha.length >= 6 && temLetra && temNumero;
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

export default function RegisterScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

  async function handleRegister() {
    try {
      const nomeFormatado = nome.trim().replace(/\s+/g, ' ');
      const emailFormatado = email.trim().toLowerCase();

      if (
        !nomeFormatado ||
        !cpf ||
        !dataNascimento ||
        !emailFormatado ||
        !senha ||
        !confirmarSenha
      ) {
        Alert.alert('Atenção', 'Preencha todos os campos.');
        return;
      }

      if (!validarNomeCompleto(nomeFormatado)) {
        Alert.alert(
          'Nome inválido',
          'Digite seu nome completo, com nome e sobrenome.'
        );
        return;
      }

      if (!validarCPF(cpf)) {
        Alert.alert(
          'CPF inválido',
          'Digite um CPF válido para continuar.'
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

      if (!validarEmail(emailFormatado)) {
        Alert.alert(
          'E-mail inválido',
          'Digite um endereço de e-mail válido.'
        );
        return;
      }

      if (!validarSenha(senha)) {
        Alert.alert(
          'Senha inválida',
          'A senha deve ter pelo menos 6 caracteres, contendo letras e números.'
        );
        return;
      }

      if (senha !== confirmarSenha) {
        Alert.alert('Erro', 'As senhas não coincidem.');
        return;
      }

      await registerUser(
        nomeFormatado,
        cpf,
        dataNascimento,
        emailFormatado,
        senha
      );

      Alert.alert('Sucesso', 'Conta criada com sucesso!');

      navigation.navigate('Dashboard');
    } catch (error: any) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert(
          'E-mail já cadastrado',
          'Já existe uma conta utilizando este e-mail.'
        );
        return;
      }

      if (error.code === 'auth/invalid-email') {
        Alert.alert(
          'E-mail inválido',
          'Digite um endereço de e-mail válido.'
        );
        return;
      }

      if (error.code === 'auth/weak-password') {
        Alert.alert(
          'Senha fraca',
          'A senha deve possuir pelo menos 6 caracteres.'
        );
        return;
      }

      Alert.alert(
        'Erro ao criar conta',
        'Ocorreu um erro inesperado.'
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLetter}>✚</Text>
          </View>

          <Text style={styles.logoText}>MedLink</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Criar conta</Text>

          <Text style={styles.subtitle}>
            Preencha seus dados para agendar consultas
          </Text>

          <Text style={styles.label}>Nome completo</Text>
          <TextInput
            placeholder="João Silva"
            placeholderTextColor={colors.subtitle}
            style={styles.input}
            value={nome}
            onChangeText={setNome}
          />

          <Text style={styles.label}>CPF</Text>
          <MaskInput
            placeholder="123.456.789-00"
            placeholderTextColor={colors.subtitle}
            style={styles.input}
            value={cpf}
            onChangeText={(masked) => setCpf(masked)}
            mask={cpfMask}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Data de nascimento</Text>
          <MaskInput
            placeholder="dd/mm/aaaa"
            placeholderTextColor={colors.subtitle}
            style={styles.input}
            value={dataNascimento}
            onChangeText={(masked) => setDataNascimento(masked)}
            mask={dateMask}
            keyboardType="numeric"
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            placeholder="seu@email.com"
            placeholderTextColor={colors.subtitle}
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Senha</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Ex: saude123"
              placeholderTextColor={colors.subtitle}
              style={styles.passwordInput}
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!mostrarSenha}
            />

            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
              <Ionicons
                name={mostrarSenha ? 'eye-off' : 'eye'}
                size={24}
                color={colors.subtitle}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.helperText}>
            Mínimo 6 caracteres, com letras e números.
          </Text>

          <Text style={styles.label}>Confirmar senha</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              placeholder="Repita sua senha"
              placeholderTextColor={colors.subtitle}
              style={styles.passwordInput}
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
              secureTextEntry={!mostrarConfirmarSenha}
            />

            <TouchableOpacity
              onPress={() => setMostrarConfirmarSenha(!mostrarConfirmarSenha)}
            >
              <Ionicons
                name={mostrarConfirmarSenha ? 'eye-off' : 'eye'}
                size={24}
                color={colors.subtitle}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={handleRegister}
          >
            <Text style={styles.registerButtonText}>
              Criar Conta
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Já tem conta? Fazer login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.backButtonText}>
              Voltar para Home
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    scrollContent: {
      padding: 20,
      paddingBottom: 40,
    },

    logoContainer: {
      alignItems: 'center',
      marginTop: 20,
      marginBottom: 25,
    },

    logoBox: {
      width: 76,
      height: 76,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 10,
    },

    logoLetter: {
      color: '#FFFFFF',
      fontSize: 36,
      fontWeight: 'bold',
    },

    logoText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.text,
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 24,
    },

    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 8,
    },

    subtitle: {
      fontSize: 17,
      color: colors.subtitle,
      marginBottom: 24,
      lineHeight: 25,
    },

    label: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 8,
      marginTop: 10,
      color: colors.text,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 14,
      fontSize: 16,
      backgroundColor: colors.input,
      color: colors.text,
    },

    passwordContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      backgroundColor: colors.input,
      paddingHorizontal: 14,
    },

    passwordInput: {
      flex: 1,
      paddingVertical: 14,
      fontSize: 16,
      color: colors.text,
    },

    helperText: {
      fontSize: 13,
      color: colors.subtitle,
      marginTop: 7,
      marginBottom: 5,
    },

    registerButton: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginTop: 24,
    },

    registerButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },

    loginText: {
      textAlign: 'center',
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
      marginTop: 22,
    },

    backButton: {
      marginTop: 18,
      alignItems: 'center',
    },

    backButtonText: {
      color: colors.subtitle,
      fontSize: 15,
    },
  });
}