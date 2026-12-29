export const newOrderBodyJsonApiSchema = {
  type: 'object',
  required: ['clientName', 'fruitName', 'amount', 'paymentMethod'],
  additionalProperties: false,
  properties: {
    orderId:             { type: 'string', format: 'uuid' },
    total:               { type: 'number' },
    price:               { type: 'number' },
    clientName:          { type: 'string', minLength: 1, pattern: '\\S' },
    clientGender:        { type: 'string', enum: ['Masculino', 'Feminino'] },
    fruitName:           { type: 'string', minLength: 1, pattern: '\\S' },
    amount:              { type: 'integer', minimum: 1 },
    paymentMethod:       { type: 'string', minLength: 1, pattern: '\\S' },
    paymentStatus:       { type: 'string', enum: ['Paid', 'Pending'] },
    orderProgressStatus: { type: 'string', enum: ['Wait', 'Doing', 'Done'] },
    sizeOrder:           { type: 'string', enum: ['P', 'M'] },
    orderProgressId:     { type: 'string', format: 'uuid' },
    createdDate:         { type: 'string' },
  },
} as const;


export const orderUpdateBodyJsonSchema = {
  type: 'object',
  required: ['orderProgressId', 'orderProgressStatus'],
  additionalProperties: false,
  properties: {
    orderProgressId:             { type: 'string', minLength: 1 },
    orderProgressStatus: { type: 'string', enum: ['Wait', 'Doing', 'Done'] },
  },
} as const;