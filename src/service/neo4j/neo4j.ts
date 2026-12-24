import neo4j, { Driver } from 'neo4j-driver';
import {NEO4J_CONFIG} from '../../config/config.ts'


interface Neo4jInterface {
  uri: string | 'undefined',
  username: string | 'undefined',
  password: string | 'undefined',
  database: string | 'undefined',
  auraInstanceId: string | 'undefined',
  auraInstanceName: string | 'undefined',
}

console.log(NEO4J_CONFIG)

interface Fruta {
  nome: string;
  valor: number;
}

export const neo4jCreateConnection = async (NEO4J_CONFIG: Neo4jInterface):Promise<Driver> => {
      const driver = neo4j.driver(NEO4J_CONFIG.uri, neo4j.auth.basic(NEO4J_CONFIG.username, NEO4J_CONFIG.password))
  try {
      await driver.verifyAuthentication()
      console.log("Neo4j starting....is connect")
      return driver

    }catch(error) {
      console.log("teste")
      await driver.close()
      throw `Error Neo4j... ${Error}`
    }    
}



