import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { openDatabase } from 'react-native-sqlite-storage';
import ImportCSV from './ImportCSV';

let db = openDatabase({ name: 'usersData.db' });

const ListScreen = () => {
  const navigation = useNavigation();
  const [userList, setUserList] = useState([]);
  const isFocused = useIsFocused();

  const getData = () => {
    db.transaction(txn => {
      txn.executeSql('SELECT * FROM table_user', [], (tx, res) => {
        let temp = [];
        for (let i = 0; i < res.rows.length; ++i) {
          console.log(res.rows.item(i));
          temp.push(res.rows.item(i));
        }
        setUserList(temp);
      });
    });
  };

  useEffect(() => {
    getData();
  }, [isFocused]);

  const deleteUser = id => {
    db.transaction(txn => {
      txn.executeSql(
        'DELETE FROM table_user where user_id=?',
        [id],
        (tx, res) => {
          getData();
        },
      );
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>User List Screen</Text>
      <FlatList
        data={userList}
        renderItem={({ item, index }) => {
          return (
            <TouchableOpacity style={styles.userItem} onPress={() => { navigation.navigate('detailUser', { user: item }) }}  >
              <Text>{'Name: ' + item.user_name}</Text>
              <Text>{'Email: ' + item.user_email}</Text>
              <Text>{'Address: ' + item.user_address}</Text>
              <View style={styles.downView}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('UpdateUser', {
                      data: {
                        name: item.user_name,
                        email: item.user_email,
                        address: item.user_address,
                        id: item.user_id,
                      },
                    })
                  }
                  style={styles.edit}
                >
                  <Text style={styles.button}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.delete}
                  onPress={() => {
                    deleteUser(item.user_id);
                  }}
                >
                  <Text style={styles.button}>Delete</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        }}
      />
      <TouchableOpacity
        style={styles.addUser}
        onPress={() => navigation.navigate('AddNewUser')}
      >
        <Text style={styles.button}>Add a new User</Text>
      </TouchableOpacity>

      <ImportCSV onImportComplete={getData} />

      <TouchableOpacity
        style={styles.addUser}
        onPress={() => navigation.navigate('AddJob')}
      >
        <Text style={styles.button}>Add a new Job</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 20,
    fontWeight: '600',
  },
  userItem: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 10,
  },
  downView: {
    width: '100%',
    backgroundColor: '#f2f2f2f2',
    justifyContent: 'space-evenly',
    flexDirection: 'row',
    marginTop: 10,
    alignItems: 'center',
  },
  edit: {
    padding: 10,
    backgroundColor: '#1b456fff',
    margin: 10,
    borderRadius: 10,
  },
  delete: {
    padding: 10,
    backgroundColor: '#dd2525ff',
    margin: 10,
    borderRadius: 10,
  },
  button: {
    color: '#fff',
    fontWeight: 'bold',
  },
  addUser: {
    backgroundColor: '#09a426ff',
    width: '100%',
    borderRadius: 20,
    margin: 20,
    padding: 10,
    alignItems: 'center',
  },
});
