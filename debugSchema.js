const mysql = require('mysql2');
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'eventhub'
});
db.connect(err => {
    if (err) {
        console.error('Connect error', err);
        process.exit(1);
    }
    db.query('SHOW CREATE TABLE events', (err, rows) => {
        if (err) {
            console.error('Show Create error', err);
            process.exit(1);
        }
        console.log(JSON.stringify(rows, null, 2));
        db.end();
    });
});
