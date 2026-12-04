
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const readline = require('readline/promises');

const { stdin, stdout } = require('process');

const { connectDB, getAtlasConnection } = require('../config/db');
const User = require('../models/user');

async function createAdmin() {
    const rl = readline.createInterface({
        input: stdin,
        output: stdout
    });

    try {
        await connectDB();

        const name = (await rl.question('Enter admin name: ')).trim();
        const email = (await rl.question('Enter admin email: '))
            .trim()
            .toLowerCase();
        const password = await rl.question('Enter admin password: ');

        if (!name || !email || password.length < 8) {
            throw new Error(
                'Name and email are required. Password must be at least 8 characters.'
            );
        }

        const UserModel = User();

        const existingUser = await UserModel.findOne({ email });

        if (existingUser) {
            const answer = await rl.question(
                'This account already exists. Promote it to admin? (yes/no): '
            );

            if (answer.trim().toLowerCase() !== 'yes') {
                console.log('Admin setup cancelled.');
                return;
            }

            existingUser.role = 'admin';
            existingUser.password = await bcrypt.hash(password, 12);

            await existingUser.save();

            console.log('Existing account successfully promoted to admin!');
        } else {
            const hashedPassword = await bcrypt.hash(password, 12);

            await UserModel.create({
                name,
                email,
                password: hashedPassword,
                role: 'admin'
            });

            console.log('Admin account created successfully!');
        }

        console.log('Admin email:', email);
        console.log('Admin role: admin');

    } catch (error) {
        console.error('Admin Setup Error:', error.message);

    } finally {
        rl.close();

        await mongoose.disconnect();

        const atlasConnection = getAtlasConnection();

        if (atlasConnection) {
            await atlasConnection.close();
        }
    }
}

createAdmin();
