import { z } from 'zod';

// ===== Enums =====
export const StatusProgressSchema = z.enum(['Wait', 'Doing', 'Done']);
export const GeneroClienteSchema = z.enum(['Masculino', 'Feminino']);
export const StatusPagamentoSchema = z.enum(['Paid', 'Pending']);
export const SizeOrder = z.enum(['P', 'M']);
const DateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD');

// ===== Fruit =====
export const FruitSchema = z.object({
  id: z.string().optional(),
  fruit_name: z.string().min(1).optional(),
  active: z.boolean().optional(),
  price: z.number().nonnegative().optional(),
});

export type FruitInterface = z.infer<typeof FruitSchema>


// ===== NewOrder (entrada para criar pedido) =====
export const NewOrderSchema = z.object({
  orderId: z.string().uuid().optional(),
  total: z.number().optional(),
  price: z.number().optional(),
  clientName: z.string().trim().min(1, 'clientName é obrigatório'),
  clientGender: GeneroClienteSchema.optional(),
  fruitName: z.string().trim().min(1, 'fruitName é obrigatório'),
  amount: z.number().int().positive('amount deve ser maior que zero'),
  paymentMethod: z.string().trim().min(1),
  paymentStatus: StatusPagamentoSchema.optional(),
  orderProgressStatus: StatusProgressSchema.optional(),
  sizeOrder: SizeOrder.optional(),
  orderProgressId: z.string().uuid().optional(),
  createdDate: z.string().optional()})

export type NewOrderInterface = z.infer<typeof NewOrderSchema>

export const StatusProgressEnum  = {
  WAIT: 'Wait',
  DOING:  'Doing',
  DONE:  'Done'
} as const


// ===== Order (retorno das consultas) =====
export const OrderSchema = z.object({
  orderId: z.string().optional(),
  clientName: z.string().optional(),
  clientGender: GeneroClienteSchema.optional(),
  fruitName: z.string().optional(),
  valorUnitario: z.number().nonnegative().optional(),
  amount: z.number().int().positive().optional(),
  valorTotal: z.number().nonnegative().optional(),
  paymentMethod: z.string().optional(),
  paymentStatus: StatusPagamentoSchema.optional(),
  createdDate: z.string().optional().nullable(),
  orderProgressId: z.string().optional(),
  orderProgressStatus: StatusProgressSchema.optional(),
});

export type OrderInterface = z.infer<typeof OrderSchema>

export const OrderUpdateSchema = z.object({
  orderProgressId: z.string(),
  orderProgressStatus: StatusProgressSchema,
});

export type OrderUpdateInterface = z.infer<typeof OrderUpdateSchema>;

export const OrdersByRangeDateSchema = z
  .object({
    initialDate: DateOnly,
    endDate: DateOnly,
  })
  .refine(d => d.initialDate <= d.endDate, {
    message: 'initialDate não pode ser maior que endDate',
    path: ['initialDate'],
  });

export type OrdersByRangeDateInterface = z.infer<typeof OrdersByRangeDateSchema>;