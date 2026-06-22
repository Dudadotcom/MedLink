import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AdminAppointmentsScreen from '../screens/AdminAppointmentsScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminDoctorsScreen from '../screens/AdminDoctorsScreen';
import AdminPatientsScreen from '../screens/AdminPatientsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import MyAppointmentsScreen from '../screens/MyAppointmentsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ScheduleAppointmentScreen from '../screens/ScheduleAppointmentScreen';
import SplashScreen from '../screens/SplashScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen
          name="AdminAppointments"
          component={AdminAppointmentsScreen}
        />
        <Stack.Screen name="AdminDoctors" component={AdminDoctorsScreen} />
        <Stack.Screen name="AdminPatients" component={AdminPatientsScreen} />
        <Stack.Screen
          name="ScheduleAppointment"
          component={ScheduleAppointmentScreen}
        />
        <Stack.Screen
          name="MyAppointments"
          component={MyAppointmentsScreen}
        />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
