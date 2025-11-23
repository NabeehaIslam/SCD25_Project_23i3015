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
module.exports = { addRecord, listRecords, updateRecord, deleteRecord, searchRecords, sortRecords };


