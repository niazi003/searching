import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { openDatabase } from 'react-native-sqlite-storage';

let db = openDatabase({ name: 'usersData.db' });

const UpdateUser = ({ route }) => {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    setName(route.params.data.name);
    setEmail(route.params.data.email);
    setAddress(route.params.data.address);
  }, []);

  const updateData = () => {
    db.transaction(txn => {
      txn.executeSql(
        'UPDATE table_user set user_name=?, user_email=?, user_address=? where user_id=?',
        [name, email, address, route.params.data.id],
        (tx, res) => {
          navigation.goBack();
        },
      );
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Update User</Text>

      <TextInput
        style={styles.input}
        placeholder="Update Name"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#6e6e6eff"
      />

      <TextInput
        style={styles.input}
        placeholder="Update Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        placeholderTextColor="#6e6e6eff"
      />

      <TextInput
        style={styles.input}
        placeholder="Update Address"
        value={address}
        onChangeText={setAddress}
        placeholderTextColor="#6e6e6eff"
      />

      <TouchableOpacity style={styles.button} onPress={updateData}>
        <Text style={styles.buttonText}>Save Changes</Text>
      </TouchableOpacity>
    </View>
  );
};

export default UpdateUser;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
