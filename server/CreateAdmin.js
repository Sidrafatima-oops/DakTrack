
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const readline = require('readline')
require('dotenv').config()

const User = require('./models/User')

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

function ask(question) {
  return new Promise(resolve => {
    rl.question(question, answer => resolve(answer.trim()))
  })
}

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI)

    console.log('\nDakTrack Admin Account Setup\n')

    const name = await ask('Admin name: ')
    const email = (await ask('Admin email: ')).toLowerCase()
    const password = await ask('Create admin password (minimum 8 characters): ')

    if (!name || !email || password.length < 8) {
      throw new Error('Enter a name, valid email and password of at least 8 characters.')
    }

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      throw new Error(
        'This email already exists. Choose a different email for the admin account.'
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    })

    console.log('\nAdmin account created successfully!')
    console.log('Name:', admin.name)
    console.log('Email:', admin.email)
    console.log('Role:', admin.role)

  } catch (error) {
    console.error('\nAdmin setup failed:', error.message)
  } finally {
    await mongoose.disconnect()
    rl.close()
  }
}

createAdmin()
