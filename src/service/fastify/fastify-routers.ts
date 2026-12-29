import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'
import { createNewOrderTool, getAllFruitsTool, getAllOrdersByCurrentDayAsPaid, getAllOrdersByRangeDate, updateOrderTool } from '../../tools/neo4j-tools.ts';
import { StatusProgressEnum, type NewOrderInterface, type OrderInterface, type OrdersByRangeDateInterface, type OrderUpdateInterface} from '../../schema/neo4j-schema.ts'
import { newOrderBodyJsonApiSchema, orderUpdateBodyJsonSchema } from '../../schema/fastify-schema.ts';
import { ToolMessage } from '@langchain/core/messages';
import cors from '@fastify/cors';

const fastify = Fastify({ logger: true });
await fastify.register(cors, {
  origin: true, // aceita qualquer origem: use só em desenvolvimento
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
});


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
     
    } catch(error){
        throw console.error(error)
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
         throw console.error(error)
    }
  }
);


fastify.put<{ Body: OrderUpdateInterface }>(
  '/update-order-progress-status',
  { schema: { body: orderUpdateBodyJsonSchema } },
  async (request, reply) => {
    try {
        const callTool = await updateOrderTool.invoke({orderProgressId: request.body.orderProgressId, orderProgressStatus: request.body.orderProgressStatus});
        reply.send(callTool)    
    
    } catch (error) {
        throw console.error(error)
    }
 
  }
);



fastify.get<{ Params: { initialDate: string; endDate: string } }>(
  '/get-all-orders-by-range-date-and-order-progress-status/initial/:initialDate/end/:endDate',
  async (request, reply) => {
    
    const { initialDate, endDate } = request.params;
    const orderProgressWait:OrderInterface[] = []
    const orderProgressDoing:OrderInterface[] = []
    const orderProgressDone:OrderInterface[] = []

    try {
        const callTool = await getAllOrdersByRangeDate.invoke({ initialDate, endDate }); 
        if (!(callTool instanceof ToolMessage)) {
            throw new Error('Resposta inesperada da tool');
        }

        const orders = callTool.artifact as OrderInterface[];;
        
        orders.map((order:OrderInterface) => {
            if(order.orderProgressStatus == StatusProgressEnum.WAIT) {
                orderProgressWait.push({
                  clientName: order.clientName,
                  clientGender: order.clientGender,
                  fruitName: order.fruitName,
                    orderId: order.orderId,
                  orderProgressId: order.orderProgressId,
                  orderProgressStatus: order.orderProgressStatus,  
                  paymentMethod: order.paymentMethod,  
                  valorTotal: order.valorTotal,
                  valorUnitario: order.valorUnitario,  

                })
            }
        })

         orders.map((order:OrderInterface) => {
            if(order.orderProgressStatus == StatusProgressEnum.DOING) {
                orderProgressDoing.push({
                  clientName: order.clientName,
                  clientGender: order.clientGender,
                  fruitName: order.fruitName,
                    orderId: order.orderId,
                  orderProgressId: order.orderProgressId,
                  orderProgressStatus: order.orderProgressStatus,  
                  paymentMethod: order.paymentMethod,  
                  valorTotal: order.valorTotal,
                  valorUnitario: order.valorUnitario,  

                })
            } 
        })

         orders.map((order:OrderInterface) => {
            if(order.orderProgressStatus == StatusProgressEnum.DONE) {
                orderProgressDone.push({
                  clientName: order.clientName,
                  clientGender: order.clientGender,
                  fruitName: order.fruitName,
                    orderId: order.orderId,
                  orderProgressId: order.orderProgressId,
                  orderProgressStatus: order.orderProgressStatus,  
                  paymentMethod: order.paymentMethod,  
                  valorTotal: order.valorTotal,
                  valorUnitario: order.valorUnitario,  

                })
            }
        })

        reply.send({
                    orderProgressWait: orderProgressWait, 
                    orderProgressDoing: orderProgressDoing,               
                    orderProgressDone: orderProgressDone
                })
         
    
    } catch (error) {
         throw console.error(error)
    }
  }
);



const response = await fastify.inject({
  method: 'POST',
  url: '/create-new-order',
  payload: {
    clientName: 'Galzera',
    clientGender: 'Feminino',
    fruitName: 'Limao',
    amount: 5,
    paymentMethod: 'PIX',
    paymentStatus: 'Paid',
    orderProgressStatus: 'Wait',
  },
});


// Run the server!
fastify.listen({ host:'127.0.0.1',port: 3000 }, function (err:any, address: string) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }

})