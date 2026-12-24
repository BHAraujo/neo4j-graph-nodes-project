import { env } from 'node:process';

export const NEO4J_CONFIG = Object.freeze({
uri: process.env.NEO4J_URI || 'undefined',
username: process.env.NEO4J_USERNAME || 'undefined',
password: process.env.NEO4J_PASSWORD || 'undefined',
database: process.env.NEO4J_DATABASE || 'undefined',
auraInstanceId: process.env.AURA_INSTANCEID || 'undefined',
auraInstanceName: process.env.AURA_INSTANCENAME || 'undefined'
})