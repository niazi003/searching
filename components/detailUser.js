import React, { useState, useCallback } from 'react';
import { View, Text, Alert, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import db from '../database/db';

const DetailUser = ({ route }) => {
    const navigation = useNavigation();
    const user = route.params?.user;
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchJobs = () => {
        if (!user || !user.user_id) {
            setJobs([]);
            return;
        }
        setLoading(true);
        db.transaction(txn => {
            txn.executeSql(
                'SELECT * FROM jobs WHERE user_id = ? ORDER BY created_at DESC;',
                [user.user_id],
                (txn, res) => {
                    const out = [];
                    for (let i = 0; i < res.rows.length; ++i) {
                        out.push(res.rows.item(i));
                    }
                    setJobs(out);
                    setLoading(false);
                },
                (txn, err) => {
                    console.warn('fetchJobs error', err);
                    setLoading(false);
                },
            );
        });
    };

    useFocusEffect(
        useCallback(() => {
            fetchJobs();
        }, [user?.user_id]),
    );

    const confirmDeleteJob = jobId => {
        Alert.alert('Delete Job', 'Are you sure you want to delete this job?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    db.transaction(txn => {
                        txn.executeSql('DELETE FROM jobs WHERE job_id = ?;',
                            [jobId],
                            (txn, res) => {
                                if (res.rowsAffected > 0) {
                                    fetchJobs();
                                }
                                else {
                                    Alert.alert('Notice', 'Job could not be deleted.');
                                }
                            },
                            (txn, err) => {
                                console.warn('delete job error', err);
                                Alert.alert('Error', 'Failed to delete job')
                            },
                        );
                    });
                },
            },
        ]);
    };

    const renderJob = ({ item }) => (
        <View style={styles.jobItem}>
            <View style={{ flex: 1 }}>
                <Text style={styles.jobDesc}>{item.job_description}</Text>
                <Text style={styles.jobMeta}>{item.created_at}</Text>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => { confirmDeleteJob(item.job_id) }}>
                <Text style={styles.deletText}>Delete</Text>
            </TouchableOpacity>
        </View>
    );

    if (!user) {
        return (
            <View style={styles.container}>
                <Text style={styles.title}>No user Selected</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>User Details</Text>

            <View style={styles.userCard}>
                <Text style={styles.userName}>{user.user_name}</Text>
                <Text>{user.user_email}</Text>
                <Text>{user.user_address}</Text>
            </View>
            <TouchableOpacity style={styles.addJobBtn} onPress={() => navigation.navigate('AddJob', { userId: user.user_id })}>
                <Text style={styles.addJobText}>Add Job for this user</Text>
            </TouchableOpacity>
            <Text style={styles.sectionTitle}>Jobs</Text>
            {loading ? (
                <ActivityIndicator />
            ) :
                (<FlatList
                    data={jobs}
                    keyExtractor={item => String(item.job_id)}
                    renderItem={renderJob}
                    ListEmptyComponent={<Text style={{ padding: 10 }}>No Jobs found</Text>}
                />
                )
            }
        </View>
    );
};
export default DetailUser;


const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
    userCard: { padding: 12, borderRadius: 8, backgroundColor: '#f7f7f7', marginBottom: 12 },
    userName: { fontSize: 18, fontWeight: '600' },
    sectionTitle: { fontSize: 18, fontWeight: '600', marginTop: 8, marginBottom: 6 },
    jobItem: {
        flexDirection: 'row',
        padding: 12,
        borderRadius: 8,
        backgroundColor: '#fff',
        borderColor: '#e0e0e0',
        borderWidth: 1,
        marginBottom: 8,
        alignItems: 'center',
    },
    jobDesc: { fontSize: 16, marginBottom: 4 },
    jobMeta: { fontSize: 12, color: '#666' },
    deleteBtn: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#dd2525ff',
        borderRadius: 8,
        marginLeft: 10,
    },
    deleteText: { color: '#fff', fontWeight: 'bold' },
    addJobBtn: {
        backgroundColor: '#007bff',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 8,
    },
    addJobText: { color: '#fff', fontWeight: 'bold' },
});