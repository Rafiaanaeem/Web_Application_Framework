const mongoose = require('mongoose');

let atlasConnection = null;

async function connectDB() {
    const localUri = process.env.MONGO_LOCAL_URI;
    const atlasUri = process.env.MONGO_ATLAS_URI;

    if (!localUri && !atlasUri) {
        throw new Error('Configure MONGO_LOCAL_URI or MONGO_ATLAS_URI in .env');
    }
    const primaryUri = localUri || atlasUri;
    await mongoose.connect(primaryUri);
    console.log(`Primary MongoDB connected (${localUri ? 'local' : 'Atlas'}).`);

    if (localUri && atlasUri && atlasUri.startsWith('mongodb')) {
        try {
            atlasConnection = await mongoose.createConnection(atlasUri).asPromise();
            console.log('Remote MongoDB Atlas connection established.');
        } catch (error) {
            console.error('Atlas secondary connection failed:', error.message);
        }
    }
}

async function closeDB() {
    if (atlasConnection) {
        await atlasConnection.close();
        atlasConnection = null;
    }
    await mongoose.disconnect();
}

module.exports = { connectDB, getAtlasConnection: () => atlasConnection, closeDB };
