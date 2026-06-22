import React, { useState } from 'react';

import {
  Alert,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../services/firebaseConfig';

import {
  loginUser,
  resetPassword,
} from '../services/authService';

import { useTheme } from '../contexts/ThemeContext';

function validarEmail(email: string) {
  const emailLimpo = email.trim();
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return regexEmail.test(emailLimpo);
}

export default function LoginScreen({ navigation }: any) {
  const { colors } = useTheme();
  const styles = createStyles(colors);

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function handleLogin() {
    try {
      const emailFormatado = email.trim().toLowerCase();

      if (!emailFormatado || !senha) {
        Alert.alert('Atenção', 'Preencha e-mail e senha.');
        return;
      }

      if (!validarEmail(emailFormatado)) {
        Alert.alert('E-mail inválido', 'Digite um endereço de e-mail válido.');
        return;
      }

      await loginUser(emailFormatado, senha);

      if (!auth.currentUser) {
        Alert.alert('Erro', 'Não foi possível identificar o usuário.');
        return;
      }

      const usuarioRef = doc(db, 'usuarios', auth.currentUser.uid);
      const usuarioSnap = await getDoc(usuarioRef);

      if (usuarioSnap.exists()) {
        const dadosUsuario = usuarioSnap.data();

        if (dadosUsuario.tipo === 'admin') {
          navigation.navigate('AdminDashboard');
          return;
        }
      }

      navigation.navigate('Dashboard');
    } catch (error: any) {
      Alert.alert(
        'Erro ao entrar',
        'E-mail ou senha inválidos.'
      );
    }
  }

  async function handleResetPassword() {
    try {
      const emailFormatado = email.trim().toLowerCase();

      if (!emailFormatado) {
        Alert.alert(
          'Informe seu e-mail',
          'Digite seu e-mail no campo acima para recuperar sua senha.'
        );
        return;
      }

      if (!validarEmail(emailFormatado)) {
        Alert.alert('E-mail inválido', 'Digite um endereço de e-mail válido.');
        return;
      }

      await resetPassword(emailFormatado);

      Alert.alert(
        'E-mail enviado',
        'Enviamos um link de recuperação de senha para o seu e-mail.'
      );
    } catch (error: any) {
      Alert.alert(
        'Erro',
        'Não foi possível enviar o e-mail de recuperação.'
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoBox}>
          <Text style={styles.logoLetter}>✚</Text>
        </View>

        <Text style={styles.logoText}>MedLink</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Bem-vindo de volta</Text>

        <Text style={styles.subtitle}>
          Faça login para acessar suas consultas
        </Text>

        <Text style={styles.label}>E-mail</Text>

        <TextInput
          placeholder="seu@email.com"
          placeholderTextColor={colors.subtitle}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Senha</Text>

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="••••••••"
            placeholderTextColor={colors.subtitle}
            style={styles.passwordInput}
            secureTextEntry={!mostrarSenha}
            value={senha}
            onChangeText={setSenha}
          />

          <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
            <Ionicons
              name={mostrarSenha ? 'eye-off' : 'eye'}
              size={24}
              color={colors.subtitle}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleResetPassword}>
          <Text style={styles.forgotPassword}>
            Esqueci minha senha
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
        >
          <Text style={styles.loginButtonText}>
            Entrar
          </Text>
        </TouchableOpacity>

        <View style={styles.separator}>
          <View style={styles.line} />
          <Text style={styles.or}>Ou</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.registerText}>
            Não tem conta? Criar conta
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
    </SafeAreaView>
  );
}

function createStyles(colors: any) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      justifyContent: 'center',
      padding: 20,
    },

    logoContainer: {
      alignItems: 'center',
      marginBottom: 30,
    },

    logoBox: {
      width: 80,
      height: 80,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },

    logoLetter: {
      color: '#FFFFFF',
      fontSize: 38,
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
      marginBottom: 10,
    },

    subtitle: {
      fontSize: 18,
      color: colors.subtitle,
      marginBottom: 25,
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

    forgotPassword: {
      color: colors.primary,
      textAlign: 'right',
      marginTop: 15,
      marginBottom: 20,
      fontSize: 15,
      fontWeight: '600',
    },

    loginButton: {
      backgroundColor: colors.primary,
      padding: 16,
      borderRadius: 12,
      alignItems: 'center',
    },

    loginButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
    },

    separator: {
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 25,
    },

    line: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },

    or: {
      marginHorizontal: 10,
      color: colors.subtitle,
    },

    registerText: {
      textAlign: 'center',
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },

    backButton: {
      marginTop: 20,
      alignItems: 'center',
    },

    backButtonText: {
      color: colors.subtitle,
    },
  });
}