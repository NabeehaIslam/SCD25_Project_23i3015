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
          rl.question('Enter value: ', value => {
            db.addRecord({ name, value });
            console.log('✅ Record added successfully!');
            menu();
          });
        });
        break;

      case '2':
        const records = db.listRecords();
        if (records.length === 0) console.log('No records found.');
        else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        menu();
        break;

      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', value => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              menu();
            });
          });
        });
        break;

      case '4':
        rl.question('Enter record ID to delete: ', id => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          menu();
        });
        break;

	case '5':
        // Search Records functionality
        rl.question('Enter search keyword: ', keyword => {
          // Call the search function from db module
          const results = db.searchRecords(keyword);
          
          // Check if any records were found
          if (results.length === 0) {
            console.log('No records found.');
          } else {
            console.log(`Found ${results.length} matching record(s):`);
            // Display each matching record
            results.forEach((r, index) => {
              console.log(`${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`);
            });
          }
          menu();
        });
        break;
	
	case '6':
        // Sort Records functionality
        rl.question('Choose field to sort by (name/date): ', sortBy => {
          // Validate user input
          if (sortBy !== 'name' && sortBy !== 'date') {
            console.log('❌ Invalid option. Please choose "name" or "date".');
            menu();
            return;
          }
          
          rl.question('Choose order (asc/desc): ', order => {
            // Validate user input
            if (order !== 'asc' && order !== 'desc') {
              console.log('❌ Invalid option. Please choose "asc" or "desc".');
              menu();
              return;
            }
            
            // Get sorted records (doesn't modify the file)
            const sorted = db.sortRecords(sortBy, order);
            
            // Display sorted records
            if (sorted.length === 0) {
              console.log('No records to sort.');
            } else {
              console.log('\nSorted Records:');
              sorted.forEach((r, index) => {
                // Convert timestamp ID to readable date
                const date = new Date(r.id).toLocaleDateString();
                console.log(`${index + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${date}`);
              });
            }
            menu();
          });
        });
        break;
	case '7':
        // Export Data functionality
        try {
          const exportPath = db.exportData();
          console.log('✅ Data exported successfully to export.txt');
          console.log(`📄 File location: ${exportPath}`);
        } catch (err) {
          console.log('❌ Error exporting data:', err.message);
        }
        menu();
        break;
	case '8':
        // View Vault Statistics functionality
        const stats = db.getVaultStatistics();
        
        console.log('\n');
        console.log('=================================');
        console.log('      Vault Statistics');
        console.log('=================================');
        
        if (stats.totalRecords === 0) {
          console.log('No records in vault.');
        } else {
          console.log(`Total Records: ${stats.totalRecords}`);
          
          // Format last modified date
          const lastModified = stats.lastModified.toLocaleString();
          console.log(`Last Modified: ${lastModified}`);
          
          // Display longest name
          console.log(`Longest Name: ${stats.longestName} (${stats.longestNameLength} characters)`);
          
          // Format earliest record date
          const earliestDate = stats.earliestRecord.toLocaleDateString();
          console.log(`Earliest Record: ${earliestDate}`);
          
          // Format latest record date
          const latestDate = stats.latestRecord.toLocaleDateString();
          console.log(`Latest Record: ${latestDate}`);
        }
        
        console.log('=================================\n');
        menu();
        break;
      case '9':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        break;

      default:
        console.log('Invalid option.');
        menu();
    }
  });
}

menu();
