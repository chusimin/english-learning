const sequelize = require('./database');
const User = require('../models/User');
const Word = require('../models/Word');
const Battle = require('../models/Battle');
const Score = require('../models/Score');

// 同步数据库表结构
async function syncDatabase() {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synchronized successfully');
    
    // 初始化一些基础单词数据
    await initializeWords();
  } catch (error) {
    console.error('Error synchronizing database:', error);
  }
}

// 初始化基础单词数据
async function initializeWords() {
  const words = [
    { word: 'apple', meaning: '苹果', pronunciation: '/ˈæpl/', example: 'I eat an apple every day.', category: 'fruit' },
    { word: 'banana', meaning: '香蕉', pronunciation: '/bəˈnɑːnə/', example: 'Bananas are rich in potassium.', category: 'fruit' },
    { word: 'cat', meaning: '猫', pronunciation: '/kæt/', example: 'The cat is sleeping on the sofa.', category: 'animal' },
    { word: 'dog', meaning: '狗', pronunciation: '/dɒɡ/', example: 'The dog is barking at the stranger.', category: 'animal' },
    { word: 'book', meaning: '书', pronunciation: '/bʊk/', example: 'I read a book every night.', category: 'education' },
    { word: 'computer', meaning: '电脑', pronunciation: '/kəmˈpjuːtə/', example: 'I use a computer for work.', category: 'technology' },
    { word: 'phone', meaning: '手机', pronunciation: '/fəʊn/', example: 'I have a new phone.', category: 'technology' },
    { word: 'car', meaning: '汽车', pronunciation: '/kɑː/', example: 'I drive a car to work.', category: 'transport' },
    { word: 'bus', meaning: '公交车', pronunciation: '/bʌs/', example: 'I take the bus to school.', category: 'transport' },
    { word: 'food', meaning: '食物', pronunciation: '/fuːd/', example: 'I love Chinese food.', category: 'food' }
  ];

  try {
    await Word.bulkCreate(words);
    console.log('Initial words added successfully');
  } catch (error) {
    console.error('Error adding initial words:', error);
  }
}

syncDatabase();

module.exports = syncDatabase;