import { randomUUID } from "node:crypto";
import { NEO4J_CONFIG } from "../../config/config.ts";
import { neo4jCreateConnection } from "./neo4j.ts";
import { Driver } from 'neo4j-driver';
import type { FruitInterface, NewOrderInterface, OrderInterface, OrdersByRangeDateInterface, OrderUpdateInterface } from "../schema/neo4j-schema.ts";


export class Neo4jCypher {
  private readonly neo4jDriver
  
    constructor(neo4jDriver:Driver) {
        this.neo4jDriver = neo4jDriver
    }
  
    async createNewOrder(newOrder:NewOrderInterface):Promise<NewOrderInterface[]> {

        const newOrdersList:NewOrderInterface[] = []
        
        try {
            const { records } = await this.neo4jDriver.executeQuery(
        ` UNWIND $newOrder AS order_data
            MATCH (f:Fruit {fruit_name: order_data.fruitName})
            WHERE f.active = true
            MERGE (c:Cliente {client_name: order_data.clientName})
                ON CREATE SET c.client_gender = order_data.clientGender
            CREATE (ord_create:Order {
                id:             randomUUID(),
                amount:         order_data.amount,
                payment_method: order_data.paymentMethod,
                payment_status: order_data.paymentStatus,
                sizeOrder:           order_data.sizeOrder,
                created_date:   datetime(order_data.createdDate)
            })
            CREATE (c)-[:FEZ]->(ord_create)-[:CONTEM]->(f)
            CREATE (ord_create)-[:TEM_PROGRESSO]->(op:OrderProgress {id: randomUUID(), status: order_data.orderProgressStatus})
            RETURN c.client_name                     AS clientName,
       c.client_gender                   AS clientGender,
       f.fruit_name                      AS fruitName,
       f.price                           AS price,
       ord_create.id                     AS orderId,
       ord_create.payment_status         AS paymentStatus,
       ord_create.amount                 AS amount,
       f.price * ord_create.amount       AS total,
       toString(ord_create.created_date) AS createdDate,
       ord_create.payment_method         AS paymentMethod,
       op.id                             AS orderProgressId,
       ord_create.sizeOrder              AS sizeOrder,
       op.status                         AS orderProgressStatus
    `,
        {
        newOrder: [newOrder],
        database: NEO4J_CONFIG.database
        },
        );

        records.map((order) => {
            newOrdersList.push({
            
                orderId: order.get('orderId'),
                clientName: order.get('clientName'),
                clientGender: order.get('clientGender'),
                fruitName: order.get('fruitName'),
                orderProgressStatus: order.get('orderProgressStatus'),
                amount: order.get('amount'),
                orderProgressId: order.get('orderProgressId'),
                createdDate: order.get('createdDate'),
                paymentMethod: order.get('paymentMethod'),
                paymentStatus: order.get('paymentStatus'),
                total: order.get('total'),
                price: order.get('price'),
                sizeOrder: order.get('sizeOrder'),

            })
        })

        return newOrdersList
            
    }catch(error){
        throw new Error
    }

    }

   async updateOrderStatusProgress(orderUpdate:OrderUpdateInterface) {
    const updateStatusProgressList:NewOrderInterface[] = []
    try {
        const { records } = await this.neo4jDriver.executeQuery(
      `MATCH (p:OrderProgress {id: $orderProgressId})
        SET p.status = $orderProgressStatus
        WITH p
        OPTIONAL MATCH (o:Order)-[:TEM_PROGRESSO]->(p)
        OPTIONAL MATCH (c:Cliente)-[:FEZ]->(o)
        OPTIONAL MATCH (o)-[:CONTEM]->(f:Fruit)
        RETURN 
        p.id                     AS orderProgressId,
        p.status                 AS orderProgressStatus,
        o.id                     AS orderId,
        c.client_name            AS clientName,
        c.client_gender          AS clientGender,
        f.fruit_name             AS fruitName,
        f.price                  AS price,
        o.amount                 AS amount, 
        f.price * o.amount       AS total,
        o.payment_method         AS paymentMethod,
        o.payment_status         AS paymentStatus,
        o.sizeOrder              AS sizeOrder,
        toString(o.created_date) AS createdDate`,
         {
         orderProgressId: orderUpdate.orderProgressId,
        orderProgressStatus: orderUpdate.orderProgressStatus,
    },     
        { database: 'neo4j' }
    );

    records.map((order) => {
            updateStatusProgressList.push({
            
                orderId: order.get('orderId'),
                clientName: order.get('clientName'),
                fruitName: order.get('fruitName'),
                amount: order.get('amount'),
                orderProgressStatus: order.get('orderProgressStatus'),
                createdDate: order.get('createdDate'),
                paymentMethod: order.get('paymentMethod'),
                clientGender: order.get('clientGender'),
                paymentStatus: order.get('paymentStatus'),
                orderProgressId: order.get('orderProgressId'),
                total: order.get('total'),
                sizeOrder: order.get('sizeOrder'),

            })
        })

        return updateStatusProgressList

     }catch(error){
        throw new Error
    }
   }


  async getAllFruits() {
    const fruitsList:FruitInterface[] = []

    try{
        const { records } = await this.neo4jDriver.executeQuery(
      'MATCH (f:Fruit) RETURN f.id AS id, f.fruit_name AS fruitName, f.price AS price, f.active AS active ORDER BY f.fruit_name',
      { ativo: true },
      { database: NEO4J_CONFIG.database }
    );

     records.map((fruta) => {
        fruitsList.push({
            id: fruta.get('id'),
            fruit_name: fruta.get('fruitName'),
            active: fruta.get('active'),
            price: fruta.get('price'),
        })
    })

        return fruitsList

     }catch(error){
        throw new Error
    }

  }

  async getAllOrdersByCurrentDayAsPaid() {
    const ordersList:OrderInterface[] = []

    try{

        const { records } = await this.neo4jDriver.executeQuery(
      ` WITH datetime.truncate('day', datetime({timezone: 'America/Sao_Paulo'})) AS inicio
        MATCH (o:Order)
        WHERE o.payment_status = 'Paid'
        AND o.created_date >= inicio
        AND o.created_date <  inicio + duration({days: 1})
        OPTIONAL MATCH (c:Cliente)-[:FEZ]->(o)
        OPTIONAL MATCH (o)-[:CONTEM]->(f:Fruit)
        OPTIONAL MATCH (o)-[:TEM_PROGRESSO]->(p:OrderProgress)
        RETURN o.id AS orderId,
       c.client_name AS clientName,
       c.client_gender AS clientGender,
       f.fruit_name AS fruitName,
       f.price AS price,
       o.amount AS amount,
       o.sizeOrder As sizeOrder,
       f.price * o.amount AS total,
       o.payment_method AS paymentMethod,
       o.payment_status AS paymentStatus,
       toString(o.created_date) AS createdDate,
       p.id AS orderProgressId,
       p.status AS orderProgressStatus
        ORDER BY o.created_date DESC, clientName;
        `,
      { ativo: true },
      { database: NEO4J_CONFIG.database }
    );

     records.map((order) => {
        ordersList.push({
            orderId: order.get('orderId'),
            nomeClient: order.get('clientName'),
            generoClient: order.get('clientGender'),
            nomeFruta: order.get('fruitName'),
            valorUnitario: Number(order.get('price')),
            quantidade: order.get('amount'),
            valorTotal: order.get('total'),
            formaPagamento: order.get('paymentMethod'),
            statusPagamento: order.get('paymentStatus'),
            dataHoraPagamento: order.get('createdDate'),
            orderProgressId: order.get('orderProgressId'),
            orderProgressStatus: order.get('orderProgressStatus'),
            sizeOrder: order.get('sizeOrder'),
        })
    }) 

    return ordersList

    } catch(error){
        throw new Error
    }
    
  }


  async getAllOrdersByRangeDate(dates: OrdersByRangeDateInterface) {
    const ordersList:OrderInterface[] = []

    try{

        const { records } = await this.neo4jDriver.executeQuery(
      ` WITH datetime({date: date($initialDate), timezone: 'America/Sao_Paulo'}) AS inicio,
        datetime({date: date($endDate), timezone: 'America/Sao_Paulo'}) + duration({days: 1}) AS fim
        MATCH (o:Order)
        WHERE o.created_date >= inicio
        AND o.created_date <  fim
        AND o.payment_status = 'Paid'
        OPTIONAL MATCH (c:Cliente)-[:FEZ]->(o)
        OPTIONAL MATCH (o)-[:CONTEM]->(f:Fruit)
        OPTIONAL MATCH (o)-[:TEM_PROGRESSO]->(p:OrderProgress)
        RETURN o.id                     AS orderId,
       c.client_name            AS clientName,
       c.client_gender          AS clientGender,
       f.fruit_name             AS fruitName,
       f.price                  AS price,
       o.amount                 AS amount,
       o.sizeOrder              AS sizeOrder,
       f.price * o.amount       AS total,
       o.payment_method         AS paymentMethod,
       o.payment_status         AS paymentStatus,
       toString(o.created_date) AS createdDate,
       p.id                     AS orderProgressId,
       p.status                 AS orderProgressStatus
        ORDER BY o.created_date DESC, clientName;`,
        {
            initialDate: dates.initialDate,
            endDate: dates.endDate
        },
      
      { database: NEO4J_CONFIG.database }
    );

     records.map((fruta) => {
        ordersList.push({
            orderId: fruta.get('orderId'),
            clientName: fruta.get('clientName'),
            clientGender: fruta.get('clientGender'),
            fruitName: fruta.get('fruitName'),
            valorUnitario: Number(fruta.get('price')),
            amount: fruta.get('amount'),
            valorTotal: fruta.get('total'),
            paymentMethod: fruta.get('paymentMethod'),
            paymentStatus: fruta.get('paymentStatus'),
            createdDate: fruta.get('createdDate'),
            orderProgressId: fruta.get('orderProgressId'),
            sizeOrder: fruta.get('sizeOrder'),
            orderProgressStatus: fruta.get('orderProgressStatus'),
        })
    })

        return ordersList


     }catch(error){
        throw new Error
    }

  }

}


const client:NewOrderInterface = {clientName: 'Marcha',   clientGender: 'Masculino',  fruitName: 'Limao',    amount: 5,  paymentMethod: 'PIX',   paymentStatus: 'Paid',    createdDate: '2026-12-20T10:30:00-03:00', orderProgressStatus: 'Done'}



// const neo4jDriver =  await neo4jCreateConnection(NEO4J_CONFIG)
// const neo4jCypher = new Neo4jCypher(neo4jDriver)
// neo4jCypher.getAllFruits()

// console.log(await neo4jCypher.createNewOrder(client))
 
// console.log(await neo4jCypher.getAllFruits())
// // 
//  console.log(await neo4jCypher.getAllOrdersByCurrentDayAsPaid())
// 

// console.log(await neo4jCypher.getAllOrdersByRangeDate({initialDate: '2026-12-19', endDate: '2026-12-23'}))

//  console.log(await neo4jCypher.updateOrderStatusProgress({orderId: "72d9bf94-8a9e-4f2e-87c9-c3fdcaeaccf7", order_progress_status: 'Wait'}))

 

 

 

