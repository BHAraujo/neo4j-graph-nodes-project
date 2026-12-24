import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'
import { createNewOrderTool, getAllFruitsTool, getAllOrdersByCurrentDayAsPaid, getAllOrdersByRangeDate, updateOrderTool } from '../../tools/neo4j-tools.ts';
import { type NewOrderInterface, type OrderUpdateInterface} from '../../schema/neo4j-schema.ts'
import { newOrderBodyJsonApiSchema, orderUpdateBodyJsonSchema } from '../../schema/fastify-schema.ts';

const fastify = Fastify({ logger: true });


fastify.post<{ Body: NewOrderInterface }>(
  '/create-new-order',
  { schema: { body: newOrderBodyJsonApiSchema } },
  async (request, reply) => {

    try {
        const callTool = await createNewOrderTool.invoke(request.body);
        reply.send(callTool)
    
    } catch {
        throw new Error
    }
  }
);


fastify.get('/get-all-fruits', async function (request: FastifyRequest, reply: FastifyReply) {
    try{
        const callTool = await getAllFruitsTool.invoke({});
        reply.send({callTool})
    
    } catch{
        throw new Error
    }
})


fastify.get('/get-all-order-by-current-date-as-paid', async function (request: FastifyRequest, reply: FastifyReply) {
    try{
        const callTool = await getAllOrdersByCurrentDayAsPaid.invoke({});
        reply.send({callTool})
     
    } catch{
        throw new Error
    }
})



fastify.get<{ Params: { initialDate: string; endDate: string } }>(
  '/get-all-orders-by-range-date/initial/:initialDate/end/:endDate',
  async (request, reply) => {
    
    const { initialDate, endDate } = request.params;

    try {
        const result = await getAllOrdersByRangeDate.invoke({ initialDate, endDate });
        reply.send(result)    
    
    } catch (error) {
         throw new Error   
    }
  }
);


fastify.put<{ Body: OrderUpdateInterface }>(
  '/update-order-progress-status',
  { schema: { body: orderUpdateBodyJsonSchema } },
  async (request, reply) => {
    try {
        const callTool = await updateOrderTool.invoke({orderId: request.body.orderId, orderProgressStatus: request.body.orderProgressStatus});
        reply.send(callTool)    
    
    } catch (error) {
        throw new Error 
    }
 
  }
);


// Run the server!
fastify.listen({ host:'127.0.0.1',port: 3000 }, function (err:any, address:any) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }

})