// src/components/ImportCSV.js
import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { pick, types, keepLocalCopy } from '@react-native-documents/picker';
import RNFS from 'react-native-fs';
import Papa from 'papaparse';
import db from '../database/db';

const isEmail = email => !!(email || '').toString().match(/^\S+@\S+\.\S+$/);

const normalizeRow = rawRow => {
  const lower = {};
  Object.keys(rawRow || {}).forEach(k => {
    lower[k.toLowerCase().trim()] = rawRow[k];
  });

  const name = lower['user_name'] || lower['name'] || '';
  const email = lower['user_email'] || lower['email'] || '';
  const address = lower['user_address'] || lower['address'] || '';

  return {
    user_name: (name || '').toString().trim(),
    user_email: (email || '').toString().trim().toLowerCase(),
    user_address: (address || '').toString().trim(),
  };
};

const chunk = (arr, size) => {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
};

export default function ImportCSV({ onImportComplete }) {
  const [loading, setLoading] = useState(false);

  const handlePick = async () => {
    try {
      setLoading(true);

      const picked = await pick({
        type: [types.plainText, types.csv, types.allFiles],
        allowMultiSelection: false,
        mode: 'import',
        allowVirtualFiles: true,
      });

      const file = Array.isArray(picked) ? picked[0] : picked;
      if (!file || !file.uri) {
        throw new Error('No file selected');
      }

      const copyResult = await keepLocalCopy({
        destination: 'cachesDirectory',
        files: [{ uri: file.uri, fileName: file.name || 'import.csv' }],
      });

      if (!copyResult || !copyResult[0] || copyResult[0].status !== 'success') {
        throw new Error(
          'Could not copy file locally: ' + JSON.stringify(copyResult),
        );
      }

      const localUri = copyResult[0].localUri;
      if (!localUri) throw new Error('Local URI not available');

      const path = localUri.startsWith('file://')
        ? localUri.replace('file://', '')
        : localUri;
      const content = await RNFS.readFile(path, 'utf8');

      const parsed = Papa.parse(content, {
        header: true,
        skipEmptyLines: true,
      });
      if (parsed.errors && parsed.errors.length) {
        console.warn(
          'CSV parse warnings (first few):',
          parsed.errors.slice(0, 5),
        );
      }

      const mapped = (parsed.data || [])
        .map(normalizeRow)
        .filter(r => isEmail(r.user_email));
      if (mapped.length === 0) {
        Alert.alert(
          'Import',
          'No valid rows found (check headers and email values).',
        );
        setLoading(false);
        return;
      }

      const chunks = chunk(mapped, 250);
      let inserted = 0;
      let skipped = 0;

      for (const c of chunks) {
        await new Promise((resolve, reject) => {
          db.transaction(
            tx => {
              c.forEach(row => {
                tx.executeSql(
                  'INSERT OR IGNORE INTO table_user(user_name, user_email, user_address) VALUES(?,?,?);',
                  [row.user_name, row.user_email, row.user_address],
                  (t, res) => {
                    if (res.rowsAffected === 1) inserted += 1;
                    else skipped += 1;
                  },
                  (t, err) => {
                    console.warn('Insert error for row', row, err);
                  },
                );
              });
            },
            txErr => {
              console.warn('transaction error', txErr);
              reject(txErr);
            },
            () => resolve(),
          );
        });
      }

      Alert.alert(
        'Import finished',
        `Imported: ${inserted}\nSkipped (duplicates/invalid): ${skipped}`,
      );
      onImportComplete && onImportComplete();
    } catch (err) {
      console.error('Import Error', err);
      if (err && err.code === 'OPERATION_CANCELED') {
      } else {
        Alert.alert('Error', err.message || 'Import failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handlePick}
        disabled={loading}
        style={styles.button}
      >
        {loading ? (
          <ActivityIndicator />
        ) : (
          <Text style={styles.buttonText}>Import CSV</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 8, width: '100%', alignItems: 'center' },
  button: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 8,
    width: '60%',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
