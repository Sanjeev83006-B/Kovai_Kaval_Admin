import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import PasswordResetSuccessScreen from '../screens/PasswordResetSuccessScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import NewsScreen from '../screens/NewsScreen';
import ReportsScreen from '../screens/ReportsScreen';
import OfficersScreen from '../screens/OfficersScreen';
import MenuScreen from '../screens/MenuScreen';
import NewPasswordScreen from '../screens/NewPasswordScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LocationMapScreen from '../screens/LocationMapScreen';
import CaseDetailScreen from '../screens/CaseDetailScreen';
import EmergencySOSScreen from '../screens/EmergencySOSScreen';
import ServicesScreen from '../screens/ServicesScreen';
import CyberFraudManagementView from '../screens/CyberFraudManagementView';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="AdminDashboard"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="NewPassword" component={NewPasswordScreen} />
        <Stack.Screen name="PasswordResetSuccess" component={PasswordResetSuccessScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen name="NewsDashboard" component={NewsScreen} />
        <Stack.Screen name="ReportsDashboard" component={ReportsScreen} />
        <Stack.Screen name="OfficersDashboard" component={OfficersScreen} />
        <Stack.Screen 
          name="Menu" 
          component={MenuScreen} 
          options={{
            presentation: 'transparentModal',
            animation: 'none',
          }}
        />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="LocationMap" component={LocationMapScreen} />
        <Stack.Screen name="CaseDetail" component={CaseDetailScreen} />
        <Stack.Screen name="EmergencySOS" component={EmergencySOSScreen} />
        <Stack.Screen name="Services" component={ServicesScreen} />
        <Stack.Screen name="CyberFraud" component={CyberFraudManagementView} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
