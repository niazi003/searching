// App.tsx
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';

import ProductList from './components/ProductList';
import APIs from './components/APIs';
import AddNewUser from './components/addNewUser';
import ListScreen from './components/listScreen';
import UpdateUser from './components/updateUser';
import detailUser from './components/detailUser';
import AddJob from './components/AddJob';
import { initDB } from './database/db';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const UserStack = () => {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Stack.Navigator initialRouteName="List">
      <Stack.Screen
        name="List"
        component={ListScreen}
        options={{ title: 'User List' }}
      />
      <Stack.Screen
        name="AddNewUser"
        component={AddNewUser}
        options={{ title: 'Add User' }}
      />
      <Stack.Screen
        name="UpdateUser"
        component={UpdateUser}
        options={{ title: 'Update User' }}
      />
      <Stack.Screen
        name="detailUser"
        component={detailUser}
        options={{ title: 'Detail User' }}
      />
      <Stack.Screen
        name="AddJob"
        component={AddJob}
        options={{ title: 'Add Job' }}
      />
    </Stack.Navigator>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          initialRouteName="Users"
          screenOptions={{ headerShown: false, tabBarIconStyle: { display: "none" } }}
        >
          <Tab.Screen name="Products" component={ProductList} />
          <Tab.Screen name="APIs" component={APIs} />
          <Tab.Screen name="Users" component={UserStack} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
