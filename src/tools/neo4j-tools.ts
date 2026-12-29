import * as z from "zod"
import { tool, ToolMessage } from "langchain"
import { FruitSchema, NewOrderSchema, OrdersByRangeDateSchema, OrderSchema, OrderUpdateSchema, type FruitInterface, type NewOrderInterface, type OrdersByRangeDateInterface, type OrderUpdateInterface } from "../schema/neo4j-schema.ts";
import { neo4jCreateConnection } from "../service/neo4j/neo4j.ts";
import { Neo4jCypher } from "../service/neo4j/neo4j-cypher.ts";
import { NEO4J_CONFIG } from "../config/config.ts";

const neo4jDriver =  await neo4jCreateConnection(NEO4J_CONFIG)
const neo4jCypher = new Neo4jCypher(neo4jDriver)

export const createNewOrderTool = tool(
  async (newOrder: NewOrderInterface, config) => {
    try {
      const records = await neo4jCypher.createNewOrder(newOrder);
      const toolCallId = config.toolCall?.id ?? '';
    
      return new ToolMessage({
        tool_call_id: toolCallId,
        name: 'create_new_order',
        status: 'success',
        content: `Pedido ${records[0]?.orderId} criado: ${records[0]?.amount}x ${records[0]?.fruitName} para ${records[0]?.clientName}, total R$ ${records[0]?.total}.`,
        artifact: records,  
      })  

    } catch (error) {
      return `Error creating order: ${error instanceof Error ? error.message : String(error)}`;
      // return error.message
    }
  },
  {
    name: 'create_new_order',
    description:
  'Create a new fruit order in the Neo4j graph database. ' +
  'Requires clientName, clientGender (Masculino or Feminino), fruitName, amount (positive integer), ' +
  'paymentMethod (e.g. PIX, Dinheiro, Boleto, Cartão de crédito), paymentStatus (Paid or Pending) ' +
  'and orderProgressStatus (Wait, Doing or Done). createdDate is optional and defaults to now. ' +
  'The fruit must exist and be active: call get_all_fruits first to get the exact fruitName. ' +
  'Returns the created order with orderId, orderProgressId, price and total; ' +
  'keep the orderId to update the order later with update_order_progress_status. ' +
  'Do not invent missing information: ask the user for any required field you do not have.',
    schema: NewOrderSchema,
  }
);


export const updateOrderTool = tool(
  async (updateOrder: OrderUpdateInterface, config) => {
    try {
      const records = await neo4jCypher.updateOrderStatusProgress(updateOrder);
      const toolCallId = config.toolCall?.id ?? '';
    
      return new ToolMessage({
        tool_call_id: toolCallId,
        name: 'update_order_progress_status',
        status: 'success',
        content: `Status do Pedido ${records[0]?.orderProgressId} atualizado para ${records[0]?.orderProgressStatus} detalhes: ${records[0]?.amount} x ${records[0]?.fruitName} para ${records[0]?.clientName}, total R$ ${records[0]?.total}.`,
        artifact: records,  
      })  

    } catch (error) {
      return `Error creating order: ${error instanceof Error ? error.message : String(error)}`;
    }
  },
  {
    name: 'update_order_progress_status',
    description:
      'Update the progress status of an existing order in the Neo4j graph database. ' +
      'Requires the orderId (UUID returned by create_new_order or by the order listing tools) ' +
      'and the new orderProgressStatus: Wait (not started), Doing (in preparation) or Done (finished). ' +
      'Returns the updated order with clientName, fruitName, amount, total, paymentStatus and the new orderProgressStatus. ' +
      'Never invent an orderId: if you do not have it, list the orders first to find it.',
    schema: OrderUpdateSchema,
  }
);

export const getAllFruitsTool = tool(
  async () => {
    try {
      const records = await neo4jCypher.getAllFruits();
      
      return new ToolMessage({
        tool_call_id: '',
        name: 'list_all_fruits',
        status: 'success',
        content: `Fruit Id ${records[0]?.id} - Fruit Name ${records[0]?.fruit_name}, - Fruit Active ${records[0]?.active}`,
        artifact: records,  
      })  

    } catch (error) {
      return `Error creating order: ${error instanceof Error ? error.message : String(error)}`;
    }
  },
  {
    name: 'list_all_fruits',
    description:
    'List all fruits registered in the Neo4j graph database. ' +
    'Returns each fruit with id, fruitName, price and active (true = available for sale, false = unavailable). ' +
    'Use this tool BEFORE creating an order to check the exact fruit name and whether it is active, ' +
    'since create_new_order only accepts fruits that exist and are active. ' +
    'Also use it to answer questions about available fruits and their prices.',
    schema: FruitSchema,
  }
);



export const getAllOrdersByCurrentDayAsPaid = tool(
  async () => {
    try {
      const records = await neo4jCypher.getAllOrdersByCurrentDayAsPaid();
      
      return new ToolMessage({
        tool_call_id: '',
        name: 'get_all_orders_by_current_day_as_paid',
        status: 'success',
        artifact: records,  
      })  

    } catch (error) {
      return `Error creating order: ${error instanceof Error ? error.message : String(error)}`;
    }
  },
  {
    name: 'get_all_orders_by_current_day_as_paid',
    description:
  'List all orders created today (current day in the America/Sao_Paulo timezone) with paymentStatus Paid. ' +
  'Takes no parameters. ' +
  'Returns each order with orderId, clientName, clientGender, fruitName, price, amount, total, ' +
  'paymentMethod, paymentStatus, createdDate, orderProgressId and orderProgressStatus. ' +
  'Use it to answer questions about today\'s paid sales, today\'s revenue or which paid orders still need preparation. ' +
  'It does NOT return Pending orders or orders from other days. ' +
  'Returns an empty list if there are no paid orders today.',
    schema: OrderSchema,
  }
);


export const getAllOrdersByRangeDate = tool(
  async (dates: OrdersByRangeDateInterface) => {
    try {
      const records = await neo4jCypher.getAllOrdersByRangeDate(dates);
      
      return new ToolMessage({
        tool_call_id: '',
        name: 'get_all_orders_by_range_date',
        status: 'success',
        artifact: records,  
      })  

    } catch (error) {
      return `Error creating order: ${error instanceof Error ? error.message : String(error)}`;
    }
  },
  {
    name: 'get_all_orders_by_range_date',
    description:
  'List all orders created within a date range in the Neo4j graph database. ' +
  'Requires initialDate and endDate in YYYY-MM-DD format; both dates are inclusive ' +
  'and interpreted in the America/Sao_Paulo timezone. ' +
  
  'Returns orders of any payment status (Paid and Pending) with orderId, clientName, clientGender, fruitName, ' +
  'price, amount, total, paymentMethod, paymentStatus, createdDate, orderProgressId and orderProgressStatus, ' +
  'plus count and totalRevenue. ' +
  'For relative dates like "yesterday" or "last week", convert them to YYYY-MM-DD before calling. ' +
  'Returns an empty list if there are no orders in the period.',
    schema: OrdersByRangeDateSchema,
  }
);







const result = await createNewOrderTool.invoke({
  clientName: 'Galzera',
  clientGender: 'Feminino',
  fruitName: 'Limao',
  amount: 5,
  paymentMethod: 'PIX',
  paymentStatus: 'Paid',
  orderProgressStatus: 'Wait',
});


// const result = await updateOrderTool.invoke({orderId: "75843321-d6ee-442d-a460-ec0b01f8b4d2" , orderProgressStatus: "Doing"});

// const result = await getAllFruitsTool.invoke({});


// const result = await getAllOrdersByCurrentDayAsPaid.invoke({});


// const result = await getAllOrdersByRangeDate.invoke({initialDate: '2026-12-24', endDate: '2026-12-24'});


// console.log(result)
