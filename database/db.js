import { openDatabase } from 'react-native-sqlite-storage';

const db = openDatabase({ name: 'usersData.db', location: 'default' });

export const initDB = () => {
  db.transaction(txn => {
    txn.executeSql('PRAGMA foreign_keys=ON;');
    txn.executeSql(
      'CREATE TABLE IF NOT EXISTS table_user(user_id INTEGER PRIMARY KEY AUTOINCREMENT, user_name TEXT, user_email TEXT UNIQUE, user_address TEXT);',
      [],
      ()=> console.log('table_user created and ready'),
      error =>{
        console.log('creating table error', error);
        return false;
      }
    );

    txn.executeSql(
      `CREATE TABLE IF NOT EXISTS jobs(job_id INTEGER PRIMARY KEY AUTOINCREMENT, 
      user_id INTEGER NOT NULL, 
      job_description TEXT, created_at DATETIME DEFAULT (strftime('%Y-%m-%d %H:%M:%f', 'now', 'localtime')),
      FOREIGN KEY(user_id) REFERENCES table_user(user_id) ON DELETE CASCADE
      );`,
      [],
      ()=> console.log('jobs created and ready'),
      error =>{
        console.log('creating table error', error);
        return false;
      }
    );

  });
};

export default db;