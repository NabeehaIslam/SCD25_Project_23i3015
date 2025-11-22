const fileDB = require('./file');
const recordUtils = require('./record');
const vaultEvents = require('../events');

function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const data = fileDB.readDB();
  const newRecord = { id: recordUtils.generateId(), name, value };
  data.push(newRecord);
  fileDB.writeDB(data);
  vaultEvents.emit('recordAdded', newRecord);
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
  return record;
}

module.exports = { addRecord, listRecords, updateRecord, deleteRecord, searchRecords };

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
