const fileDB = require('./file');
const recordUtils = require('./record');
const vaultEvents = require('../events');

function createBackup() {
  const fs = require('fs');
  const path = require('path');
  
  // Create backups directory if it doesn't exist
  const backupDir = path.join(__dirname, '..', 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }
  
  // Get current date and time for filename
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  // Format: backup_2025-11-04_15-22-10.json
  const filename = `backup_${year}-${month}-${day}_${hours}-${minutes}-${seconds}.json`;
  const backupPath = path.join(backupDir, filename);
  
  // Read current vault data
  const data = fileDB.readDB();
  
  // Write backup file
  fs.writeFileSync(backupPath, JSON.stringify(data, null, 2), 'utf8');
  
  console.log(`💾 Backup created: ${filename}`);
  
  return backupPath;
}

function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const data = fileDB.readDB();
  const newRecord = { id: recordUtils.generateId(), name, value };
  data.push(newRecord);
  fileDB.writeDB(data);
  vaultEvents.emit('recordAdded', newRecord);

 // Create automatic backup after adding record
  createBackup();

  return newRecord;
}

function listRecords() {
  return fileDB.readDB();
}

function updateRecord(id, newName, newValue) {
  const data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  record.name = newName;
  record.value = newValue;
  fileDB.writeDB(data);
  vaultEvents.emit('recordUpdated', record);
  return record;
}

function deleteRecord(id) {
  let data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  data = data.filter(r => r.id !== id);
  fileDB.writeDB(data);
  vaultEvents.emit('recordDeleted', record);

 // Create automatic backup after adding record
  createBackup();
  return record;
}

function searchRecords(keyword) {
  // Get all records from database
  const data = fileDB.readDB();
  
  // Convert search keyword to lowercase for case-insensitive search
  const searchTerm = keyword.toLowerCase();
  
  // Filter records where name or id contains the search term
  const results = data.filter(record => {
    // Convert record name to lowercase and check if it includes search term
    const nameMatch = record.name.toLowerCase().includes(searchTerm);
    
    // Convert record id to string and check if it includes search term
    const idMatch = record.id.toString().includes(searchTerm);
    
    // Return true if either name or id matches
    return nameMatch || idMatch;
  });
  
  return results;
}

function sortRecords(sortBy, order) {
  // Get all records from database (but don't modify the actual file)
  const data = fileDB.readDB();
  
  // Create a copy of the data so we don't modify the original
  const sortedData = [...data];
  
  // Sort based on the field chosen by user
  if (sortBy === 'name') {
    // Sort by name alphabetically
    sortedData.sort((a, b) => {
      // Convert names to lowercase for proper comparison
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      
      // Compare names
      if (nameA < nameB) return order === 'asc' ? -1 : 1;
      if (nameA > nameB) return order === 'asc' ? 1 : -1;
      return 0;
    });
  } else if (sortBy === 'date') {
    // Sort by creation date (ID is timestamp, so we can use it)
    sortedData.sort((a, b) => {
      if (order === 'asc') {
        return a.id - b.id; // Ascending: oldest first
      } else {
        return b.id - a.id; // Descending: newest first
      }
    });
  }
  
  return sortedData;
}

function exportData() {
  // Get all records from database
  const data = fileDB.readDB();
  
  // Get current date and time for the header
  const now = new Date();
  const exportDate = now.toLocaleDateString();
  const exportTime = now.toLocaleTimeString();
  
  // Build the export file content
  let content = '';
  
  // Header section
  content += '=================================================\n';
  content += '           NODEVAULT DATA EXPORT\n';
  content += '=================================================\n';
  content += `File Name: export.txt\n`;
  content += `Export Date: ${exportDate}\n`;
  content += `Export Time: ${exportTime}\n`;
  content += `Total Records: ${data.length}\n`;
  content += '=================================================\n\n';
  
  // Records section
  if (data.length === 0) {
    content += 'No records found in the vault.\n';
  } else {
    content += 'RECORDS:\n';
    content += '-------------------------------------------------\n\n';
    
    // Add each record
    data.forEach((record, index) => {
      const createdDate = new Date(record.id).toLocaleString();
      content += `Record #${index + 1}\n`;
      content += `  ID: ${record.id}\n`;
      content += `  Name: ${record.name}\n`;
      content += `  Value: ${record.value}\n`;
      content += `  Created: ${createdDate}\n`;
      content += '\n';
    });
  }
  
  // Footer
  content += '-------------------------------------------------\n';
  content += 'End of Export\n';
  
  // Write to export.txt file in project root directory
  const fs = require('fs');
  const path = require('path');
  const exportPath = path.join(__dirname, '..', 'export.txt');
  
  fs.writeFileSync(exportPath, content, 'utf8');
  
  return exportPath;
}

function getVaultStatistics() {
  const fs = require('fs');
  const path = require('path');
  
  // Get all records from database
  const data = fileDB.readDB();
  
  // Initialize statistics object
  const stats = {
    totalRecords: data.length,
    lastModified: null,
    longestName: null,
    longestNameLength: 0,
    earliestRecord: null,
    latestRecord: null
  };
  
  // If no records exist, return empty stats
  if (data.length === 0) {
    return stats;
  }
  
  // Get last modified time of vault.json file
  const dbFilePath = path.join(__dirname, '..', 'data', 'vault.json');
  const fileStats = fs.statSync(dbFilePath);
  stats.lastModified = fileStats.mtime;
  
  // Find longest name
  data.forEach(record => {
    if (record.name.length > stats.longestNameLength) {
      stats.longestName = record.name;
      stats.longestNameLength = record.name.length;
    }
  });
  
  // Sort records by creation date (ID is timestamp)
  const sortedByDate = [...data].sort((a, b) => a.id - b.id);
  
  // Earliest record (smallest ID/timestamp)
  stats.earliestRecord = new Date(sortedByDate[0].id);
  
  // Latest record (largest ID/timestamp)
  stats.latestRecord = new Date(sortedByDate[sortedByDate.length - 1].id);
  
  return stats;
}

module.exports = { addRecord, listRecords, updateRecord, deleteRecord, searchRecords, sortRecords, exportData, getVaultStatistics };


