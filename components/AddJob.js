import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import db from '../database/db';

const AddJob = ({ route }) => {
    const navigation = useNavigation();
    const fixedUserId = route.params?.userId || null;

    const [jobDesc, setJobDesc] = useState('');
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(fixedUserId || '');

    useEffect(() => {
        if (!fixedUserId) {
            db.transaction(txn => {
                txn.executeSql('SELECT user_id, user_name from table_user;', [],
                    (txn, res) => {
                        const out = [];
                        for (let i = 0; i < res.rows.length; ++i) {
                            out.push(res.rows.item(i));
                        }
                        setUsers(out);
                    }
                );
            });
        }
    }, [fixedUserId]);

    const saveJob = () => {
        const uid = fixedUserId || selectedUser;

        if (!uid) {
            Alert.alert('Error', 'Please select a user');
            return;
        }
        if (!jobDesc.trim()) {
            Alert.alert('Error', 'Please enter a job description');
            return;
        }
        db.transaction(tx => {
            tx.executeSql('INSERT INTO jobs(user_id, job_description) VALUES(?,?);',
                [uid, jobDesc],
                (txn, res) => {
                    if (res.rowsAffected > 0) {
                        Alert.alert('Success', 'Job Added successfully', [
                            {
                                text: 'OK',
                                onPress: () => navigation.goBack(),
                            },
                        ]);
                    } else {
                        Alert.alert("Error", 'Could not add Job');
                    }
                },
                (txn, err) => {
                    console.warn('insert job error', err);
                    Alert.alert('Error', 'Insert failed');
                },
            );
        });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Add Job</Text>
            {fixedUserId ? (
                <View style={styles.fixedUserBox}>
                    <Text style={styles.label}>User ID (fixed): {fixedUserId}</Text>
                </View>
            ) : (
                <View style={styles.pickerBox}>
                    <Text style={styles.label}>Select User: </Text>
                    <Picker selectedValue={selectedUser} onValueChange={setSelectedUser} style={styles.picker}>
                        <Picker.Item label="....Choose User...." value="" />
                        {users.map(u => (
                            <Picker.Item
                                key={u.user_id}
                                label={`${u.user_name} (ID: ${u.user_id})`}
                                value={u.user_id}
                            />
                        ))}
                    </Picker>
                </View>
            )}

            <TextInput
                style={styles.input}
                placeholder='Job description'
                value={jobDesc}
                onChangeText={setJobDesc}
                placeholderTextColor='#6e6e6e'
            />

            <TouchableOpacity style={styles.button} onPress={saveJob}>
                <Text style={styles.buttonText}>Save Job</Text>
            </TouchableOpacity>
        </View>
    );
};

export default AddJob;

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#fff' },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    label: { fontWeight: '600', marginBottom: 8 },
    fixedUserBox: {
        padding: 10,
        backgroundColor: '#f7f7f7',
        borderRadius: 8,
        marginBottom: 15,
    },
    pickerBox: { marginBottom: 15 },
    picker: { height: 50 },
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
    },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
});
