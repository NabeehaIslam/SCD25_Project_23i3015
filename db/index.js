const { connect } = require('./mongodb');
const recordUtils = require('./record');
const vaultEvents = require('../events');
const fs = require('fs');
const path = require('path');

async function createBackup() {
  const fs = require('fs');
  const path = require('path');
  
  const backupDir = path.join(__dirname, '..', 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }
  
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  const filename = `backup_${year}-${month}-${day}_${hours}-${minutes}-${seconds}.json`;
  const backupPath = path.join(backupDir, filename);
  
  // Read current data from MongoDB
  const collection = await connect();
  const data = await collection.find({}).toArray();
  
  // Write backup file
  fs.writeFileSync(backupPath, JSON.stringify(data, null, 2), 'utf8');
  
  console.log(`💾 Backup created: ${filename}`);
  
  return backupPath;
}

// Add record to MongoDB
async function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const collection = await connect();
  
  const newRecord = { 
    id: recordUtils.generateId(), 
    name, 
    value,
    createdAt: new Date()
  };
  
  await collection.insertOne(newRecord);
  vaultEvents.emit('recordAdded', newRecord);
  
  console.log('✅ Record added to MongoDB successfully!');
   await createBackup(); 
  
  return newRecord;
}

// List all records from MongoDB
async function listRecords() {
  const collection = await connect();
  const records = await collection.find({}).toArray();
  return records;
}

// Update record in MongoDB
async function updateRecord(id, newName, newValue) {
  const collection = await connect();
  
  const result = await collection.findOneAndUpdate(
    { id: id },
    { $set: { name: newName, value: newValue, updatedAt: new Date() } },
    { returnDocument: 'after' }
  );
  
  if (!result) return null;
  
  vaultEvents.emit('recordUpdated', result);
  console.log('✅ Record updated in MongoDB!');
  
  return result;
}

// Delete record from MongoDB
async function deleteRecord(id) {
  const collection = await connect();
  
  const record = await collection.findOne({ id: id });
  if (!record) return null;
  
  await collection.deleteOne({ id: id });
  vaultEvents.emit('recordDeleted', record);
  
  console.log('🗑️ Record deleted from MongoDB!');
    await createBackup(); 
  
  return record;
}

// Search records in MongoDB
async function searchRecords(keyword) {
  const collection = await connect();
  const searchTerm = keyword.toLowerCase();
  
  const records = await collection.find({
    $or: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { value: { $regex: searchTerm, $options: 'i' } }
    ]
  }).toArray();
  
  return records;
}

// Sort records from MongoDB
async function sortRecords(sortBy, order) {
  const collection = await connect();
  
  let sortField = sortBy === 'name' ? 'name' : 'id';
  let sortOrder = order === 'asc' ? 1 : -1;
  
  const records = await collection.find({}).sort({ [sortField]: sortOrder }).toArray();
  return records;
}

// Export data from MongoDB
async function exportData() {
  const collection = await connect();
  const data = await collection.find({}).toArray();
  
  const now = new Date();
  const exportDate = now.toLocaleDateString();
  const exportTime = now.toLocaleTimeString();
  
  let content = '';
  content += '=================================================\n';
  content += '           NODEVAULT DATA EXPORT\n';
  content += '=================================================\n';
  content += `File Name: export.txt\n`;
  content += `Export Date: ${exportDate}\n`;
  content += `Export Time: ${exportTime}\n`;
  content += `Total Records: ${data.length}\n`;
  content += `Database: MongoDB\n`;
  content += '=================================================\n\n';
  
  if (data.length === 0) {
    content += 'No records found in the vault.\n';
  } else {
    content += 'RECORDS:\n';
    content += '-------------------------------------------------\n\n';
    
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
  
  content += '-------------------------------------------------\n';
  content += 'End of Export\n';
  
  const exportPath = path.join(__dirname, '..', 'export.txt');
  fs.writeFileSync(exportPath, content, 'utf8');
  
  return exportPath;
}

// Get vault statistics from MongoDB
async function getVaultStatistics() {
  const collection = await connect();
  const data = await collection.find({}).toArray();
  
  const stats = {
    totalRecords: data.length,
    lastModified: new Date(),
    longestName: null,
    longestNameLength: 0,
    earliestRecord: null,
    latestRecord: null
  };
  
  if (data.length === 0) {
    return stats;
  }
  
  // Find longest name
  data.forEach(record => {
    if (record.name.length > stats.longestNameLength) {
      stats.longestName = record.name;
      stats.longestNameLength = record.name.length;
    }
  });
  
  // Sort by creation date
  const sortedByDate = [...data].sort((a, b) => a.id - b.id);
  stats.earliestRecord = new Date(sortedByDate[0].id);
  stats.latestRecord = new Date(sortedByDate[sortedByDate.length - 1].id);
  
  return stats;
}

module.exports = { 
  addRecord, 
  listRecords, 
  updateRecord, 
  deleteRecord, 
  searchRecords, 
  sortRecords, 
  exportData, 
  getVaultStatistics 
};
