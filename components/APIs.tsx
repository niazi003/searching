import axios from 'axios';
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';

function APIs() {
  const [data, setData] = useState();
  const baseURL = 'https://jsonplaceholder.typicode.com';

  const getAPI = () => {
    axios({
      method: 'GET',
      url: `${baseURL}/posts`,
    }).then(res => setData(res.data));
  };

  const getAPI_By_ID = () => {
    axios({
      method: 'GET',
      url: `${baseURL}/posts/11`,
    }).then(res => setData([res.data]));
  };

  const post_ID = () => {
    axios({
      method: 'POST',
      url: `${baseURL}/posts`,
      data: JSON.stringify({
        id: 101,
        title: 'Hello Guys',
        body: 'Help, i am under the water, wbwwbwbwb',
      }),
    }).then(res => console.log(res));
  };

  const patchID = () => {
    axios({
      method: 'PATCH',
      url: `${baseURL}/posts/11`,
      data: JSON.stringify({
        title: 'Now its changed much better way',
      }),
    }).then(res => console.log(res));
  };

  const deleteID = () => {
    axios({
      method: 'DELETE',
      url: `${baseURL}/posts/11`,
    }).then(res => console.log(res));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>APIs</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#980909ff' }]} onPress={getAPI}>
          <Text style={styles.buttonText}>GET</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, { backgroundColor: '#ba8705ff' }]} onPress={getAPI_By_ID}>
          <Text style={styles.buttonText}>GET By ID</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, { backgroundColor: '#079207ff' }]} onPress={post_ID}>
          <Text style={styles.buttonText}>POST</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, { backgroundColor: '#00328fff' }]} onPress={patchID}>
          <Text style={styles.buttonText}>PATCH</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, { backgroundColor: '#000000ff' }]} onPress={deleteID}>
          <Text style={styles.buttonText}>DELETE</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        ListEmptyComponent={() => <Text style={styles.noData}>No Data</Text>}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemId}>ID: {item.id}</Text>
            <Text style={styles.itemTitle} numberOfLines={1}>
              title: {item.title}
            </Text>
            <Text style={styles.itemBody} numberOfLines={1}>
              body: {item.body}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  header: {
    textAlign: 'center',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  button: {
    margin: 10,
    borderRadius: 30,
    width: '50%',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    textAlign: 'center',
    margin: 20,
  },
  noData: {
    textAlign: 'center',
    marginTop: 20,
  },
  listItem: {
    paddingVertical: 6,
  },
  itemId: {
    textAlign: 'center',
  },
  itemTitle: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
  itemBody: {
    textAlign: 'center',
  },
});

export default APIs;
