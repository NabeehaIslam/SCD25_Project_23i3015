const readline = require('readline');
const db = require('./db');
require('./events/logger'); // Initialize event logger

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Records
6. Sort Records
7. Export Data
8. View Vault Statistics
9. Exit
=====================
  `);
 rl.question('Choose option: ', ans => {
switch (ans.trim()) {
      case '1':
        rl.question('Enter name: ', name => {
          rl.question('Enter value: ', async value => {
            try {
              await db.addRecord({ name, value });
            } catch (err) {
              console.log('Error:', err.message);
            }
            menu();
          });
        });
        break;
        
      case '2':
        (async () => {
          try {
            const records = await db.listRecords();
            if (records.length === 0) console.log('No records found.');
            else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
          } catch (err) {
            console.log('Error:', err.message);
          }
          menu();
        })();
        break;
        
      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', async value => {
              try {
                const updated = await db.updateRecord(Number(id), name, value);
                console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              } catch (err) {
                console.log('Error:', err.message);
              }
              menu();
            });
          });
        });
        break;
        
      case '4':
        rl.question('Enter record ID to delete: ', async id => {
          try {
            const deleted = await db.deleteRecord(Number(id));
            console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          } catch (err) {
            console.log('Error:', err.message);
          }
          menu();
        });
        break;
        
      case '5':
        rl.question('Enter search keyword: ', async keyword => {
          try {
            const results = await db.searchRecords(keyword);
            if (results.length === 0) {
              console.log('No records found.');
            } else {
              console.log(`Found ${results.length} matching record(s):`);
              results.forEach((r, index) => {
                console.log(`${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`);
              });
            }
          } catch (err) {
            console.log('Error:', err.message);
          }
          menu();
        });
        break;
        
      case '6':
        rl.question('Choose field to sort by (name/date): ', sortBy => {
          if (sortBy !== 'name' && sortBy !== 'date') {
            console.log('❌ Invalid option. Please choose "name" or "date".');
            menu();
            return;
          }
          
          rl.question('Choose order (asc/desc): ', async order => {
            if (order !== 'asc' && order !== 'desc') {
              console.log('❌ Invalid option. Please choose "asc" or "desc".');
              menu();
              return;
            }
            
            try {
              const sorted = await db.sortRecords(sortBy, order);
              if (sorted.length === 0) {
                console.log('No records to sort.');
              } else {
                console.log('\nSorted Records:');
                sorted.forEach((r, index) => {
                  const date = new Date(r.id).toLocaleDateString();
                  console.log(`${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${date}`);
                });
              }
            } catch (err) {
              console.log('Error:', err.message);
            }
            menu();
          });
        });
        break;
        
      case '7':
        (async () => {
          try {
            const exportPath = await db.exportData();
            console.log('✅ Data exported successfully to export.txt');
            console.log(`📄 File location: ${exportPath}`);
          } catch (err) {
            console.log('❌ Error exporting data:', err.message);
          }
          menu();
        })();
        break;
        
      case '8':
        (async () => {
          try {
            const stats = await db.getVaultStatistics();
            
            console.log('\n');
            console.log('=================================');
            console.log('      Vault Statistics');
            console.log('=================================');
            
            if (stats.totalRecords === 0) {
              console.log('No records in vault.');
            } else {
              console.log(`Total Records: ${stats.totalRecords}`);
              const lastModified = stats.lastModified.toLocaleString();
              console.log(`Last Modified: ${lastModified}`);
              console.log(`Longest Name: ${stats.longestName} (${stats.longestNameLength} characters)`);
              const earliestDate = stats.earliestRecord.toLocaleDateString();
              console.log(`Earliest Record: ${earliestDate}`);
              const latestDate = stats.latestRecord.toLocaleDateString();
              console.log(`Latest Record: ${latestDate}`);
            }
            
            console.log('=================================\n');
          } catch (err) {
            console.log('Error:', err.message);
          }
          menu();
        })();
        break;
        
      case '9':
        console.log('👋 Exiting NodeVault...');
        rl.close();
	 process.exit(0);
        break;
        
      default:
        console.log('❌ Invalid option. Please choose 1-9.');
        menu();
  }
  });
}
menu();
